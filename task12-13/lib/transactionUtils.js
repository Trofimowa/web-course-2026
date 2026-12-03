export function filterTransactions(transactions, filters = {}) {
    if (!Array.isArray(transactions)) {
        return [];
    }

    return transactions.filter((item) => {
        if (filters.type && item.type !== filters.type) {
            return false;
        }

        if (filters.from && item.date < filters.from) {
            return false;
        }

        if (filters.to && item.date > filters.to) {
            return false;
        }

        return true;
    });
}