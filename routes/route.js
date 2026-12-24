const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// for otp
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const router = express.Router();

const dbmodel = require('../model/user');

const tokenModel = require('../model/tokensave');

const requireAuth = require('../middleware/auth');

const secretKey = process.env.Secrek_key_is || process.env.JWT_SECRET;

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '');


router.post('/addUser', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, phone, and password are required'
            });
        }
        if (!isEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'A valid email address is required'
            });
        }
        if (!/^\d{10}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: 'Phone number must contain 10 digits'
            });
        }
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters'
            });
        }

        const addUserIs = new dbmodel({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            password: await bcrypt.hash(password, 12)
        });

        const dataSave = await addUserIs.save();

        const safeData = dataSave.toObject();
        delete safeData.password;

        res.status(201).json({
            success: true,
            message: 'Registration Successfully',
            data: safeData
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
});

router.get('/getall', async (req, res) => {
    try {
        const allData = await dbmodel.find();
        res.status(200).json({
            message: 'Get Data Successfully',
            data: allData
        })

    } catch (error) {
        res.status(302).json(error);
    }
})

router.get('/getUser/:id', async (req, res) => {
    try {
        const UserId = req.params.id;
        const uerDataIs = await dbmodel.findById(UserId);
        res.status(200).json({
            message: 'fetch done',
            data: uerDataIs
        })
    } catch (error) {
        res.status(302).json({ error });
    }
})

router.delete('/deleteuser/:id', async (req, res) => {
    try {
        const UserId = req.params.id;

        const dataDelete = await dbmodel.findByIdAndDelete(UserId);

        res.status(200).json({
            message: 'data delete successfully'
        })

    } catch (error) {
        res.status(302).json(error);
    }
})

router.post('/loginUser', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!isEmail(email) || !password) {
            return res.status(400).json({
                sts: 2,
                success: false,
                message: 'A valid email and password are required'
            });
        }

        const EmailCheck = await dbmodel.findOne({ email: email.trim().toLowerCase() }).select('+password');

        if (!EmailCheck) {
            return res.status(401).json({
                sts: 2,
                success: false,
                message: "Invalid email or password",
            });
        }
        const PassCheck = await bcrypt.compare(password, EmailCheck.password);
        if (!PassCheck) {
            return res.status(401).json({
                sts: 2,
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign({ userId: EmailCheck._id }, secretKey, { expiresIn: '1hr' });

        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1);

        await tokenModel.create({
            userId: EmailCheck._id,
            token,
            expiresAt
        });

        return res.status(200).json({
            sts: 3,
            success: true,
            message: "Login Successfull",
            username: EmailCheck.name,
            token,
            userEmail: EmailCheck.email,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
})

router.post('/verifytoken', requireAuth, async (req, res) => {
    const token = req.token;
    try {
        const checktoken = await tokenModel.findOne({ token });
        if (!checktoken) {
            return res.status(401).json({
                "message": "Token Not Found",
                status: 1,
            });
        }
        return res.json({
            "message": "Token Matched Successfully",
            status: 0,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Token verification failed'
        });
    }
})

router.delete('/deletetoken', requireAuth, async (req, res) => {
    const tokenis = req.token;
    try {
        await tokenModel.findOneAndDelete({ token: tokenis });
        return res.json({
            "status": 0,
            "message": "Logout Successfully"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Logout failed'
        });
    }
})

router.post('/changepass', async (req, res) => {

    const { email, oldpassword, newpassword } = req.body;

    try {
        const emailCheck = await dbmodel.findOne({ email });

        if (!emailCheck) {
            return res.json({ "message": "Email Not Found" });
        }
        else {
            const passCheck = await bcrypt.compare(oldpassword, emailCheck.password);

            if (!passCheck) {
                return res.json({ "message": "Old Password Not Matched" });
            }
            else {
                const hashnewpass = await bcrypt.hash(newpassword, 12);

                const updatepass = await dbmodel.findOneAndUpdate(
                    { email: email },
                    {
                        $set: { password: hashnewpass }
                    },
                    { new: true }
                );

                return res.json({ "message": "Password Changed Successfully" });
            }
        }

    } catch (error) {
        return res.status(500).json(error);
    }
});

// Configure Nodemailer (Use Gmail App Password or a service like Resend)

const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

router.post("/resetpass", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                sts: 1,
                message: "Email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (!isEmail(normalizedEmail)) {
            return res.status(400).json({
                sts: 1,
                message: "A valid email address is required"
            });
        }

        // Find user
        const user = await dbmodel
            .findOne({ email: normalizedEmail })
            .select('+resetOtp +resetOtpExpires');

        if (!user) {
            return res.status(404).json({
                sts: 1,
                message: "No account found for this email"
            });
        }

        if (user.resetOtpExpires &&
            user.resetOtpExpires.getTime() > Date.now() + (9 * 60 * 1000)) {
            return res.status(429).json({
                sts: 1,
                message: "Please wait before requesting another OTP"
            });
        }

        // Generate secure 6-digit OTP
        const otp = crypto
            .randomInt(100000, 1000000)
            .toString();

        // Hash OTP before saving
        user.resetOtp = await bcrypt.hash(otp, 12);

        // OTP expires after 10 minutes
        user.resetOtpExpires = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await user.save();

        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: "Blog Management Password Reset",
                text: `Your OTP for password reset is ${otp}.
                       It expires in 10 minutes.
                       Do not share this OTP with anyone.`
            });
        } catch (mailError) {
            user.resetOtp = undefined;
            user.resetOtpExpires = undefined;
            await user.save();

            console.error("Password reset email failed:", {
                code: mailError.code,
                responseCode: mailError.responseCode
            });

            return res.status(502).json({
                sts: 1,
                message: "Password reset email could not be sent."
            });
        }

        return res.status(200).json({
            sts: 0,
            message: "OTP sent successfully. Please check your inbox or messages to verify."
        });

    } catch (error) {
        console.error("Password reset error:", {
            name: error.name,
            code: error.code,
            message: error.message
        });

        return res.status(500).json({
            sts: 1,
            message: "Something went wrong. Please try again."
        });
    }
});

