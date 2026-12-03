import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "./TodoItem";

describe("TodoItem", () => {
    it("отображает задачу", () => {
        render(<TodoItem todo={{ id: 7, text: "Купить хлеб" }} onDelete={() => {}} />);
        expect(screen.getByText("Купить хлеб")).toBeInTheDocument();
    });

    it("вызывает удаление задачи", async () => {
        const user = userEvent.setup();
        const onDelete = vi.fn();

        render(<TodoItem todo={{ id: 7, text: "Купить хлеб" }} onDelete={onDelete} />);

        await user.click(screen.getByText("Удалить"));
        expect(onDelete).toHaveBeenCalledWith(7);
    });
});