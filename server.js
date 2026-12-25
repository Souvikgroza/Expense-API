require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

const expenseRoutes = require('./routes/rot');
const errorHandler = require('./middleware/errorHandle');

const app = express();

app.use(express.json());

app.use('/api/expenses', expenseRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Database connection error:', err);
    });

const start = async () => {

    try{
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);        
        });
    } catch(err) {
        console.log(`Failed to start server : `, err.message);
        process.exit(1);
    }
};

start();