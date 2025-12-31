const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Email configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// API Routes

// Get pricing packages
app.get('/api/packages', (req, res) => {
    const packages = [
        {
            id: 1,
            name: 'باقة منزل',
            description: 'مناسب للمنازل الصغيرة',
            price: 2500,
            oldPrice: 3125,
            features: [
                '2 كاميرا 4MP',
                'مسجل فيديو 4 قنوات',
                'تخزين 1TB',
                'تطبيق للموبايل',
                'تركيب مجاني'
            ],
            popular: false
        },
        {
            id: 2,
            name: 'باقة شقة',
            description: 'الأكثر مبيعاً للشقق',
            price: 3500,
            oldPrice: 4375,
            features: [
                '3 كاميرا 4MP',
                'مسجل فيديو 8 قنوات',
                'تخزين 2TB',
                'كشف حركة',
                'تركيب مجاني'
            ],
            popular: true
        },
        {
            id: 3,
            name: 'باقة شركة',
            description: 'للشركات والمكاتب',
            price: 5000,
            oldPrice: 6250,
            features: [
                '5 كاميرا 5MP',
                'مسجل فيديو 16 قنوات',
                'تخزين 4TB',
                'مراقبة عن بعد',
                'تركيب مجاني'
            ],
            popular: false
        }
    ];
    res.json(packages);
});

// Submit inspection request
app.post('/api/inspection', async (req, res) => {
    try {
        const { fullName, phone, address, inspectionDate, notes } = req.body;

        // Save to database (in real app)
        // For now, just send email
        
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_EMAIL,
            subject: 'طلب معاينة جديدة - Eyesafe',
            html: `
                <h3>طلب معاينة جديدة</h3>
                <p><strong>الاسم:</strong> ${fullName}</p>
                <p><strong>الهاتف:</strong> ${phone}</p>
                <p><strong>العنوان:</strong> ${address}</p>
                <p><strong>التاريخ المقترح:</strong> ${inspectionDate}</p>
                <p><strong>ملاحظات:</strong> ${notes || 'لا يوجد'}</p>
            `
        };

        await transporter.sendMail(mailOptions);

        res.json({ 
            success: true, 
            message: 'تم إرسال طلب المعاينة بنجاح! سنتصل بك قريباً.' 
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'حدث خطأ أثناء إرسال الطلب' 
        });
    }
});

// Calculate quote
app.post('/api/calculate-quote', (req, res) => {
    const { propertyType, camerasCount, cameraQuality, storage } = req.body;

    // Price calculation logic
    const prices = {
        propertyType: {
            house: 500,
            apartment: 400,
            villa: 600,
            shop: 450,
            office: 550
        },
        cameras: {
            '2': 1000,
            '3': 1500,
            '4': 2000,
            '5': 2500,
            '6': 3000,
            '8': 4000
        },
        quality: {
            '2mp': 300,
            '4mp': 500,
            '5mp': 700,
            '8mp': 1000
        },
        storage: {
            '500gb': 200,
            '1tb': 400,
            '2tb': 600,
            '4tb': 800
        }
    };

    const basePrice = 
        prices.propertyType[propertyType] +
        prices.cameras[camerasCount] +
        prices.quality[cameraQuality] +
        prices.storage[storage];

    const installationCost = 500;
    let totalPrice = basePrice + installationCost;
    totalPrice = totalPrice * 0.8; // 20% discount

    res.json({
        success: true,
        price: Math.round(totalPrice),
        formattedPrice: Math.round(totalPrice).toLocaleString() + ' درهم'
    });
});

// Submit contact form
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_EMAIL,
            subject: 'رسالة جديدة من موقع Eyesafe',
            html: `
                <h3>رسالة جديدة</h3>
                <p><strong>الاسم:</strong> ${name}</p>
                <p><strong>البريد الإلكتروني:</strong> ${email}</p>
                <p><strong>الهاتف:</strong> ${phone}</p>
                <p><strong>الرسالة:</strong> ${message}</p>
            `
        };

        await transporter.sendMail(mailOptions);

        res.json({ 
            success: true, 
            message: 'تم إرسال رسالتك بنجاح! سنرد عليك قريباً.' 
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'حدث خطأ أثناء إرسال الرسالة' 
        });
    }
});

// Get statistics
app.get('/api/statistics', (req, res) => {
    res.json({
        installations: 156,
        happyClients: 142,
        supportTickets: 23,
        avgResponseTime: '2 ساعة'
    });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});