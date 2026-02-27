const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const { createObjectCsvStringifier } = require('csv-writer');

// @route   GET /api/users
// @desc    Get all users with search, filter and pagination
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 4; // Default pagination limit 4 to match frontend
        const skip = (page - 1) * limit;

        const search = req.query.search || '';
        const status = req.query.status || '';
        const gender = req.query.gender || '';

        // Build query
        let query = {};

        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        if (status) query.status = status;
        if (gender) query.gender = gender;

        const users = await User.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalItems = await User.countDocuments(query);

        res.json({
            users,
            totalItems,
            totalPages: Math.ceil(totalItems / limit),
            currentPage: page
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/users/export
// @desc    Export users to CSV
router.get('/export', async (req, res) => {
    try {
        const users = await User.find({}).sort({ createdAt: -1 });

        const csvStringifier = createObjectCsvStringifier({
            header: [
                { id: 'firstName', title: 'First Name' },
                { id: 'lastName', title: 'Last Name' },
                { id: 'email', title: 'Email' },
                { id: 'mobile', title: 'Mobile' },
                { id: 'gender', title: 'Gender' },
                { id: 'status', title: 'Status' },
                { id: 'location', title: 'Location' }
            ]
        });

        const csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(users);

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=users.csv');
        res.status(200).send(csvContent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/users/:id
// @desc    Get single user (by ID or Slug)
router.get('/:id', async (req, res) => {
    try {
        const identifier = req.params.id;
        // Strict check: Only treat as _id if it's a 24-character hex string
        let isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);

        let query = isObjectId
            ? { _id: identifier }
            : { slug: identifier };

        const user = await User.findOne(query);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/users
// @desc    Create a user
router.post('/', async (req, res) => {
    try {
        const newUser = new User(req.body);
        const savedUser = await newUser.save();
        res.status(201).json(savedUser);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   PUT /api/users/:id
// @desc    Update a user (by ID or Slug)
router.put('/:id', async (req, res) => {
    try {
        const identifier = req.params.id;
        let isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);

        let query = isObjectId
            ? { _id: identifier }
            : { slug: identifier };

        const updatedUser = await User.findOneAndUpdate(
            query,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedUser) return res.status(404).json({ message: 'User not found' });
        res.json(updatedUser);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   DELETE /api/users/:id
// @desc    Delete a user (by ID or Slug)
router.delete('/:id', async (req, res) => {
    try {
        const identifier = req.params.id;
        let isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);

        let query = isObjectId
            ? { _id: identifier }
            : { slug: identifier };

        const user = await User.findOneAndDelete(query);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
