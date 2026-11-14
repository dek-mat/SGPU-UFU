const inputNTBP = document.getElementById('nTBP');
const btTBP = document.getElementById('btTBP');
const tbodyTBP = document.querySelector('#tbp tbody');

// Carrega todas as transferências e baixas assim que a página abre
document.addEventListener('DOMContentLoaded', () => {
    carregarTBPs('http://localhost:3000/api/tbp');
});

// Busca por número específico ao clicar na seta
btTBP.addEventListener('click', () => {
    const id = inputNTBP.value.trim();
    const url = id
        ? `http://localhost:3000/api/tbp/${encodeURIComponent(id)}`
        : 'http://localhost:3000/api/tbp';
    carregarTBPs(url);
});

async function carregarTBPs(url) {
    try {
        const resposta = await fetch(url);
        const dados = await resposta.json();

        tbodyTBP.innerHTML = '';

        if (!resposta.ok) {
            tbodyTBP.innerHTML = `<tr><td colspan="7">${dados.mensagem || 'Nenhum registro encontrado.'}</td></tr>`;
            return;
        }

        if (dados.length === 0) {
            tbodyTBP.innerHTML = '<tr><td colspan="7">Nenhuma solicitação T.B.P. cadastrada.</td></tr>';
            return;
        }

        dados.forEach(item => {
            tbodyTBP.innerHTML += `
                <tr>
                    <td>${item.nTBP}</td>
                    <td>${item.solicitante}</td>
                    <td>${item.centroCusto}</td>
                    <td>${item.itens || '-'}</td>
                    <td>${item.dataSolicitacao}</td>
                    <td>${item.statusTBP || 'Pendente'} (${item.tipo})</td>
                    <td><button type="button" onclick="window.print()">Imprimir</button></td>
                </tr>
            `;
        });
    } catch (erro) {
        console.error('Erro ao buscar TBPs:', erro);
        alert('Erro ao conectar com o servidor.');
    }
}