const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken')
const User = require('../models/user');

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        let user = await User.findOne({ email })
        if (user) {
            return res.status(400).json({ message: "Bu email adresi zaten kullanılıyor" })
        }
        user = new User({ email, password })
        await user.save();

        res.status(201).json({ message: "Kullanıcı başarıyla oluşturuldu" })
    } catch (e) {
        console.log(e.message)
        res.status(500).json({ message: "Sunucu hatası" })
    }
})

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Bu email adresi kullanılmıyor" })
        }
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Email yada şifre Hatalı" })

        }
        const payload = {
            user: {
                id: user.id,
            }
        }
        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token })
            }
        )
    } catch (e) {
        console.error(e.message);
        res.status(500).json({ message: "Sunucuda hata oluştu" })

    }
})
module.exports = router;