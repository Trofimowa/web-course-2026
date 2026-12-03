"use client";

export default function TodoItem({ todo, onDelete }) {
    return (
        <li>
            <span>{todo.text}</span>
            <button onClick={() => onDelete(todo.id)}>Удалить</button>
        </li>
    );
}