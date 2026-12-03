
function Stats({ todos }) {
    const activeCount = todos.filter(todo => !todo.completed).length;
    const completedCount = todos.filter(todo => todo.completed).length;

    return (
        <div>
            <p>Осталось выполнить: {activeCount}</p>
            <p>Выполнено: {completedCount}</p>
            <p>Всего задач: {todos.length}</p>
        </div>
    );
}

export default Stats;
