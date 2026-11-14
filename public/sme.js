const inputNPSM = document.getElementById('nPsm');
const btPSM = document.getElementById('btPSM');
const tbodyPSM = document.querySelector('#psm tbody');

// Carrega todos os chamados assim que a página abre
document.addEventListener('DOMContentLoaded', () => {
    carregarPSMs('http://localhost:3000/api/manutencao');
});

// Busca por número específico ao clicar na seta
btPSM.addEventListener('click', () => {
    const id = inputNPSM.value.trim();
    const url = id
        ? `http://localhost:3000/api/manutencao/${encodeURIComponent(id)}`
        : 'http://localhost:3000/api/manutencao';
    carregarPSMs(url);
});

async function carregarPSMs(url) {
    try {
        const resposta = await fetch(url);
        const dados = await resposta.json();

        tbodyPSM.innerHTML = '';

        if (!resposta.ok) {
            tbodyPSM.innerHTML = `<tr><td colspan="8">${dados.mensagem || 'Nenhum registro encontrado.'}</td></tr>`;
            return;
        }

        if (dados.length === 0) {
            tbodyPSM.innerHTML = '<tr><td colspan="8">Nenhuma solicitação P.S.M. cadastrada.</td></tr>';
            return;
        }

        dados.forEach(item => {
            tbodyPSM.innerHTML += `
                <tr>
                    <td>${item.nPSM}</td>
                    <td>${item.nPatrimonial}</td>
                    <td>${item.cBarra || '-'}</td>
                    <td>${item.equipamento || '-'}</td>
                    <td>${item.dataAbertura || '-'}</td>
                    <td>${item.statusPSM || 'Aberto'}</td>
                    <td>${item.pedidoDefeito || '-'}</td>
                    <td><button type="button" onclick="window.print()">Imprimir</button></td>
                </tr>
            `;
        });
    } catch (erro) {
        console.error('Erro ao buscar PSMs:', erro);
        alert('Erro ao conectar com o servidor.');
    }
}