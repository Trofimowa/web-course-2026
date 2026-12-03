
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /categories — получить все категории
router.get('/', (req, res) => {
    try {
        const categories = db.prepare(`
            SELECT * FROM categories
            ORDER BY id
        `).all();

        res.json(categories);
    } catch (error) {
        res.status(500).json({
            error: 'Не удалось получить категории'
        });
    }
});

// POST /categories — создать категорию
router.post('/', (req, res) => {
    try {
        const { name, type } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                error: 'Введите название категории'
            });
        }

        if (!['income', 'expense'].includes(type)) {
            return res.status(400).json({
                error: 'Тип категории должен быть income или expense'
            });
        }

        const cleanName = name.trim();

        const result = db.prepare(`
            INSERT INTO categories (name, type)
            VALUES (?, ?)
        `).run(cleanName, type);

        res.status(201).json({
            id: Number(result.lastInsertRowid),
            name: cleanName,
            type
        });
    } catch (error) {
        res.status(500).json({
            error: 'Не удалось создать категорию'
        });
    }
});

module.exports = router;
