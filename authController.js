const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const dbPromise = require('./db');

exports.register = async (req, res) => {
    try {
        const db = await dbPromise;
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        // Check if user exists
        const existingUser = await db.get('SELECT id FROM users WHERE email = ? OR username = ?', [email, username]);
        if (existingUser) {
            return res.status(400).json({ message: "User already exists." });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user - Using prepared statements to prevent SQL Injection
        await db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hashedPassword]);

        res.status(201).json({ message: "User registered successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error during registration." });
    }
};

exports.login = async (req, res) => {
    try {
        const db = await dbPromise;
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        // Find user
        const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials." });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials." });
        }

        // If 2FA is enabled, don't set session yet
        if (user.two_factor_enabled) {
            // Store temporary user info in session for 2FA step
            req.session.tempUser = {
                id: user.id,
                username: user.username,
                email: user.email
            };
            return res.json({ requires2FA: true, message: "Two-factor authentication required." });
        }

        // Normal Login - Set session
        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email
        };

        res.json({ message: "Login successful!", user: req.session.user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error during login." });
    }
};

exports.setup2FA = async (req, res) => {
    try {
        const db = await dbPromise;
        if (!req.session.user) return res.status(401).json({ message: "Unauthorized." });

        const secret = speakeasy.generateSecret({
            name: `SecureLoginApp:${req.session.user.username}`
        });

        // Save secret temporarily
        await db.run('UPDATE users SET two_factor_secret = ? WHERE id = ?', [secret.base32, req.session.user.id]);

        const dataUrl = await qrcode.toDataURL(secret.otpauth_url);
        res.json({ qrCode: dataUrl, secret: secret.base32 });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to setup 2FA." });
    }
};

exports.verify2FA = async (req, res) => {
    try {
        const db = await dbPromise;
        const { token } = req.body;
        const tempUser = req.session.tempUser;
        const currentUser = req.session.user;

        const userId = currentUser ? currentUser.id : (tempUser ? tempUser.id : null);
        
        if (!userId) return res.status(401).json({ message: "Unauthorized." });

        const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
        
        const verified = speakeasy.totp.verify({
            secret: user.two_factor_secret,
            encoding: 'base32',
            token
        });

        if (verified) {
            if (!user.two_factor_enabled) {
                // First time activation
                await db.run('UPDATE users SET two_factor_enabled = 1 WHERE id = ?', [userId]);
            }

            if (tempUser) {
                req.session.user = tempUser;
                delete req.session.tempUser;
            }

            res.json({ success: true, message: "2FA Verified!" });
        } else {
            res.status(400).json({ success: false, message: "Invalid 2FA token." });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error verifying 2FA." });
    }
};

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ message: "Could not log out." });
        res.clearCookie('connect.sid');
        res.json({ message: "Logged out successfully." });
    });
};

exports.getMe = async (req, res) => {
    try {
        const db = await dbPromise;
        if (!req.session.user) return res.status(401).json({ message: "Not authenticated" });
        
        const user = await db.get('SELECT id, username, email, two_factor_enabled FROM users WHERE id = ?', [req.session.user.id]);
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: "Error fetching user data." });
    }
};
