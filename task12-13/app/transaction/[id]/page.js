"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function TransactionDetails() {
    const { id } = useParams();
    const router = useRouter();

    const [transaction, setTransaction] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");

    const [amount, setAmount] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [date, setDate] = useState("");
    const [comment, setComment] = useState("");

    useEffect(() => {
        async function loadData() {
            try {
                const [transactionResponse, categoriesResponse] =
                    await Promise.all([
                        fetch(`/api/transactions/${id}`),
                        fetch("/api/categories"),
                    ]);

                const data = await transactionResponse.json();
                const categoryData = await categoriesResponse.json();

                if (!transactionResponse.ok) {
                    throw new Error(data.error || "Операция не найдена");
                }

                setTransaction(data);
                setCategories(categoryData);

                setAmount(data.amount);
                setCategoryId(String(data.category_id));
                setDate(data.date);
                setComment(data.comment || "");
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [id]);

    async function handleSave(event) {
        event.preventDefault();
        setError("");

        try {
            const response = await fetch(`/api/transactions/${id}`, {
                method: "PUT",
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
                throw new Error(data.error || "Не удалось изменить операцию");
            }

            const updatedResponse = await fetch(`/api/transactions/${id}`);
            const updatedData = await updatedResponse.json();

            setTransaction(updatedData);
            setAmount(updatedData.amount);
            setCategoryId(String(updatedData.category_id));
            setDate(updatedData.date);
            setComment(updatedData.comment || "");
            setEditing(false);
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleDelete() {
        const confirmed = window.confirm(
            "Вы действительно хотите удалить эту операцию?"
        );

        if (!confirmed) return;

        const response = await fetch(`/api/transactions/${id}`, {
            method: "DELETE",
        });

        if (response.ok) {
            router.push("/");
            router.refresh();
        } else {
            setError("Не удалось удалить операцию");
        }
    }

    if (loading) {
        return <main className="container">Загрузка...</main>;
    }

    if (!transaction) {
        return (
            <main className="container">
                <h1>Ошибка</h1>
                <p>{error || "Операция не найдена"}</p>
                <Link href="/">← На главную</Link>
            </main>
        );
    }

    return (
        <main className="container">
            <h1>Операция №{transaction.id}</h1>

            {editing ? (
                <>
                    <h2>Редактирование</h2>

                    <form
                        className="transaction-form"
                        onSubmit={handleSave}
                    >
                        <label>
                            Сумма
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={amount}
                                onChange={(event) =>
                                    setAmount(event.target.value)
                                }
                                required
                            />
                        </label>

                        <label>
                            Категория
                            <select
                                value={categoryId}
                                onChange={(event) =>
                                    setCategoryId(event.target.value)
                                }
                                required
                            >
                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Дата
                            <input
                                type="date"
                                value={date}
                                onChange={(event) =>
                                    setDate(event.target.value)
                                }
                                required
                            />
                        </label>

                        <label>
                            Комментарий
                            <textarea
                                value={comment}
                                onChange={(event) =>
                                    setComment(event.target.value)
                                }
                                rows="3"
                            />
                        </label>

                        {error && <p className="error">{error}</p>}

                        <button type="submit" className="add-button">
                            Сохранить изменения
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setEditing(false);
                                setError("");
                                setAmount(transaction.amount);
                                setCategoryId(String(transaction.category_id));
                                setDate(transaction.date);
                                setComment(transaction.comment || "");
                            }}
                        >
                            Отмена
                        </button>
                    </form>
                </>
            ) : (
                <>
                    <div className="summary">
                        <div className="summary-card">
                            <h3>Сумма</h3>
                            <p>{transaction.amount.toFixed(2)} ₽</p>
                        </div>

                        <div className="summary-card">
                            <h3>Категория</h3>
                            <p>{transaction.category_name}</p>
                        </div>

                        <div className="summary-card">
                            <h3>Тип</h3>
                            <p>
                                {transaction.type === "income"
                                    ? "Доход"
                                    : "Расход"}
                            </p>
                        </div>
                    </div>

                    <h2>Дополнительная информация</h2>

                    <p><strong>Дата:</strong> {transaction.date}</p>
                    <p>
                        <strong>Комментарий:</strong>{" "}
                        {transaction.comment || "Нет комментария"}
                    </p>

                    {error && <p className="error">{error}</p>}

                    <div className="actions">
                        <button
                            className="add-button"
                            onClick={() => setEditing(true)}
                        >
                            Редактировать
                        </button>
                    </div>

                    <div className="actions">
                        <button
                            onClick={handleDelete}
                            style={{
                                background: "#d95f91",
                                color: "white",
                                border: "none",
                                padding: "12px 20px",
                                borderRadius: "12px",
                                cursor: "pointer",
                            }}
                        >
                            Удалить операцию
                        </button>
                    </div>
                </>
            )}

            <div className="actions">
                <Link href="/">← Вернуться к операциям</Link>
            </div>
        </main>
    );
}