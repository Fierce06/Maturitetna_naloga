require('dotenv').config();

const express = require('express');

const session = require('express-session');
const path = require('path');

const requireAuth = require('./middleware/requireAuth');

const rateLimit = require('express-rate-limit');

const app = express();
const PORT = 3200;

// Trust proxy for rate limiting and session handling
app.set('trust proxy', 1);

// Global middleware
app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true }));

// Session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 8
    }
}));

// Online users
const onlineUsers = new Set();
global.onlineUsers = onlineUsers;



// // General API rate limiter
// const generalLimiter = rateLimit({
//     windowMs: 15 * 60 * 1000, // 15 minutes
//     limit: 100,               // 100 requests per IP
//     standardHeaders: 'draft-8',
//     legacyHeaders: false,
//     message: {
//         error: 'Too many requests. Please try again later.'
//     }
// });
// // Apply to all API endpoints
// app.use('/api/', generalLimiter);



// Login rate limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        error: 'Too many login attempts. Try again later.'
    }
});
app.use('/api/auth/login', loginLimiter);

// Registration rate limiter
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 2,
    message: { error: 'Too many registration attempts.' }
});
app.use('/api/auth/register', registerLimiter);

const resetPasswordLimiter = rateLimit({
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
    limit: 1,
    message: { error: 'Too many password reset requests. Please try again later.' }
});
app.use('/api/auth/request-password-reset', resetPasswordLimiter);

// Midnight proccesses
const cron = require('node-cron');
const midnight = require('./server/midnight');

cron.schedule('0 0 * * *', async () => {
    console.log('Running midnight process...');

    try {
        await midnight.resetMonthlyUsage();
        await midnight.cleanUpOldUnverifiedUsers();
        await midnight.cleanResetPasswordTokens();

        console.log('Midnight process completed.');
    } catch (error) {
        console.error('Midnight process failed:', error);
    }
}, {
    timezone: 'Europe/Ljubljana'
});


app.get('/index.html', (req, res) => {
    return res.redirect('/');
});

app.use(express.static(path.join(__dirname, 'public'), { index: false }));

app.get('/', (req, res) => {
    const imeDatoteke = req.session.userId ? 'index.html' : 'landing.html';
    res.sendFile(path.join(__dirname, 'public', imeDatoteke));
});


app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

app.get('/subjects', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'subjects.html'));
});

app.get('/notebook', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'notebook.html'));
});

app.get('/knowledge', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'knowledge.html'));
});

app.get('/study', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'study.html'));
});

app.get('/exam', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'exam.html'));
});

app.get('/calendar', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'calendar.html'));
});

app.get('/settings', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'settings.html'));
});

app.get('/subscription', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'subscription.html'));
});

app.get('/subject-info', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'subject-info.html'));
});

app.get('/friends', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'friends.html'));
});

app.get('/verify-email', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'verification.html'));
});

app.get('/reset-password', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'reset_password.html'));
});

// API for authentication, subjects, exams, notebook, profile photo, quizzes, friends, and battles
app.use('/api/auth', require('./routes/auth'));
app.use('/api/subjects', require('./routes/subjects'));
app.use('/api/subjects/:subjectId/materials', require('./routes/materials'));
app.use('/api/exams', require('./routes/exams'));
app.use('/api/notebook', require('./routes/notebook'));
app.use('/api/profile-photo', require('./routes/profilePhoto'));
app.use('/api/quiz', require('./routes/quizzes'));
app.use('/api/friends', require('./routes/friends'));   
app.use('/api/battles', require('./routes/battles'));

app.use("/legal", express.static(
    path.join(__dirname, "documentation")
));

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

