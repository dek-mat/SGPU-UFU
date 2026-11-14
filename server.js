const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Função auxiliar para buscar o patrimônio + históricos de manutenção e transferência
function responderComHistoricos(patrimonio, res) {
    const sqlManutencoes = 'SELECT * FROM psm WHERE nPatrimonial = ?';
    const sqlTransferencias = `
        SELECT t.* FROM tbp t
        JOIN tbp_patrimonio tp ON t.nTBP = tp.nTBP
        WHERE tp.nPatrimonial = ?
    `;

    db.all(sqlManutencoes, [patrimonio.nPatrimonial], (err, manutencoes) => {
        if (err) return res.status(500).json({ erro: err.message });

        db.all(sqlTransferencias, [patrimonio.nPatrimonial], (err, transferencias) => {
            if (err) return res.status(500).json({ erro: err.message });

            res.json({
                patrimonio,
                manutencoes,
                transferencias
            });
        });
    });
}

// Rota 1: Buscar por Número Patrimonial
app.get('/api/patrimonio/numero/:nPatrimonial', (req, res) => {
    const sql = 'SELECT * FROM patrimonio WHERE nPatrimonial = ?';

    if (isNaN(Number(req.params.nPatrimonial))) { // (use nPSM ou nTBP nas outras duas rotas)
        return res.status(400).json({ mensagem: 'O identificador informado deve ser numérico.' });
    }

    db.get(sql, [req.params.nPatrimonial], (err, row) => {
        if (err) return res.status(500).json({ erro: err.message });
        if (!row) return res.status(404).json({ mensagem: 'Patrimônio não encontrado.' });

        responderComHistoricos(row, res);
    });
});

// Rota 2: Buscar por Código de Barra
app.get('/api/patrimonio/barra/:cBarra', (req, res) => {
    const sql = 'SELECT * FROM patrimonio WHERE cBarra = ?';

    db.get(sql, [req.params.cBarra], (err, row) => {
        if (err) return res.status(500).json({ erro: err.message });
        if (!row) return res.status(404).json({ mensagem: 'Código de barras não encontrado.' });

        responderComHistoricos(row, res);
    });
});

// rota para formulario de manutenção
app.post('/api/manutencao', (req, res) => {
    const {
        solicitante,
        centroCusto,
        telefone,
        nPatrimonial,
        cBarra,
        acessoriosInsumos,
        pedidoDefeito,
        horarioColeta,
        localColeta,
        localEntrega,
        contato,
        telefoneContato,
        observacoes
    } = req.body;

    if (!solicitante || !centroCusto || !telefone || !pedidoDefeito || !localColeta || !localEntrega) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios da solicitação.' });
    }

    if (!nPatrimonial || isNaN(Number(nPatrimonial)) || Number(nPatrimonial) <= 0) {
        return res.status(400).json({ mensagem: 'Número patrimonial inválido.' });
    }

    const dataAbertura = new Date().toISOString().split('T')[0]; // Formato AAAA-MM-DD
    const statusPSM = 'Aberto';

    const sql = `
        INSERT INTO psm (
            solicitante, centroCusto, telefone, nPatrimonial, cBarra,
            acessoriosInsumos, pedidoDefeito, dataAbertura, horarioColeta,
            localColeta, localEntrega, contato, telefoneContato, observacoes, statusPSM
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        solicitante, centroCusto, telefone, nPatrimonial, cBarra,
        acessoriosInsumos, pedidoDefeito, dataAbertura, horarioColeta,
        localColeta, localEntrega, contato, telefoneContato, observacoes, statusPSM
    ];

    db.run(sql, params, function (err) {
        if (err) {
            if (err.message.includes('FOREIGN KEY')) {
                return res.status(400).json({ mensagem: 'Nº Patrimonial não encontrado no cadastro.' });
            }
            return res.status(500).json({ mensagem: err.message });
        }

        // this.lastID devolve o número nPSM gerado automaticamente pelo banco
        res.status(201).json({
            mensagem: `Solicitação P.S.M. #${this.lastID} salva com sucesso!`,
            nPSM: this.lastID
        });
    });
});