router.post('/verifyresetotp', async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!isEmail(email) || !/^\d{6}$/.test(otp || '')) {
            return res.status(400).json({
                sts: 1,
                message: "A valid email and 6-digit OTP are required"
            });
        }

        const user = await dbmodel
            .findOne({ email: email.trim().toLowerCase() })
            .select('+resetOtp +resetOtpExpires');

        if (!user || !user.resetOtp || !user.resetOtpExpires) {
            return res.status(400).json({
                sts: 1,
                message: "OTP has not been requested or has expired"
            });
        }
        if (user.resetOtpExpires.getTime() < Date.now()) {
            return res.status(400).json({
                sts: 1,
                message: "OTP has expired"
            });
        }

        const otpMatches = await bcrypt.compare(String(otp), user.resetOtp);
        if (!otpMatches) {
            return res.status(400).json({
                sts: 1,
                message: "Invalid OTP"
            });
        }

        const resetTokenId = crypto.randomBytes(32).toString('hex');
        user.resetOtp = undefined;
        user.resetOtpExpires = undefined;
        user.resetTokenHash = await bcrypt.hash(resetTokenId, 12);
        user.resetTokenExpires = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        const resetToken = jwt.sign(
            { userId: user._id.toString(), purpose: 'password-reset', jti: resetTokenId },
            secretKey,
            { expiresIn: '10m' }
        );

        return res.json({
            sts: 0,
            message: "OTP verified successfully",
            resetToken
        });
    } catch (error) {
        return res.status(500).json({
            sts: 1,
            message: "Unable to verify OTP"
        });
    }
});

router.post('/resetpassword', async (req, res) => {
    try {
        const { resetToken, newPassword } = req.body;
        if (!resetToken || typeof newPassword !== 'string' || newPassword.length < 8) {
            return res.status(400).json({
                sts: 1,
                message: "A valid reset token and password are required"
            });
        }

        const payload = jwt.verify(resetToken, secretKey);
        if (payload.purpose !== 'password-reset') {
            return res.status(400).json({
                sts: 1,
                message: "Invalid reset token"
            });
        }

        const user = await dbmodel
            .findById(payload.userId)
            .select('+resetTokenHash +resetTokenExpires');
        if (!user || !user.resetTokenHash || !user.resetTokenExpires ||
            user.resetTokenExpires.getTime() < Date.now()) {
            return res.status(404).json({
                sts: 1,
                message: "Reset token is invalid or has expired"
            });
        }

        const tokenMatches = await bcrypt.compare(payload.jti, user.resetTokenHash);
        if (!tokenMatches) {
            return res.status(400).json({
                sts: 1,
                message: "Reset token is invalid"
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        user.resetTokenHash = undefined;
        user.resetTokenExpires = undefined;
        await user.save();

        return res.json({
            sts: 0,
            message: "Password reset successfully"
        });
    } catch (error) {
        return res.status(400).json({
            sts: 1,
            message: "Reset link or token is invalid or has expired"
        });
    }
});


module.exports = router; 