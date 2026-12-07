const client = require('./db');

/**
 * Get the total number of users in the database.
 * @returns 
 */
module.exports.numberOfUsers = async function() {
    const query = 'SELECT COUNT(*) AS count FROM users';
    const [rows] = await client.query(query);
    return rows[0].count;
};

/**
 * Get an admin by their username.
 * @param {string} username 
 * @returns 
 */
module.exports.getAdminByUsername = async function(username) {
    const query = 'SELECT * FROM users WHERE username = ? LIMIT 1';
    const [rows] = await client.query(query, [username]);
    return rows[0];
};

/**
 * Get an admin by their ID.
 * @param {number} id 
 * @returns 
 */
module.exports.getAdminById = async function(id) {
    const query = 'SELECT * FROM users WHERE id = ? LIMIT 1';
    const [rows] = await client.query(query, [id]);
    return rows[0];
};

/**
 * Create a new user.
 * @param {string} username 
 * @param {string} email 
 * @param {string} passwordHash 
 * @returns 
 */
module.exports.createUser = async function(username, email, passwordHash) {
    const insertQuery = `INSERT INTO users (username, email, password_hash)
            VALUES (?, ?, ?)`;
    const [result] = await client.query(insertQuery, [username, email, passwordHash]);
    const createTokenUseQuery = `INSERT INTO token_use (user_id, tokens_used)
            VALUES (?, 0)`;
    await client.query(createTokenUseQuery, [result.insertId]);
    const createSubscriptionQuery = `INSERT INTO subscription (user_id, plan_name, start_date, end_date)
            VALUES (?, 'free', NOW(), NOW() + INTERVAL 30 DAY)`;
    await client.query(createSubscriptionQuery, [result.insertId]);
    const selectQuery = 'SELECT id, username, password_hash, failed_attempts, locked_until, created_at, consecutive_failed_attempts FROM users WHERE id = ? LIMIT 1';
    const [rows] = await client.query(selectQuery, [result.insertId]);
    return rows[0];
};

/**
 * Update the failed attempts for a user.
 * @param {number} failed_attempts 
 * @param {string} locked_until 
 * @param {number} consecutive_failed_attempts 
 * @param {string} username 
 * @returns 
 */
module.exports.updateFailedAttempts = async function(failed_attempts, locked_until, consecutive_failed_attempts, username) {
    const query = `UPDATE users 
                       SET failed_attempts=?, locked_until=?, consecutive_failed_attempts=?
                       WHERE username=?`;
    await client.query(query, [failed_attempts, locked_until, consecutive_failed_attempts, username]);
    const [rows] = await client.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
    return rows[0];
};

/**
 * Update the password for an admin.
 * @param {string} passwordHash 
 * @param {number} id 
 * @returns 
 */
module.exports.updateAdminPassword = async function(passwordHash, id) {
    const query = 'UPDATE users SET password_hash = ? WHERE id = ?';
    await client.query(query, [passwordHash, id]);
    const [rows] = await client.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return rows[0];
};

/**
 * Update the username for a user.
 * @param {*} username 
 * @param {*} id 
 * @returns 
 */
module.exports.updateUsername = async function(username, id) {
    const query = 'UPDATE users SET username = ? WHERE id = ?';
    await client.query(query, [username, id]);
    const [rows] = await client.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return rows[0];
} 

/**
 * Update the token use for a user.
 * @param {*} tokenUse 
 * @param {*} id 
 * @returns 
 */
module.exports.updateTokenUse = async function(tokenUse, id) {
    const query = 'UPDATE token_use SET tokens_used = tokens_used + ?, month_usage = month_usage + ? WHERE user_id = ?';
    await client.query(query, [tokenUse, tokenUse, id]);
    const [rows] = await client.query('SELECT * FROM token_use WHERE id = ? LIMIT 1', [id]);
    return rows[0];
}

/**
 * Get the token use for a user.
 * @param {*} id 
 * @returns 
 */
