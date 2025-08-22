require('dotenv').config()
// 1. Express paketini projemize dahil ediyoruz.
const express = require('express');
const mongoose = require('mongoose');

const Task = require('./models/task');
const authMiddleware = require('./middleware/authMiddleware')
// 2. Express uygulamasını oluşturuyoruz.
const app = express();

//Gelen JSON verileri okuyabilmek için middleware
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('MongoDB veritabanına başarıyla bağlanıldı.');
    })
    .catch((err) => {
        console.error('Veritabanı bağlantı hatası:', err);
    });
// 3. Sunucumuzun çalışacağı portu belirliyoruz.
const port = process.env.PORT || 3000;

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// 4. Ana sayfaya (yani '/') bir GET isteği geldiğinde ne olacağını tanımlıyoruz.
//    İstek (req) ve Cevap (res) nesnelerini alır.
//    res.send() ile tarayıcıya bir cevap göndeririz.
app.get('/', (req, res) => {
    res.send('Merhaba Dünya!');
});

// 5. Sunucuyu başlattığımız ve gelen istekleri dinlemeye başladığımız yer.
app.listen(port, () => {
    console.log(`Sunucu http://localhost:${port} adresinde çalışıyor`);
});
//authMiddleware burda önce headerdaki token uygun mu değil mi diye bakıyor uygunsa user bilgilerini req'e atıyor
app.get('/gorevler', authMiddleware, async (req, res) => {
    try {
        //Task modelini kullanarak mongodbdeki tüm taskları getir.
        const tasks = await Task.find({ userId: req.user.id });
        res.status(200).json(tasks);
    } catch (e) {
        res.status(500).json({ message: 'Görevler alınırken bir hata oluştu.' })
    }
    //res.send otomatik json'a çeviriyor

})
app.post('/gorevler', authMiddleware, async (req, res) => {
    try {
        const newTask = new Task({
            description: req.body["description"],
            userId: req.user.id
        })

        const savedTask = await newTask.save();
        res.status(201).json(savedTask);

    } catch (e) {
        res.status(500).json({ message: 'Gorev eklenirken bir hata oluştu' })
    }
})
app.delete('/gorevler/:id', authMiddleware, async (req, res) => {
    try {
        const deletedTask = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        if (!deletedTask) {
            return res.status(404).json({ message: 'Görev bulunamadı veya bu işlemi yapmaya yetkiniz yok.' });
        }
        res.status(200).json({ message: "Görev başarı ile silindi" })

    } catch (e) {
        res.status(500).json({ message: "Görev silinirken hata oluştu" })
    }
})
app.put('/gorevler/:id', authMiddleware, async (req, res) => {
    try {
        const { description, isCompleted } = req.body;
        const updatedTask = await Task.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { description, isCompleted },
            { new: true, runValidators: true }//new: true güncel halini döndürür, runValidators şema kurallarını çalıştırır
        )
        if (!updatedTask) {
            return res.status(404).json({ message: 'Görev bulunamadı veya bu işlemi yapmaya yetkiniz yok.' });
        }

        res.status(200).json(updatedTask);
    }
    catch (e) {
        res.status(500).json({ message: 'Görev güncellenirken bir hata oluştu.' });
    }
})