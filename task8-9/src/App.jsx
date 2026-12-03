
import { useState, useEffect, useMemo, useCallback } from 'react';

import TodoForm from './TodoForm';
import Filters from './Filters';
import Stats from './Stats';
import TodoList from './TodoList';

function App() {
    // Загружаем задачи из localStorage
    const [todos, setTodos] = useState(() => {
        try {
            const savedTodos = localStorage.getItem('todos');
            return savedTodos ? JSON.parse(savedTodos) : [];
        } catch {
            return [];
        }
    });

    const [filter, setFilter] = useState('all');
    const [sort, setSort] = useState('newest');

    // Сохраняем задачи при каждом изменении
    useEffect(() => {
        localStorage.setItem('todos', JSON.stringify(todos));
    }, [todos]);

    // Добавление задачи
    const addTodo = useCallback((text, completed) => {
        const newTodo = {
            id: Date.now(),
            text,
            completed,
            createdAt: Date.now()
        };

        setTodos(prevTodos => [...prevTodos, newTodo]);
    }, []);

    // Изменение статуса задачи
    const toggleTodo = useCallback((id) => {
        setTodos(prevTodos =>
            prevTodos.map(todo =>
                todo.id === id
                    ? { ...todo, completed: !todo.completed }
                    : todo
            )
        );
    }, []);

    // Удаление задачи
    const deleteTodo = useCallback((id) => {
        setTodos(prevTodos =>
            prevTodos.filter(todo => todo.id !== id)
        );
    }, []);

    // Фильтрация и сортировка
    const visibleTodos = useMemo(() => {
        let result = todos.filter(todo => {
            if (filter === 'active') return !todo.completed;
            if (filter === 'completed') return todo.completed;
            return true;
        });

        result = [...result];

        if (sort === 'alphabet') {
            result.sort((a, b) =>
                a.text.localeCompare(b.text, 'ru')
            );
        }

        if (sort === 'newest') {
            result.sort((a, b) => b.createdAt - a.createdAt);
        }

        if (sort === 'oldest') {
            result.sort((a, b) => a.createdAt - b.createdAt);
        }

        return result;
    }, [todos, filter, sort]);

    return (
        <div className="container">
            <h1>To-Do List 🌸</h1>

            <TodoForm onAddTodo={addTodo} />

            <Filters
                filter={filter}
                onFilterChange={setFilter}
                sort={sort}
                onSortChange={setSort}
            />

            <Stats todos={todos} />

            <TodoList
                todos={visibleTodos}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
            />
        </div>
    );
}

export default App;
