
import {
    getCategories,
    addCategory,
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction
} from './api.js';

import {
    renderCategories,
    renderTransactionCategories,
    renderTransactions,
    renderSummary
} from './ui.js';

// Элементы страницы
const transactionForm = document.getElementById('transaction-form');
const categoryForm = document.getElementById('category-form');

const amountInput = document.getElementById('amount');
const typeSelect = document.getElementById('transaction-type');
const categorySelect = document.getElementById('category');
const dateInput = document.getElementById('date');
const commentInput = document.getElementById('comment');

const categoryNameInput = document.getElementById('category-name');
const categoryTypeSelect = document.getElementById('category-type');

const filterCategory = document.getElementById('filter-category');
const filterType = document.getElementById('filter-type');
const filterFrom = document.getElementById('filter-from');
const filterTo = document.getElementById('filter-to');

const resetFiltersButton = document.getElementById('reset-filters');
const transactionsList = document.getElementById('transactions-list');
const errorMessage = document.getElementById('error-message');

// Данные приложения
let categories = [];
let currentTransactions = [];
let editingId = null;

// Установить сегодняшнюю дату
dateInput.value = new Date().toISOString().slice(0, 10);

// Показать ошибку
function showError(message) {
    errorMessage.textContent = message;
}

// Очистить ошибку
function clearError() {
    errorMessage.textContent = '';
}

// Сохранить фильтры в localStorage
function saveFilters() {
    const filters = {
        category: filterCategory.value,
        type: filterType.value,
        from: filterFrom.value,
        to: filterTo.value
    };

    localStorage.setItem('zenMoneyFilters', JSON.stringify(filters));
}

// Восстановить фильтры
function restoreFilters() {
    try {
        const saved = JSON.parse(
            localStorage.getItem('zenMoneyFilters')
        );

        if (!saved) return;

        filterCategory.value = saved.category || '';
        filterType.value = saved.type || '';
        filterFrom.value = saved.from || '';
        filterTo.value = saved.to || '';
    } catch {
        localStorage.removeItem('zenMoneyFilters');
    }
}

// Получить значения фильтров
function getFilters() {
    return {
        category_id: filterCategory.value,
        type: filterType.value,
        from: filterFrom.value,
        to: filterTo.value
    };
}

// Загрузить категории и операции
async function loadData() {
    try {
        clearError();

        categories = await getCategories();

        renderCategories(categories);
        renderTransactionCategories(categories, typeSelect.value);

        restoreFilters();

        const transactions = await getTransactions(getFilters());

        currentTransactions = transactions;

        renderTransactions(transactions);
        renderSummary(transactions);

    } catch (error) {
        showError(error.message);
    }
}

// Обновить список операций
async function updateTransactionsList() {
    try {
        clearError();

        const transactions = await getTransactions(getFilters());

        currentTransactions = transactions;

        renderTransactions(transactions);
        renderSummary(transactions);

        saveFilters();

    } catch (error) {
        showError(error.message);
    }
}

// При изменении типа операции показать подходящие категории
typeSelect.addEventListener('change', () => {
    renderTransactionCategories(categories, typeSelect.value);
});

// Добавление или редактирование операции
transactionForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
        clearError();

        const amount = Number(amountInput.value);
        const categoryId = Number(categorySelect.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error('Введите сумму больше нуля');
        }

        if (!categoryId) {
            throw new Error('Выберите категорию');
        }

        const transaction = {
            amount,
            category_id: categoryId,
            date: dateInput.value,
            comment: commentInput.value.trim()
        };

        if (!transaction.date) {
            throw new Error('Выберите дату');
        }

        if (editingId !== null) {
            await updateTransaction(editingId, transaction);
        } else {
            await addTransaction(transaction);
        }

        editingId = null;
        transactionForm.reset();

        dateInput.value = new Date().toISOString().slice(0, 10);
        typeSelect.value = 'expense';

        renderTransactionCategories(categories, typeSelect.value);

        transactionForm.querySelector('button[type="submit"]').textContent =
            'Добавить операцию';

        await updateTransactionsList();

    } catch (error) {
        showError(error.message);
    }
});

// Добавление новой категории
categoryForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
        clearError();

        const category = {
            name: categoryNameInput.value.trim(),
            type: categoryTypeSelect.value
        };

        if (!category.name) {
            throw new Error('Введите название категории');
        }

        await addCategory(category);

        categoryForm.reset();
        categoryTypeSelect.value = 'expense';

        categories = await getCategories();

        renderCategories(categories);
        renderTransactionCategories(categories, typeSelect.value);

    } catch (error) {
        showError(error.message);
    }
});

// Обработка кнопок изменения и удаления
transactionsList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    try {
        clearError();

        if (action === 'delete') {
            if (!confirm('Удалить эту операцию?')) return;

            await deleteTransaction(id);

            if (editingId === id) {
                editingId = null;
                transactionForm.reset();
                transactionForm.querySelector('button[type="submit"]').textContent =
                    'Добавить операцию';
            }

            await updateTransactionsList();
        }

        if (action === 'edit') {
            const transaction = currentTransactions.find(
                item => item.id === id
            );

            if (!transaction) return;

            editingId = id;

            amountInput.value = transaction.amount;
            typeSelect.value = transaction.type;

            renderTransactionCategories(categories, typeSelect.value);

            categorySelect.value = transaction.category_id;
            dateInput.value = transaction.date;
            commentInput.value = transaction.comment || '';

            transactionForm.querySelector('button[type="submit"]').textContent =
                'Сохранить изменения';

            transactionForm.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }

    } catch (error) {
        showError(error.message);
    }
});

// Применение фильтров
filterCategory.addEventListener('change', updateTransactionsList);
filterType.addEventListener('change', updateTransactionsList);
filterFrom.addEventListener('change', updateTransactionsList);
filterTo.addEventListener('change', updateTransactionsList);

// Сброс фильтров
resetFiltersButton.addEventListener('click', async () => {
    filterCategory.value = '';
    filterType.value = '';
    filterFrom.value = '';
    filterTo.value = '';

    saveFilters();

    await updateTransactionsList();
});

// Запуск приложения
loadData();
