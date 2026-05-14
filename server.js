require('dotenv').config();
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const authController = require('./authController');

const app = express();

// SECURITY MIDDLEWARE
app.use(helmet({
    contentSecurityPolicy: false, // For simplicity in this demo to allow inline scripts/styles if needed
}));
app.use(cors({
    origin: true,
    credentials: true
}));

// LOGGING MIDDLEWARE
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// BODY PARSER
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// STATIC FILES
app.use(express.static(path.join(__dirname)));

// SESSION CONFIGURATION
app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, // Protection against XSS
        secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
}));

// AUTH ROUTES
app.post('/api/register', authController.register);
app.post('/api/login', authController.login);
app.post('/api/logout', authController.logout);
app.get('/api/me', authController.getMe);
app.post('/api/2fa/setup', authController.setup2FA);
app.post('/api/2fa/verify', authController.verify2FA);

// Serve Frontend Files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// ERROR HANDLING
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Secure Server running on http://localhost:${PORT}`);
});