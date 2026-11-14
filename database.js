const sqlite3 = require('sqlite3').verbose();


const db = new sqlite3.Database('./sgpu_ufu.db', (err) => {
if (err) console.error('Erro ao conectar ao SQLite:', err.message);
else console.log('Conectado ao banco de dados SQLite.');
});

db.serialize(() => {

    db.run(`PRAGMA foreign_keys = ON`);

// Tabela do patrimônio
    db.run(`CREATE TABLE IF NOT EXISTS patrimonio (
        nPatrimonial INTEGER PRIMARY KEY,
        cBarra TEXT UNIQUE,
        descricao TEXT NOT NULL,
        empresa TEXT NOT NULL,
        statusP BOOLEAN NOT NULL,
        dataAquisicao TEXT,
        centroCusto TEXT NOT NULL,
        lotacao TEXT NOT NULL,
        diretorChefe TEXT NOT NULL,
        telefone TEXT NOT NULL,
        responsavel TEXT NOT NULL,
        coResponsavel TEXT,
        usuarioPatrimonio TEXT,
        localizacao TEXT
    )`);

    // Tabela TBP (Transferência e Baixa)
    db.run(`CREATE TABLE IF NOT EXISTS tbp (
        nTBP INTEGER PRIMARY KEY AUTOINCREMENT,
        tipo TEXT NOT NULL,
        solicitante TEXT NOT NULL,
        centroCusto TEXT NOT NULL,
        telefone TEXT NOT NULL,
        motivoTransferencia TEXT,
        novoCentroCusto TEXT NOT NULL,
        novoLocal TEXT NOT NULL,
        responsavel TEXT NOT NULL,
        coResponsavel TEXT,
        dataSolicitacao TEXT NOT NULL,
        dataConclusao TEXT,
        statusTBP TEXT
    )`);

    // Tabela associativa N:N entre TBP e Patrimônio
    db.run(`CREATE TABLE IF NOT EXISTS tbp_patrimonio (
        nTBP INTEGER NOT NULL,
        nPatrimonial INTEGER NOT NULL,
        PRIMARY KEY (nTBP, nPatrimonial),
        FOREIGN KEY (nTBP) REFERENCES tbp(nTBP) ON DELETE CASCADE,
        FOREIGN KEY (nPatrimonial) REFERENCES patrimonio(nPatrimonial) ON DELETE RESTRICT
    )`);

    // Tabela PSM (Manutenção)
    db.run(`CREATE TABLE IF NOT EXISTS psm (
        nPSM INTEGER PRIMARY KEY AUTOINCREMENT,
        solicitante TEXT,
        centroCusto TEXT,
        telefone TEXT,
        nPatrimonial INTEGER,
        cBarra TEXT,
        acessoriosInsumos TEXT,
        pedidoDefeito TEXT,
        dataAbertura TEXT,
        horarioColeta TEXT,
        localColeta TEXT,
        localEntrega TEXT,
        contato TEXT,
        telefoneContato TEXT,
        observacoes TEXT,
        resultados TEXT,
        statusPSM TEXT,
        valorTotal REAL,
        FOREIGN KEY (nPatrimonial) REFERENCES patrimonio(nPatrimonial)
    )`);

    // Registro inicial para você conseguir testar a busca imediatamente
    db.run(`INSERT OR IGNORE INTO patrimonio (
        nPatrimonial, cBarra, descricao, empresa, statusP, dataAquisicao,
        centroCusto, lotacao, diretorChefe, telefone, responsavel, localizacao
    ) VALUES (
        708542, '708542',
        'CONDICIONADOR DE AR TIPO SPLIT HI WALL 12.000 BTUS MARCA-ELGIN',
        'UFU', 1, '2023-05-10',
        'FAGEN', 'FACULDADE DE GESTÃO E NEGÓCIOS',
        'Prof. Diretor FAGEN', '(34) 3239-4132', 'Secretário FAGEN',
        'SEGEN - SEC.FACULD.GEST.NEGOCIOS-SECRETARIA'
    )`);

});

module.exports = db;