require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

<<<<<<< HEAD
const expenseRoutes = require('./routes/expenses');
=======
const expenseRoutes = require('./routes/rot');
>>>>>>> 50fa9d051e3ee157e36794f5d68afa50c30cd901
const errorHandler = require('./middleware/errorHandle');

const app = express();
app.use(express.json());

<<<<<<< HEAD
app.get('/health', (req, res) => res.json({ success: true, message: 'OK' }));
app.use('/api/expenses', expenseRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
=======
app.use('/api/expenses', expenseRoutes);

>>>>>>> 50fa9d051e3ee157e36794f5d68afa50c30cd901
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    mongoose.connect(process.env.MONGODB_URI)
        .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
        .catch((err) => {
            console.error('Database connection error:', err.message);
            process.exit(1);
        });
}

module.exports = app; // for tests