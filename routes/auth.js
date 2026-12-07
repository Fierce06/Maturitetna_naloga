const express = require('express');
const router = express.Router();
const dbUsers = require('../model/dbUsers');
const bcrypt = require('bcrypt');
const requireAuth = require('../middleware/requireAuth');
const emailServices = require('../services/emailServices');

const DUMMY_BCRYPT_HASH = bcrypt.hashSync('dummy', 10);

const { sendVerificationEmail } = require('../services/emailServices');

/**
 * Hash a password using bcrypt with a salt.
 * @param {string} password - The password to hash.
 * @returns {Promise<string>} - A promise that resolves to the hashed password.
 */
function hashPassword(password) {
    return bcrypt.hash(password, 10);
}

/**
 * Verify a password and report whether an older APP_SECRET-peppered hash
 * should be migrated to a normal bcrypt hash.
 */
async function verifyPassword(password, passwordHash) {
    if (await bcrypt.compare(password, passwordHash)) {
        return { ok: true, needsMigration: false };
    }

    if (process.env.APP_SECRET) {
        const legacyOk = await bcrypt.compare(process.env.APP_SECRET + password, passwordHash);
        if (legacyOk) {
            return { ok: true, needsMigration: true };
        }
    }

    return { ok: false, needsMigration: false };
}

/**
 * Verify a user's email address.
 * @param {*} req 
 * @param {*} res 
 * @returns 
 */
async function verifyEmail(req, res) {
    const token = req.params.token || req.query.token;

    if (!token) {
        return res.status(400).json({ success: false, error: 'Missing token' });
    }

    try {
        const user = await dbUsers.verifyUser(token);

        if (!user) {
            return res.status(400).json({ success: false, error: 'Invalid or expired token' });
        }

        return res.json({ success: true, message: 'Email verified successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: 'Error verifying email' });
    }
}

/**
 * Verify a user's email address using a token.
 * @route GET /verify-email
 * @route GET /verify-email/:token
 * @param {string} token - The token used to verify the user's email.
 * @returns {object} - JSON object indicating success or failure.
 */
router.get('/verify-email', verifyEmail);
router.get('/verify-email/:token', verifyEmail);

/**
 * Get the token usage for the currently logged-in user.
 * @route PATCH /tokens
 * @returns {object} - JSON object containing the token usage for the user.
 */
router.get('/tokens', requireAuth, async (req, res) => {
    const userId = req.session.userId;

    try {
        const tokenUse = await dbUsers.getTokenUse(userId);
        return res.json({ success: true, tokenUse });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: 'Error updating token use' });
    }
});

/**
 * Reset the password for a user using a token.
 * @route POST /reset-password
 * @param {string} token - The token used to reset the user's password.
 * @param {string} newPassword - The new password for the user.
 * @param {string} confirmPassword - The confirmation of the new password.
 * @returns {object} - JSON object indicating success or failure.
 */
