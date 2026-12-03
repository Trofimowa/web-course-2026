"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Home() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/transactions")
            .then((response) => response.json())
            .then((data) => setTransactions(data))
            .catch((error) => console.error(error))
            .finally(() => setLoading(false));
    }, []);

    const income = transactions
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expenses;

    return (
        <main className="container">
            <h1>Zen Money</h1>
            <p className="subtitle">Управляй своими финансами</p>

            <div className="summary">
                <div className="summary-card">
                    <h3>Доходы</h3>
                    <p>{income.toFixed(2)} ₽</p>
                </div>

                <div className="summary-card">
                    <h3>Расходы</h3>
                    <p>{expenses.toFixed(2)} ₽</p>
                </div>

                <div className="summary-card">
                    <h3>Баланс</h3>
                    <p>{balance.toFixed(2)} ₽</p>
                </div>
            </div>

            <div className="actions">
                <Link href="/add" className="add-button">
                    + Добавить операцию
                </Link>
            </div>

            <h2>История операций</h2>

            {loading ? (
                <p>Загрузка...</p>
            ) : transactions.length === 0 ? (
                <p>Операций пока нет</p>
            ) : (
                <div className="transactions">
                    {transactions.map((item) => (
                        <Link
                            href={`/transaction/${item.id}`}
                            className="transaction"
                            key={item.id}
                        >
                            <div>
                                <strong>{item.category_name}</strong>
                                <p>{item.date}</p>
                                {item.comment && (
                                    <small>{item.comment}</small>
                                )}
                            </div>

                            <strong>
                                {item.type === "income" ? "+" : "-"}
                                {item.amount.toFixed(2)} ₽
                            </strong>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
}