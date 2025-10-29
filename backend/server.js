require('dotenv').config();
const connectDB = require('./db');
const express = require('express');
const cors = require('cors');
const app = express();

const recruiterRoutes = require('./routes/recruiterRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/recruiters', recruiterRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/schedules', scheduleRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('Hello from RecruiterHub backend!');
}); 

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});

