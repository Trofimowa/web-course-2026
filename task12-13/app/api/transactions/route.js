
const db = require('@/lib/db');

// Проверка даты YYYY-MM-DD
function isValidDate(date) {
    if (
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
}

// GET — получить операции с фильтрами
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const category_id = searchParams.get('category_id');
        const type = searchParams.get('type');
        const from = searchParams.get('from');
        const to = searchParams.get('to');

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

        if (category_id) {
            const id = Number(category_id);

            if (!Number.isInteger(id) || id <= 0) {
                return Response.json(
                    { error: 'Некорректный ID категории' },
                    { status: 400 }
                );
            }

            sql += ' AND t.category_id = ?';
            params.push(id);
        }

        if (type) {
            if (!['income', 'expense'].includes(type)) {
                return Response.json(
                    { error: 'Некорректный тип операции' },
                    { status: 400 }
                );
            }

            sql += ' AND c.type = ?';
            params.push(type);
        }

        if (from) {
            if (!isValidDate(from)) {
                return Response.json(
                    { error: 'Некорректная начальная дата' },
                    { status: 400 }
                );
            }

            sql += ' AND t.date >= ?';
            params.push(from);
        }

        if (to) {
            if (!isValidDate(to)) {
                return Response.json(
                    { error: 'Некорректная конечная дата' },
                    { status: 400 }
                );
            }

            sql += ' AND t.date <= ?';
            params.push(to);
        }

        sql += ' ORDER BY t.date DESC, t.id DESC';

        const transactions = db.prepare(sql).all(...params);

        return Response.json(transactions);
    } catch (error) {
        return Response.json(
            { error: 'Не удалось получить операции' },
            { status: 500 }
        );
    }
}

// POST — создать операцию
export async function POST(request) {
    try {
        const { amount, category_id, date, comment } =
            await request.json();

        if (
            typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return Response.json(
                { error: 'Сумма должна быть числом больше нуля' },
                { status: 400 }
            );
        }

        if (!Number.isInteger(category_id) || category_id <= 0) {
            return Response.json(
                { error: 'Некорректная категория' },
                { status: 400 }
            );
        }

        const category = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(category_id);

        if (!category) {
            return Response.json(
                { error: 'Указанная категория не существует' },
                { status: 400 }
            );
        }

        if (!isValidDate(date)) {
            return Response.json(
                { error: 'Укажите корректную дату в формате YYYY-MM-DD' },
                { status: 400 }
            );
        }

        const result = db.prepare(`
            INSERT INTO transactions
                (amount, category_id, date, comment)
            VALUES (?, ?, ?, ?)
        `).run(amount, category_id, date, comment || '');

        return Response.json(
            {
                id: Number(result.lastInsertRowid),
                amount,
                category_id,
                date,
                comment: comment || ''
            },
            { status: 201 }
        );
    } catch (error) {
        return Response.json(
            { error: 'Не удалось создать операцию' },
            { status: 500 }
        );
    }
}
