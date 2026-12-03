
import { useState } from 'react';

function TodoForm({ onAddTodo }) {
    const [text, setText] = useState('');
    const [completed, setCompleted] = useState(false);
    const [error, setError] = useState('');

    function handleSubmit(event) {
        event.preventDefault();

        const trimmedText = text.trim();

        if (!trimmedText) {
            setError('Введите текст задачи!');
            return;
        }

        onAddTodo(trimmedText, completed);

        setText('');
        setCompleted(false);
        setError('');
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Введите новую задачу..."
                value={text}
                onChange={(event) => setText(event.target.value)}
            />

            <select
                value={completed}
                onChange={(event) =>
                    setCompleted(event.target.value === 'true')
                }
            >
                <option value="false">Активная</option>
                <option value="true">Выполненная</option>
            </select>

            <button type="submit">Добавить</button>

            {error && <p>{error}</p>}
        </form>
    );
}

export default TodoForm;
