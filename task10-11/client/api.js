
const API_URL = 'http://localhost:3001';

// Универсальная функция для запросов к серверу
async function request(url, options = {}) {
    const response = await fetch(`${API_URL}${url}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Ошибка сервера');
    }

    return data;
}

// Получить категории
export function getCategories() {
    return request('/categories');
}

// Добавить категорию
export function addCategory(category) {
    return request('/categories', {
        method: 'POST',
        body: JSON.stringify(category)
    });
}

// Получить операции с фильтрами
export function getTransactions(filters = {}) {
    const params = new URLSearchParams();

    if (filters.category_id) {
        params.append('category_id', filters.category_id);
    }

    if (filters.type) {
        params.append('type', filters.type);
    }

    if (filters.from) {
        params.append('from', filters.from);
    }

    if (filters.to) {
        params.append('to', filters.to);
    }

    const query = params.toString();

    return request(`/transactions${query ? `?${query}` : ''}`);
}

// Добавить операцию
export function addTransaction(transaction) {
    return request('/transactions', {
        method: 'POST',
        body: JSON.stringify(transaction)
    });
}

// Изменить операцию
export function updateTransaction(id, transaction) {
    return request(`/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(transaction)
    });
}

// Удалить операцию
export function deleteTransaction(id) {
    return request(`/transactions/${id}`, {
        method: 'DELETE'
    });
}
