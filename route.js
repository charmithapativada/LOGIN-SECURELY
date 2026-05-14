const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendOTP = require("../utils/sendOTP");

const {
    body,
    validationResult
} = require("express-validator");

const router = express.Router();


// REGISTER
router.post(
    "/register",

    [
        body("username").notEmpty(),
        body("email").isEmail(),
        body("password").isLength({ min: 6 })
    ],

    async (req, res) => {

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array()
            });
        }

        try {

            const { username, email, password } = req.body;

            const existingUser = await User.findOne({ email });

            if (existingUser) {
                return res.status(400).json({
                    message: "User already exists"
                });
            }

            const salt = await bcrypt.genSalt(10);

            const hashedPassword = await bcrypt.hash(password, salt);

            const user = new User({
                username,
                email,
                password: hashedPassword
            });

            await user.save();

            res.json({
                message: "Registration Successful"
            });

        } catch (err) {

            res.status(500).json({
                error: err.message
            });
        }
    }
);


// LOGIN
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid Credentials"
            });
        }

        const validPass = await bcrypt.compare(password, user.password);

        if (!validPass) {
            return res.status(400).json({
                message: "Invalid Credentials"
            });
        }

        // OPTIONAL 2FA OTP

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        user.otp = otp;

        user.otpExpires = Date.now() + 5 * 60 * 1000;

        await user.save();

        await sendOTP(email, otp);

        res.json({
            message: "OTP Sent to Email"
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });
    }
});


// VERIFY OTP
router.post("/verify-otp", async (req, res) => {

    try {

        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (
            !user ||
            user.otp !== otp ||
            user.otpExpires < Date.now()
        ) {

            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        user.otp = null;
        user.otpExpires = null;

        await user.save();

        res.json({
            token,
            message: "Login Successful"
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });
    }
});

module.exports = router;