//rota para formulário de trasnferencia
app.post('/api/tbp', (req, res) => {
    const {
        tipo,
        solicitante, centroCusto, telefone, motivoTransferencia,
        novoCentroCusto, novoLocal, responsavel, coResponsavel,
        bens
    } = req.body;

        // Validação dos dados obrigatórios no servidor
    if (!tipo || !solicitante || !telefone || !novoLocal) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios.' });
    }

    if (!Array.isArray(bens) || bens.length === 0) {
        return res.status(400).json({ mensagem: 'Selecione pelo menos um bem patrimonial.' });
    }

    const dataSolicitacao = new Date().toISOString().split('T')[0];
    const statusTBP = 'Pendente';

    db.serialize(() => {
        db.run('BEGIN TRANSACTION;');

        const sqlTBP = `
            INSERT INTO tbp (
                tipo, solicitante, centroCusto, telefone, motivoTransferencia,
                novoCentroCusto, novoLocal, responsavel, coResponsavel,
                dataSolicitacao, statusTBP
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        db.run(sqlTBP, [
            tipo, solicitante, centroCusto, telefone, motivoTransferencia,
            novoCentroCusto, novoLocal, responsavel, coResponsavel,
            dataSolicitacao, statusTBP
        ], function (err) {
            if (err) {
                db.run('ROLLBACK;');
                return res.status(500).json({ mensagem: 'Erro ao criar TBP: ' + err.message });
            }

            const nTBP = this.lastID;
            
            const sqlAssociativa = `INSERT INTO tbp_patrimonio (nTBP, nPatrimonial) VALUES (?, ?)`;
            const stmt = db.prepare(sqlAssociativa);
            let erroNosBens = false;
            
            bens.forEach(nPat => {
                stmt.run([nTBP, nPat], (errLoop) => {
                    if (errLoop) erroNosBens = true;
                });
            });

            stmt.finalize((errFinalize) => {
                if (erroNosBens || errFinalize) {
                    db.run('ROLLBACK;');
                    return res.status(500).json({ mensagem: 'Erro ao vincular bens.' });
                }
                db.run('COMMIT;');
                res.status(201).json({
                    mensagem: `T.B.P. #${nTBP} salvo com sucesso!`,
                    nTBP: nTBP
                });
            });
        });
    });
});

// Rota 5: Listar todas as solicitações de Manutenção (P.S.M.)
app.get('/api/manutencao', (req, res) => {
    const sql = `
        SELECT p.*, pat.descricao AS equipamento
        FROM psm p
        LEFT JOIN patrimonio pat ON p.nPatrimonial = pat.nPatrimonial
        ORDER BY p.nPSM DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ mensagem: err.message });
        res.json(rows);
    });
});

// Rota 6: Buscar uma solicitação de Manutenção específica por Nº P.S.M.
app.get('/api/manutencao/:nPSM', (req, res) => {
    if (isNaN(Number(req.params.nPSM))) {
        return res.status(400).json({ mensagem: 'O identificador informado deve ser numérico.' });
    }

    const sql = `
        SELECT p.*, pat.descricao AS equipamento
        FROM psm p
        LEFT JOIN patrimonio pat ON p.nPatrimonial = pat.nPatrimonial
        WHERE p.nPSM = ?
    `;


    db.get(sql, [req.params.nPSM], (err, row) => {
        if (err) return res.status(500).json({ mensagem: err.message });
        if (!row) return res.status(404).json({ mensagem: 'P.S.M. não encontrado.' });
        res.json([row]); // Devolve em formato de array para reaproveitar a função da tabela
    });
});

// Rota 7: Listar todas as solicitações T.B.P. (Transferências e Baixas)
app.get('/api/tbp', (req, res) => {
    const sql = `
        SELECT t.*, GROUP_CONCAT(tp.nPatrimonial, ', ') AS itens
        FROM tbp t
        LEFT JOIN tbp_patrimonio tp ON t.nTBP = tp.nTBP
        GROUP BY t.nTBP
        ORDER BY t.nTBP DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ mensagem: err.message });
        res.json(rows);
    });
});

// Rota 8: Buscar uma solicitação T.B.P. específica por Nº T.B.P.
app.get('/api/tbp/:nTBP', (req, res) => {

    if (isNaN(Number(req.params.nTBP))) {
        return res.status(400).json({ mensagem: 'O identificador informado deve ser numérico.' });
    }
    
    const sql = `
        SELECT t.*, GROUP_CONCAT(tp.nPatrimonial, ', ') AS itens
        FROM tbp t
        LEFT JOIN tbp_patrimonio tp ON t.nTBP = tp.nTBP
        WHERE t.nTBP = ?
        GROUP BY t.nTBP
    `;


    db.get(sql, [req.params.nTBP], (err, row) => {
        if (err) return res.status(500).json({ mensagem: err.message });
        if (!row) return res.status(404).json({ mensagem: 'T.B.P. não encontrado.' });
        res.json([row]);
    });
});

// Tratamento para rotas de API não encontradas
app.use('/api', (req, res) => {
    res.status(404).json({ mensagem: 'Rota da API não encontrada.' });
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});