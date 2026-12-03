const express = require('express');
const cors = require('cors');
const { readUser } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { webhook } = require('./controllers/paymentController');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));

app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), webhook);

app.use(express.json());
app.use(readUser);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
