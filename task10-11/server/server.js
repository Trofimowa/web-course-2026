
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/categories', require('./routes/categories'));
app.use('/transactions', require('./routes/transactions'));

const PORT = 3001;

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});
