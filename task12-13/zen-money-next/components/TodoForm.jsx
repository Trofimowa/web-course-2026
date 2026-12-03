"use client";
import { useState } from "react";

export default function TodoForm({ onAdd }) {
    const [text, setText] = useState("");

    function handleSubmit(e) {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(text.trim());
        setText("");
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                aria-label="Новая задача"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            <button type="submit">Добавить</button>
        </form>
    );
}