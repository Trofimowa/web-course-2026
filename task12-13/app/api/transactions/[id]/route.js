
const db = require('@/lib/db');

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

// GET — получить одну операцию
export async function GET(request, { params }) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);

        if (!Number.isInteger(id) || id <= 0) {
            return Response.json(
                { error: 'Некорректный ID операции' },
                { status: 400 }
            );
        }

        const transaction = db.prepare(`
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
            WHERE t.id = ?
        `).get(id);

        if (!transaction) {
            return Response.json(
                { error: 'Операция не найдена' },
                { status: 404 }
            );
        }

        return Response.json(transaction);
    } catch (error) {
        return Response.json(
            { error: 'Не удалось получить операцию' },
            { status: 500 }
        );
    }
}

// PUT — изменить операцию
export async function PUT(request, { params }) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);

        if (!Number.isInteger(id) || id <= 0) {
            return Response.json(
                { error: 'Некорректный ID операции' },
                { status: 400 }
            );
        }

        const existing = db.prepare(
            'SELECT id FROM transactions WHERE id = ?'
        ).get(id);

        if (!existing) {
            return Response.json(
                { error: 'Операция не найдена' },
                { status: 404 }
            );
        }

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
                { error: 'Укажите корректную дату' },
                { status: 400 }
            );
        }

        db.prepare(`
            UPDATE transactions
            SET amount = ?, category_id = ?, date = ?, comment = ?
            WHERE id = ?
        `).run(amount, category_id, date, comment || '', id);

        return Response.json({
            message: 'Операция успешно обновлена'
        });
    } catch (error) {
        return Response.json(
            { error: 'Не удалось обновить операцию' },
            { status: 500 }
        );
    }
}

// DELETE — удалить операцию
export async function DELETE(request, { params }) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);

        if (!Number.isInteger(id) || id <= 0) {
            return Response.json(
                { error: 'Некорректный ID операции' },
                { status: 400 }
            );
        }

        const result = db.prepare(
            'DELETE FROM transactions WHERE id = ?'
        ).run(id);

        if (result.changes === 0) {
            return Response.json(
                { error: 'Операция не найдена' },
                { status: 404 }
            );
        }

        return Response.json({
            message: 'Операция успешно удалена'
        });
    } catch (error) {
        return Response.json(
            { error: 'Не удалось удалить операцию' },
            { status: 500 }
        );
    }
}
