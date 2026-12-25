const express = require('express');

const { body, query, validationResult } = require('express-validator');

const exp = require('../models/Exp');

const router = express.Router();

const expValResult = [
    body('amount').notEmpty().isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('category').notEmpty().withMessage('Category is required'),
    body('date')
    .notEmpty()
    .isISO8601()
    .withMessage('Date is required and must be a valid date')
];

function checkValidation(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
}

const listRules = [
    query(['from', 'to']).optional().isDate({ format: 'YYYY-MM-DD', strictMode: true })
        .withMessage('Use YYYY-MM-DD'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be 1 or more'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1 to 100')
];

router.get('/', listRules, checkValidation, async (req, res, next) => {
    try {
        const { category, from, to } = req.query;
        const filter = {};
        if (category) filter.category = category;
        if (from || to) {
            filter.date = {};
            if (from) filter.date.$gte = new Date(from);
            if (to) filter.date.$lte = new Date(`${to}T23:59:59.999Z`);
        }

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const [expenses, total] = await Promise.all([
            exp.find(filter).skip((page - 1) * limit).limit(limit),
            exp.countDocuments(filter)
        ]);

        res.json({ success: true, count: total, page, limit, expenses });
    } catch (err) {
        next(err);
    }
});

router.get('/summary', async (req, res, next) => {
    try {
        const summary = await exp.aggregate([
            {
                $group: {
                    _id: null,
                    totalExpenses: { $sum: '$amount' },
                    expenseCount: { $sum: 1 },
                    averageExpense: { $avg: '$amount' }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: summary[0] || {
                totalExpenses: 0,
                expenseCount: 0,
                averageExpense: 0
            }
        });
    } catch (err) {
        next(err);
    }
});

router.get('/monthly', async (req, res, next) => {
    try {
        const data = await exp.aggregate([
            { $group: {
                _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
                total: { $sum: '$amount' },
                count: { $sum: 1 }
            } },
            { $sort: { _id: 1 } }
        ]);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
});

router.get('/categories', async (req, res, next) => {
    try {
        const data = await exp.aggregate([
            { $group: {
                _id: '$category',
                total: { $sum: '$amount' },
                count: { $sum: 1 }
            } },
            { $sort: { total: -1 } }
        ]);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
});

router.get('/:id', async (req, res, next) => {
    try{
        const expense = await exp.findById(req.params.id);

        if(!expense) {
            return res.status(404).json({success: false, message:'Expense Not found'});
        }

        res.status(200).json({ success: true, data: expense});
    } catch(exp){
        next(exp);
    }
});

router.post('/', expValResult, checkValidation, async (req, res, next) => {
    try{
        const { amount, category, date} = req.body;
        const expense = await exp.create({ amount, category, date});

        res.status(201).json({ success: true, data: expense});
    } catch(exp){
        next(exp);
    }
});

router.put('/:id', expValResult, checkValidation, async (req, res, next) => {
    try{
        const expense = await exp.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if(!expense) {
            return res.status(404).json({ success: false, message: 'Expense not found'});
        }

        res.status(200).json({ success: true, data: expense});
    } catch(exp){
        next(exp);
    }
});

router.delete('/:id', async (req, res, next ) => {
    try{
        const expense = await exp.findByIdAndDelete(req.params.id);
        
        if(!expense) {
            return res.status(404).json({ success: false, message: 'Expense not Found'});
        }

        res.status(200).json({success: true, data: {} });
    } catch(exp){
        next(exp);
    }
});

module.exports = router;