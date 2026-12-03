import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoForm from "./TodoForm";

describe("TodoForm", () => {
    it("отображает поле и кнопку", () => {
        render(<TodoForm onAdd={() => {}} />);
        expect(screen.getByLabelText("Новая задача")).toBeInTheDocument();
        expect(screen.getByText("Добавить")).toBeInTheDocument();
    });

    it("добавляет введённую задачу", async () => {
        const user = userEvent.setup();
        const onAdd = vi.fn();

        render(<TodoForm onAdd={onAdd} />);

        await user.type(screen.getByLabelText("Новая задача"), "Купить молоко");
        await user.click(screen.getByText("Добавить"));

        expect(onAdd).toHaveBeenCalledWith("Купить молоко");
    });
});