module.exports.getTokenUse = async function(id) {
    const query = 'SELECT * FROM token_use WHERE user_id = ? LIMIT 1';
    const [rows] = await client.query(query, [id]);
    return rows[0];
}

/**
 * Create an unverified user.
 * @param {*} username
 * @param {*} email
 * @param {*} passwordHash
 * @param {*} verificationToken
 */
module.exports.createUnverifiedUser = async function(username, email, passwordHash, verificationToken) {
    const user = `SELECT * FROM users WHERE username = ? OR email = ?`;
    const [existingUsers] = await client.query(user, [username, email]);
    if (existingUsers.length > 0) {
        throw new Error('Username or email already exists');
    }
    const insertQuery = `INSERT INTO unverified_users (username, email, password_hash, verification_token)
            VALUES (?, ?, ?, ?)`;
    await client.query(insertQuery, [username, email, passwordHash, verificationToken]);
}

/**
 * Verify a user by their verification token.
 * @param {string} token
 * @returns
 */
module.exports.verifyUser = async function(token) {
    const connection = await client.getConnection();
    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        const selectQuery = `SELECT * FROM unverified_users
            WHERE verification_token = ? AND expires_at > NOW()
            LIMIT 1 FOR UPDATE`;
        const [rows] = await connection.query(selectQuery, [token]);
        if (rows.length === 0) {
            await connection.rollback();
            transactionStarted = false;
            return null;
        }

        const user = rows[0];
        const insertQuery = `INSERT INTO users (username, email, password_hash)
                VALUES (?, ?, ?)`;
        const [result] = await connection.query(insertQuery, [user.username, user.email, user.password_hash]);
        await connection.query('INSERT INTO token_use (user_id, tokens_used, month_usage) VALUES (?, 0, 0)', [result.insertId]);
        await connection.query('INSERT INTO subscription (user_id, plan_name, start_date, end_date) VALUES (?, "free", NOW(), NOW() + INTERVAL 30 DAY)', [result.insertId]);
        await connection.query('DELETE FROM unverified_users WHERE id = ?', [user.id]);

        await connection.commit();
        transactionStarted = false;
        return user;
    } catch (err) {
        if (transactionStarted) {
            await connection.rollback();
        }
        throw err;
    } finally {
        connection.release();
    }
}

/**
 * Clean up old unverified users whose verification tokens have expired.
 */
module.exports.cleanUpOldUnverifiedUsers = async function() {
    const query = 'DELETE FROM unverified_users WHERE expires_at < NOW()';
    await client.query(query);
}

/**
 * Delete a user by their ID.
 * @param {*} id - The ID of the user to delete.
 */
module.exports.deleteUserById = async function(id) {
    const query = 'DELETE FROM users WHERE id = ?';
    await client.query(query, [id]);
}

/**
 * Create a password reset token for a user.
 * @param {*} userId 
 * @param {*} email 
 * @param {*} token 
 */
module.exports.createPasswordResetToken = async function(userId, email, token) {
    const insertQuery = `INSERT INTO reset_password_tokens (user_id, email, token, expires_at)
            VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`;
    await client.query(insertQuery, [userId, email, token]);
}

/**
 * Get a password reset token by its value.
 * @param {*} token 
 * @returns 
 */
module.exports.getPasswordResetToken = async function(token) {
    const query = 'SELECT * FROM reset_password_tokens WHERE token = ? AND expires_at > NOW() LIMIT 1';
    const [rows] = await client.query(query, [token]);
    return rows[0];
}

/**
 * Remove a password reset token.
 * @param {*} token 
 */
module.exports.removePasswordResetToken = async function(token) {
    const query = 'DELETE FROM reset_password_tokens WHERE token = ?';
    await client.query(query, [token]);
}

/**
 * Clean up expired reset password tokens from the database. This function should be called periodically to ensure that old tokens are removed.
 */
module.exports.cleanResetPasswordTokens = async function() {
    const query = 'DELETE FROM reset_password_tokens WHERE expires_at < NOW()';
    await client.query(query);
}