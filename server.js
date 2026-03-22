require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcrypt');
const User = require('./models/User');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/missing', require('./routes/missingRoutes'));
app.use('/api/found', require('./routes/foundRoutes'));
app.use('/api/match', require('./routes/matchRoutes'));

app.get('/', (req, res) => {
    res.send('Missing People Finder API is running...');
});

// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/missingPeopleDB';

const seedAdmins = async () => {
    try {
        const admins = [
            { email: 'admin1@missing.com', password: 'password123', role: 'admin' },
            { email: 'admin2@missing.com', password: 'password123', role: 'admin' }
        ];
        for (const admin of admins) {
            const exists = await User.findOne({ email: admin.email });
            if (!exists) {
                const hashedPassword = await bcrypt.hash(admin.password, 10);
                await User.create({ email: admin.email, password: hashedPassword, role: 'admin' });
                console.log(`Seeded admin: ${admin.email}`);
            }
        }
    } catch (err) {
        console.error('Error seeding admins:', err);
    }
};

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('MongoDB connected successfully');
        await seedAdmins();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('Database connection error:', err);
    });
