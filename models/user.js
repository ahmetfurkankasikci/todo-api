const mongoose = require("mongoose");
const bcrypt = require('bcryptjs');

const userScheme = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
    }
})
//()=> kullanırsak burda this dökümana bakıyor isModified var mı diye function kullanırsak prede mongooseda isModified var mı diye bakıyor
userScheme.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    //şifreleri aynı olan kullanıcıların hashlerinin de aynı olmaması için eklenen anlamsız metin(tuzlama)
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password,salt);

    next();

})

const User = mongoose.model('User', userScheme);

module.exports = User;