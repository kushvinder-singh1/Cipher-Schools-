const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/assignments', require('./routes/assignments'));
app.use('/api/execute', require('./routes/execute'));
app.use('/api/hints', require('./routes/hints'));
app.use('/api/attempts', require('./routes/attempts'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CipherSQLStudio API is running' });
});

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ciphersqlstudio')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

