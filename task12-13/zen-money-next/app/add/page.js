
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AddTransaction() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [amount, setAmount] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [date, setDate] = useState(
        new Date().toISOString().slice(0, 10)
    );
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetch("/api/categories")
            .then((response) => response.json())
            .then((data) => setCategories(data))
            .catch(() => setError("Не удалось загрузить категории"));
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const selectedCategory = categories.find(
            (category) => category.id === Number(categoryId)
        );

        if (!selectedCategory) {
            setError("Выберите категорию");
            return;
        }

        const response = await fetch("/api/transactions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                amount: Number(amount),
                category_id: Number(categoryId),
                date,
                comment,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            setError(data.error || "Не удалось добавить операцию");
            return;
        }

        router.push("/");
        router.refresh();
    }

    return (
        <main className="container">
            <h1>Новая операция</h1>
            <p className="subtitle">Добавь доход или расход</p>

            <form onSubmit={handleSubmit} className="transaction-form">
                <label>
                    Сумма
                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        placeholder="Например, 1500"
                        required
                    />
                </label>

                <label>
                    Категория
                    <select
                        value={categoryId}
                        onChange={(event) => setCategoryId(event.target.value)}
                        required
                    >
                        <option value="">Выберите категорию</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name} (
                                {category.type === "income" ? "доход" : "расход"})
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Дата
                    <input
                        type="date"
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        required
                    />
                </label>

                <label>
                    Комментарий
                    <textarea
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        placeholder="Необязательно"
                        rows="3"
                    />
                </label>

                {error && <p className="error">{error}</p>}

                <button type="submit" className="add-button">
                    Сохранить операцию
                </button>
            </form>

            <div className="actions">
                <Link href="/">← Вернуться на главную</Link>
            </div>
        </main>
    );
}
