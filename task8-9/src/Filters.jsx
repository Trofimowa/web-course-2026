
function Filters({
    filter,
    onFilterChange,
    sort,
    onSortChange
}) {
    return (
        <div>
            <div>
                <button
                    type="button"
                    onClick={() => onFilterChange('all')}
                    disabled={filter === 'all'}
                >
                    Все
                </button>

                <button
                    type="button"
                    onClick={() => onFilterChange('active')}
                    disabled={filter === 'active'}
                >
                    Активные
                </button>

                <button
                    type="button"
                    onClick={() => onFilterChange('completed')}
                    disabled={filter === 'completed'}
                >
                    Выполненные
                </button>
            </div>

            <div>
                <label htmlFor="sort">Сортировка: </label>

                <select
                    id="sort"
                    value={sort}
                    onChange={(event) => onSortChange(event.target.value)}
                >
                    <option value="newest">Сначала новые</option>
                    <option value="oldest">Сначала старые</option>
                    <option value="alphabet">По алфавиту</option>
                </select>
            </div>
        </div>
    );
}

export default Filters;
