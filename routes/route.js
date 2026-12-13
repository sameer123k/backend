const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

const dbmodel = require('../model/user');

const tokenModel = require('../model/tokensave');

const requireAuth = require('../middleware/auth');

const secretKey = process.env.Secrek_key_is;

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
        const allData = await dbmodel.find();  // find for all data get mongodb method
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
            message: "Login Successful",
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


module.exports = router; 