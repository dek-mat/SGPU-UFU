const express = require('express');
const path = require('node:path');
const app = express();
const port = 3000;

app.get('/', (req, res) => {
    // path.join garante que o caminho funcione no Windows, Mac ou Linux
    const filePath = path.join(__dirname, 'index.html');
    res.sendFile(filePath);
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});