const jwt = require('jsonwebtoken')

module.exports = function (req, res, next) {
    const token = req.header('Authorization');
    if (!token) {
        return res.status(401).json({ message: "Yetkilednirme reddeildi. Token bulunamadı" })
    }

    const tokenPart = token.split(' ')[1];
    if (!tokenPart) {
        return res.status(401).json({ message: "Token formatı hatalı" })
    }
    try {
        const decoded = jwt.verify(tokenPart, process.env.JWT_SECRET)
        req.user = decoded.user
        next();//routerlara geç
    } catch (e) {
        console.log(e.message)
        res.status(401).json({ message: "Token geçerli değil." })
    }
}