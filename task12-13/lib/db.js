const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'database.sqlite');

const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    )
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        category_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        comment TEXT,
        FOREIGN KEY (category_id) REFERENCES categories(id)
    )
`);

const categoriesCount = db
    .prepare('SELECT COUNT(*) AS count FROM categories')
    .get();

if (categoriesCount.count === 0) {
    const insertCategory = db.prepare(`
        INSERT INTO categories (name, type)
        VALUES (?, ?)
    `);

    insertCategory.run('Еда', 'expense');
    insertCategory.run('Зарплата', 'income');
    insertCategory.run('Развлечения', 'expense');
}

module.exports = db;