router.post('/reset-password', async (req, res) => {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token || !newPassword || !confirmPassword) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    if (newPassword !== confirmPassword) {
        return res.status(400).json({ success: false, error: 'Passwords do not match' });
    }

    if (newPassword.length < 10) {
        return res.status(400).json({ success: false, error: 'Password must be at least 10 characters long!' });
    }

    try {
        const user = await dbUsers.getPasswordResetToken(token);

        if (!user) {
            return res.status(400).json({ success: false, error: 'Invalid or expired token' });
        }

        const passwordHash = await hashPassword(newPassword);
        await dbUsers.updateAdminPassword(passwordHash, user.id);
        await dbUsers.removePasswordResetToken(token);

        return res.json({ success: true, message: 'Password reset successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: 'Error resetting password' });
    }
});

/**
 * Register a new user.
 * @route POST /register
 * @param {string} username - The username of the new user.
 * @param {string} email - The email of the new user.
 * @param {string} password - The password of the new user.
 * @param {string} passwordConfirm - The confirmation of the new user's password.
 * @param {boolean} terms - Whether the user has agreed to the terms and conditions.
 * @returns {object} - JSON object indicating success or failure.
 */
router.post('/register', async (req, res) => {
    const { username, email, password, passwordConfirm, terms } = req.body;

    if (!username || !email || !password || !passwordConfirm) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    if (!terms) {
        return res.status(400).json({ success: false, error: 'You must agree to the terms and conditions' });
    }

    const allowedEmailDomains = ['gmail.com', 'outlook.com', 'yahoo.com'];

    // Check if the email domain is allowed
    const emailDomain = email.split('@')[1];
    if (!allowedEmailDomains.includes(emailDomain)) {
        return res.status(400).json({ success: false, error: 'Email domain not allowed. Only Gmail, Outlook, and Yahoo email addresses are allowed.' });
    }

    // Check if the password and password confirmation match
    if (password !== passwordConfirm) {
        return res.status(400).json({ success: false, error: 'Passwords do not match' });
    }

    // Check if the password meets the minimum length requirement
    if (password.length < 10) {
        return res.status(400).json({ success: false, error: 'Password must be at least 10 characters long!' });
    }

    try {
        // Hash the password before storing it
        const passwordHash = await hashPassword(password);

        const linkToken = bcrypt.hashSync((process.env.APP_SECRET || '') + username + email + Date.now(), 10);

        await dbUsers.createUnverifiedUser(username, email, passwordHash, linkToken);
        const result = await sendVerificationEmail(email, linkToken);
        if (result.skipped) {
            await dbUsers.verifyUser(linkToken);
        }
        return res.json({ success: true });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
            return res.status(409).json({ success: false, error: 'A user with this username or email already exists.' });
        }

        console.error(err);
        return res.status(500).json({ success: false, error: 'Error creating user or sending verification email' });
    }
});

/**
 * Login a user.
 * @route POST /login
 * @param {string} username - The username of the user.
 * @param {string} password - The password of the user.
 * @returns {object} - JSON object indicating success or failure.
 */
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    try {
        const user = await dbUsers.getAdminByUsername(username);

        // If the user does not exist, perform a dummy bcrypt comparison to mitigate timing attacks
        if (!user) {
            await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
            return res.status(400).json({ success: false, error: 'Invalid username or password' });
        }

        // If the user exists, check for failed attempts and lockout
        const consecutiveFailedAttempts = (Number.parseInt(user.consecutive_failed_attempts, 10) || 0) + 1;
        // Store the original consecutive failed attempts before any updates
        const consecutiveFailedAttemptsNotChanged = Number.parseInt(user.consecutive_failed_attempts, 10) || 0;
        // Store the original failed attempts before any updates
        let failedAttempts = Number.parseInt(user.failed_attempts, 10) || 0;

        // Check if the account is locked
        if (user.locked_until && user.locked_until > new Date()) {
            const hours = String(user.locked_until.getHours()).padStart(2, '0');
            const minutes = String(user.locked_until.getMinutes()).padStart(2, '0');
            // Return a 423 Locked status code with a message indicating when the account will be unlocked
            return res.status(423).json({
                success: false,
                error: 'Račun je začasno zaklenjen, poskusi ponovno ob ' + hours + ':' + minutes
            });
        }

        // If the account was previously locked but the lockout period has expired, reset failed attempts
        if (user.locked_until && user.locked_until < new Date()) {
            const userUpdated = await dbUsers.updateFailedAttempts(0, null, consecutiveFailedAttemptsNotChanged, username);
            failedAttempts = Number.parseInt(userUpdated.failed_attempts, 10) || 0;
        }

        // Compare the provided password with the stored password hash
        const passwordResult = await verifyPassword(password, user.password_hash);
        const ok = passwordResult.ok;

        // If the password is incorrect, increment failed attempts and check for lockout
        if (ok === false) {
            failedAttempts += 1;

            // If the failed attempts exceed 4, lock the account for 5 minutes multiplied by the number of consecutive failed attempts
            if (failedAttempts > 4) {
                const lockedUntil = new Date();
                lockedUntil.setMinutes(lockedUntil.getMinutes() + (5 * consecutiveFailedAttempts));

                // Update the failed attempts and lockout time in the database
                await dbUsers.updateFailedAttempts(failedAttempts, lockedUntil, consecutiveFailedAttempts, username);
                return res.status(423).json({ success: false, error: 'Account is temporarily locked. Please try again later.' });
            }

            // Update the failed attempts in the database without changing the consecutive failed attempts
            await dbUsers.updateFailedAttempts(failedAttempts, null, consecutiveFailedAttemptsNotChanged, username);
            return res.status(400).json({ success: false, error: 'Invalid username or password' });
        }

        // If the password is correct, reset failed attempts and lockout time
        if (passwordResult.needsMigration) {
            await dbUsers.updateAdminPassword(await hashPassword(password), user.id);
        }
        await dbUsers.updateFailedAttempts(0, null, 0, username);

        // Set session variables for the logged-in user
        req.session.userId = user.id;
        req.session.username = user.username;
        global.onlineUsers.add(String(user.id));

        return res.json({ success: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: 'Error creating user' });
    }
});

