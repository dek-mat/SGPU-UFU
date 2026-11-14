
const formConsultabyCodBarra = document.getElementById('formConsultabyCodBarra');
const formConsultabyNpatrimonial = document.getElementById('formConsultabyNpatrimonial');


//form consulta
const codBarra = document.getElementById('codBarra');
const pesquisaCodBarra = document.getElementById('btCodBarra');

const nPatrimonial = document.getElementById('nPatrimonial');
const pesquisaNPatrimonial = document.getElementById('btNpatrimonial');


//botoes
const manutencao = document.getElementById('btManutencao');
const transferencia = document.getElementById('btTransferencia');
const baixa = document.getElementById('btBaixa');

manutencao.addEventListener('click', function () {
    window.location.href = 'manutencao.html';
});

transferencia.addEventListener('click', function () {
    window.location.href = 'transferencia.html';
});

baixa.addEventListener('click', function () {
    window.location.href = 'baixa.html';
});

// 1. Consulta por Código de Barra
formConsultabyCodBarra.addEventListener('submit', async function (event) {
    event.preventDefault();
    const codigo = codBarra.value.trim();
    await buscarPatrimonio(`/api/patrimonio/barra/${encodeURIComponent(codigo)}`);
});

// 2. Consulta por Número Patrimonial
formConsultabyNpatrimonial.addEventListener('submit', async function (event) {
    event.preventDefault();
    const numero = nPatrimonial.value.trim();
    await buscarPatrimonio(`/api/patrimonio/numero/${encodeURIComponent(numero)}`);
});

// Função que chama o backend e preenche a tela
async function buscarPatrimonio(url) {
    try {
        const resposta = await fetch(url);
        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || 'Patrimônio não encontrado.');
            return;
        }

        const p = dados.patrimonio;

        // Preenche a Descrição Detalhada
        document.getElementById('labnPatrimonial').textContent = p.nPatrimonial;
        document.getElementById('labcodBarra').textContent = p.cBarra || '-';
        document.getElementById('empresa').textContent = p.empresa;
        document.getElementById('status').textContent = p.statusP ? 'Ativo' : 'Baixado/Inativo';
        document.getElementById('descricao').textContent = p.descricao || '-';
        document.getElementById('dataAquisicao').textContent = p.dataAquisicao || '-';
        document.getElementById('centroCusto').textContent = p.centroCusto;
        document.getElementById('lotacao').textContent = p.lotacao;
        document.getElementById('diretorChefe').textContent = p.diretorChefe;
        document.getElementById('telefone').textContent = p.telefone;
        document.getElementById('responsavel').textContent = p.responsavel;
        document.getElementById('coResponsavel').textContent = p.coResponsavel || '-';
        document.getElementById('usuarioEquipamento').textContent = p.usuarioPatrimonio || '-';
        document.getElementById('localizacao').textContent = p.localizacao || '-';

        // Preenche as tabelas de histórico
        preencherManutencoes(dados.manutencoes, p.descricao);
        preencherTransferencias(dados.transferencias, p.nPatrimonial);

    } catch (erro) {
        console.error('Erro na consulta:', erro);
        alert('Erro ao conectar com o servidor.');
    }
}

function preencherManutencoes(lista, descricaoEquipamento) {
    const tbody = document.querySelector('#manutencoes tbody');
    tbody.innerHTML = '';

    if (lista.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8">Nenhuma manutenção encontrada.</td></tr>';
        return;
    }

    lista.forEach(m => {
        tbody.innerHTML += `
            <tr>
                <td>${m.nPSM}</td>
                <td>${m.nPatrimonial}</td>
                <td>${m.cBarra || '-'}</td>
                <td>${descricaoEquipamento || '-'}</td>
                <td>${m.dataAbertura || '-'}</td>
                <td>${m.statusPSM || 'Aberto'}</td>
                <td>${m.pedidoDefeito || '-'}</td>
                <td><button type="button" onclick="window.print()">Imprimir</button></td>
            </tr>
        `;
    });
}

function preencherTransferencias(lista, numeroPatrimonial) {
    const tbody = document.querySelector('#transferencias tbody');
    tbody.innerHTML = '';

    if (lista.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8">Nenhuma transferência ou baixa encontrada.</td></tr>';
        return;
    }

    lista.forEach(t => {
        tbody.innerHTML += `
            <tr>
                <td>${t.nTBP}</td>
                <td>${t.solicitante}</td>
                <td>${t.responsavel}</td>
                <td>${numeroPatrimonial}</td>
                <td>${t.dataSolicitacao}</td>
                <td>${t.statusTBP || 'Pendente'}</td>
                <td>${t.tipo}</td>
                <td><button type="button" onclick="window.print()">Imprimir</button></td>
            </tr>
        `;
    });
}