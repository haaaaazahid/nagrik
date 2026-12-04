const express = require('express');
const http = require('http');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const dotenv = require('dotenv');
const { sequelize, Department } = require('./models');
const socketService = require('./services/socket');

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

socketService.init(server);

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://nagrik-six.vercel.app',
    'https://nagrik-git-main-zahids-projects-427516ab.vercel.app'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' }
});
app.use('/api', apiLimiter);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'NAGRIK API is running' });
});

const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/users');

app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    await sequelize.sync({ force: false, alter: false });
    console.log('Database models synced.');

    const count = await Department.count();
    if (count === 0) {
      await Department.bulkCreate([
        { name: 'Roads & Infrastructure', code: 'ROADS' },
        { name: 'Waste Management', code: 'WASTE' },
        { name: 'Water & Sewage', code: 'WATER' },
        { name: 'Electricity & Streetlights', code: 'ELEC' },
        { name: 'Public Safety', code: 'SAFETY' },
        { name: 'Traffic & Transport', code: 'TRAFFIC' },
        { name: 'Health & Sanitation', code: 'HEALTH' }
      ]);
      console.log('Departments seeded.');
    }

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Nagrik Server running on http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();