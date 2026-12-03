import { describe, it, expect } from "vitest";
import { filterTransactions } from "./transactionUtils";

const transactions = [
    { id: 1, type: "income", date: "2026-12-01", amount: 5000 },
    { id: 2, type: "expense", date: "2026-12-02", amount: 1000 },
    { id: 3, type: "expense", date: "2026-12-03", amount: 500 },
    { id: 4, type: "income", date: "2026-12-04", amount: 3000 },
];

describe("filterTransactions", () => {
    it("возвращает все операции без фильтров", () => {
        expect(filterTransactions(transactions)).toHaveLength(4);
    });

    it("оставляет только доходы", () => {
        const result = filterTransactions(transactions, {
            type: "income",
        });

        expect(result).toHaveLength(2);
        expect(result.every((item) => item.type === "income")).toBe(true);
    });

    it("оставляет только расходы", () => {
        const result = filterTransactions(transactions, {
            type: "expense",
        });

        expect(result).toHaveLength(2);
        expect(result.every((item) => item.type === "expense")).toBe(true);
    });

    it("фильтрует операции по диапазону дат", () => {
        const result = filterTransactions(transactions, {
            from: "2026-12-02",
            to: "2026-12-03",
        });

        expect(result.map((item) => item.id)).toEqual([2, 3]);
    });

    it("возвращает пустой массив для некорректных данных", () => {
        expect(filterTransactions(null)).toEqual([]);
    });
});