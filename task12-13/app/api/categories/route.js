const db = require('@/lib/db');

export async function GET() {
    try {
        const categories = db
            .prepare('SELECT * FROM categories ORDER BY id')
            .all();

        return Response.json(categories);
    } catch (error) {
        return Response.json(
            { error: 'Ошибка получения категорий' },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const { name, type } = await request.json();

        if (!name || !type) {
            return Response.json(
                { error: 'Заполните название и тип категории' },
                { status: 400 }
            );
        }

        if (!['income', 'expense'].includes(type)) {
            return Response.json(
                { error: 'Некорректный тип категории' },
                { status: 400 }
            );
        }

        const result = db
            .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
            .run(name, type);

        return Response.json(
            { id: result.lastInsertRowid, name, type },
            { status: 201 }
        );
    } catch (error) {
        return Response.json(
            { error: 'Ошибка добавления категории' },
            { status: 500 }
        );
    }
}