
const express = require('express');
const router = express.Router();
const db = require('../db');

// Проверка даты в формате YYYY-MM-DD
function isValidDate(date) {
    if (typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
}

// GET /transactions — получить операции с фильтрами
router.get('/', (req, res) => {
    try {
        const { category_id, type, from, to } = req.query;

        let sql = `
            SELECT
                t.id,
                t.amount,
                t.category_id,
                t.date,
                t.comment,
                c.name AS category_name,
                c.type
            FROM transactions t
            JOIN categories c ON t.category_id = c.id
            WHERE 1 = 1
        `;

        const params = [];

        if (category_id !== undefined && category_id !== '') {
            const id = Number(category_id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    error: 'Некорректный ID категории'
                });
            }

            sql += ' AND t.category_id = ?';
            params.push(id);
        }

        if (type !== undefined && type !== '') {
            if (!['income', 'expense'].includes(type)) {
                return res.status(400).json({
                    error: 'Некорректный тип операции'
                });
            }

            sql += ' AND c.type = ?';
            params.push(type);
        }

        if (from !== undefined && from !== '') {
            if (!isValidDate(from)) {
                return res.status(400).json({
                    error: 'Некорректная начальная дата'
                });
            }

            sql += ' AND t.date >= ?';
            params.push(from);
        }

        if (to !== undefined && to !== '') {
            if (!isValidDate(to)) {
                return res.status(400).json({
                    error: 'Некорректная конечная дата'
                });
            }

            sql += ' AND t.date <= ?';
            params.push(to);
        }

        sql += ' ORDER BY t.date DESC, t.id DESC';

        const transactions = db.prepare(sql).all(...params);

        res.json(transactions);
    } catch (error) {
        res.status(500).json({
            error: 'Не удалось получить операции'
        });
    }
});

// POST /transactions — создать операцию
router.post('/', (req, res) => {
    try {
        const { amount, category_id, date, comment } = req.body;

        if (typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount <= 0) {
            return res.status(400).json({
                error: 'Сумма должна быть числом больше нуля'
            });
        }

        if (!Number.isInteger(category_id) || category_id <= 0) {
            return res.status(400).json({
                error: 'Некорректная категория'
            });
        }

        const category = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(category_id);

        if (!category) {
            return res.status(400).json({
                error: 'Указанная категория не существует'
            });
        }

        if (!isValidDate(date)) {
            return res.status(400).json({
                error: 'Укажите корректную дату в формате YYYY-MM-DD'
            });
        }

        const result = db.prepare(`
            INSERT INTO transactions
                (amount, category_id, date, comment)
            VALUES (?, ?, ?, ?)
        `).run(amount, category_id, date, comment || '');

        res.status(201).json({
            id: Number(result.lastInsertRowid),
            amount,
            category_id,
            date,
            comment: comment || ''
        });
    } catch (error) {
        res.status(500).json({
            error: 'Не удалось создать операцию'
        });
    }
});

// PUT /transactions/:id — изменить операцию
router.put('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Некорректный ID операции'
            });
        }

        const existing = db.prepare(
            'SELECT id FROM transactions WHERE id = ?'
        ).get(id);

        if (!existing) {
            return res.status(404).json({
                error: 'Операция не найдена'
            });
        }

        const { amount, category_id, date, comment } = req.body;

        if (typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount <= 0) {
            return res.status(400).json({
                error: 'Сумма должна быть числом больше нуля'
            });
        }

        if (!Number.isInteger(category_id) || category_id <= 0) {
            return res.status(400).json({
                error: 'Некорректная категория'
            });
        }

        const category = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(category_id);

        if (!category) {
            return res.status(400).json({
                error: 'Указанная категория не существует'
            });
        }

        if (!isValidDate(date)) {
            return res.status(400).json({
                error: 'Укажите корректную дату'
            });
        }

        db.prepare(`
            UPDATE transactions
            SET amount = ?, category_id = ?, date = ?, comment = ?
            WHERE id = ?
        `).run(amount, category_id, date, comment || '', id);

        res.json({
            message: 'Операция успешно обновлена'
        });
    } catch (error) {
        res.status(500).json({
            error: 'Не удалось обновить операцию'
        });
    }
});

// DELETE /transactions/:id — удалить операцию
router.delete('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Некорректный ID операции'
            });
        }

        const result = db.prepare(
            'DELETE FROM transactions WHERE id = ?'
        ).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                error: 'Операция не найдена'
            });
        }

        res.json({
            message: 'Операция успешно удалена'
        });
    } catch (error) {
        res.status(500).json({
            error: 'Не удалось удалить операцию'
        });
    }
});

module.exports = router;
