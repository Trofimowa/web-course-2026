
const categorySelect = document.getElementById('category');
const filterCategorySelect = document.getElementById('filter-category');

// Отобразить категории в списке добавления операции
export function renderTransactionCategories(categories, type) {
    categorySelect.innerHTML = '<option value="">Выберите категорию</option>';

    const filteredCategories = categories.filter(
        category => category.type === type
    );

    filteredCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        categorySelect.appendChild(option);
    });
}

// Отобразить все категории в фильтре
export function renderCategories(categories) {
    filterCategorySelect.innerHTML =
        '<option value="">Все категории</option>';

    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        filterCategorySelect.appendChild(option);
    });
}

// Отобразить список операций
export function renderTransactions(transactions) {
    const container = document.getElementById('transactions-list');
    container.innerHTML = '';

    if (transactions.length === 0) {
        container.textContent = 'Операций пока нет';
        return;
    }

    transactions.forEach(transaction => {
        const card = document.createElement('div');
        card.className = 'transaction-card';

        const info = document.createElement('div');

        const title = document.createElement('h3');
        title.textContent = transaction.category_name;

        const details = document.createElement('p');
        details.textContent =
            `${transaction.date} · ${transaction.comment || 'Без комментария'}`;

        const amount = document.createElement('p');
        amount.className = transaction.type === 'income'
            ? 'income'
            : 'expense';

        const sign = transaction.type === 'income' ? '+' : '-';
        amount.textContent = `${sign}${transaction.amount} ₽`;

        info.append(title, details, amount);

        const actions = document.createElement('div');
        actions.className = 'transaction-actions';

        const editButton = document.createElement('button');
        editButton.textContent = 'Изменить';
        editButton.dataset.action = 'edit';
        editButton.dataset.id = transaction.id;

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Удалить';
        deleteButton.dataset.action = 'delete';
        deleteButton.dataset.id = transaction.id;

        actions.append(editButton, deleteButton);
        card.append(info, actions);

        container.appendChild(card);
    });
}

// Рассчитать доходы, расходы и баланс
export function renderSummary(transactions) {
    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {
        const amount = Number(transaction.amount);

        if (transaction.type === 'income') {
            income += amount;
        } else {
            expense += amount;
        }
    });

    document.getElementById('income').textContent =
        `${income.toFixed(2)} ₽`;

    document.getElementById('expense').textContent =
        `${expense.toFixed(2)} ₽`;

    document.getElementById('balance').textContent =
        `${(income - expense).toFixed(2)} ₽`;
}