/**
 * Get the currently logged-in user's information.
 * @route GET /me
 * @returns {object} - JSON object containing the username and ID of the logged-in user.
 */
router.get('/me', requireAuth, (req, res) => {
    res.json({ success: true, username: req.session.username, id: req.session.userId });
});

/**
 * Change the password for the currently logged-in user.
 * @route POST /changePassword
 * @param {string} currentPassword - The current password of the user.
 */
router.post('/change-password', requireAuth, async (req, res) => {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const id = req.session.userId;

    if (!currentPassword || !newPassword || !confirmPassword || !id) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    try {
        const user = await dbUsers.getAdminById(id);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        const passwordResult = await verifyPassword(currentPassword, user.password_hash);
        const ok = passwordResult.ok;

        if (ok === false) {
            return res.status(400).json({ success: false, error: 'Password is not correct' });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ success: false, error: 'New passwords do not match' });
        }

        if (newPassword.length < 10) {
            return res.status(400).json({ success: false, error: 'Password must be at least 10 characters long!' });
        }

        const passwordHash = await hashPassword(newPassword);
        await dbUsers.updateAdminPassword(passwordHash, id);

        return res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Error updating password' });
    }
});

/**
 * Logout the currently logged-in user.
 * @route POST /logout
 * @returns {object} - JSON object indicating success or failure.
 */
router.post('/logout', (req, res) => {
    const userId = req.session.userId;

    if (userId) {
        global.onlineUsers.delete(String(userId));
    }

    req.session.destroy(err => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, error: 'Error during logout' });
        }

        res.clearCookie('connect.sid');
        return res.json({ success: true });
    });
});

/**
 * Request a password reset for a user.
 * @route POST /request-password-reset
 * @param {string} email - The email of the user requesting a password reset.
 * @returns {object} - JSON object indicating success or failure.
 */
router.post('/request-password-reset', async (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    try {
        const user = await dbUsers.getAdminByUsername(username);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        const token = bcrypt.hashSync((process.env.APP_SECRET || '') + user.username + user.email + Date.now(), 10);

        const result = await dbUsers.createPasswordResetToken(user.id, user.email, token);

        await emailServices.resetPasswordEmail(user.email, token);

        return res.json({ success: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: 'Error creating password reset token or sending email' });
    }
});

/**
 * Update the username for the currently logged-in user.
 * @route PATCH /update-username
 * @param {string} username - The new username for the user.
 * @returns {object} - JSON object indicating success or failure.
 */
router.patch('/update-username', requireAuth, async (req, res) => {
    const { username } = req.body;
    const userId = req.session.userId;

    if (!username) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    try  {
        await dbUsers.updateUsername(username, userId);
        req.session.username = username;
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
            return res.status(409).json({ success: false, error: 'User with this username already exists!' });
        }
        console.error(err);
        return res.status(500).json({ success: false, error: 'Error updating username' });
    }
});

/**
 * Delete the account of the currently logged-in user.
 * @route DELETE /delete-account
 * @returns {object} - JSON object indicating success or failure.
 */
router.delete('/delete-account', requireAuth, async (req, res) => {
    const userId = req.session.userId;
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    try {
        const user = await dbUsers.getAdminById(userId);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        const passwordResult = await verifyPassword(password, user.password_hash);
        const ok = passwordResult.ok;

        if (ok === false) {
            return res.status(400).json({ success: false, error: 'Password is not correct' });
        }

        await dbUsers.deleteUserById(userId);
        req.session.destroy(err => {
            if (err) {
                console.error(err);
                return res.status(500).json({ success: false, error: 'Error during account deletion' });
            }
            return res.json({ success: true });
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: 'Error during account deletion' });
    }
});

module.exports = router;