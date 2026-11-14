// Botões e mensagens
const salvar = document.getElementById('btSalvar');
const cancelar = document.getElementById('btCancelar');
const mensagem = document.getElementById('mensagem');
const tituloTBP = document.querySelector('header h3');

// Formulário de baixa
const formBaixa = document.getElementById('formBaixa');

// Dados do solicitante
const solicitante = document.getElementById('solicitante');
const telefone = document.getElementById('telefone');

// Dados da baixa/transferência
const localColeta = document.getElementById('localColeta');
const novoLocal = document.getElementById('novoLocal');

// Tabela de seleção de bens
const inputCodBarra = document.getElementById('codBarra');
const btAddPorBarra = document.getElementById('btCodBarra');
const inputNPatrimonial = document.getElementById('nPatrimonial');
const btAddPorNum = document.getElementById('btNpatrimonial');
const tbodyBens = document.querySelector('#bens tbody');

// Remove a linha de exemplo que veio no HTML
tbodyBens.innerHTML = '';

// Função para buscar e adicionar a linha na tabela
async function buscarEAdicionarBem(url) {
    try {
        const resp = await fetch(url);
        
        if (!resp.ok) {
            alert('Patrimônio não encontrado.');
            return;
        }

        const { patrimonio } = await resp.json();

        // Evita adicionar o mesmo patrimônio duas vezes na mesma tabela
        const jaAdicionado = Array.from(tbodyBens.querySelectorAll('td:nth-child(1)'))
                                  .some(td => td.textContent == patrimonio.nPatrimonial);
        if (jaAdicionado) {
            alert('Este patrimônio já foi adicionado à lista.');
            return;
        }

        // Adiciona a linha dinamicamente com um botão de excluir vermelho
        // Regra de negócio: todos os bens do T.B.P. devem ser do mesmo Centro de Custo
        const primeiraCelulaCC = tbodyBens.querySelector('.centro-custo-celula');
        if (primeiraCelulaCC && primeiraCelulaCC.textContent !== patrimonio.centroCusto) {
            alert(`Só é possível selecionar bens de um mesmo Centro de Custo (${primeiraCelulaCC.textContent}).`);
            return;
        }

        // Adiciona a linha dinamicamente com a classe centro-custo-celula
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="n-patrimonial-celula">${patrimonio.nPatrimonial}</td>
            <td>${patrimonio.cBarra || '-'}</td>
            <td>${patrimonio.descricao || '-'}</td>
            <td>${patrimonio.localizacao || '-'}</td>
            <td class="centro-custo-celula">${patrimonio.centroCusto}</td>
            <td><button type="button" class="btn-remover" style="color:red; cursor:pointer;">X</button></td>
        `;

        tr.querySelector('.btn-remover').addEventListener('click', () => tr.remove());
        tbodyBens.appendChild(tr);

        // Limpa os campos de pesquisa
        inputCodBarra.value = '';
        inputNPatrimonial.value = '';

    } catch (err) {
        console.error(err);
        alert('Erro ao buscar o patrimônio.');
    }
}

// Botão + (Buscar por Código de Barra)
btAddPorBarra.addEventListener('click', () => {
    const cod = inputCodBarra.value.trim();
    if (cod) buscarEAdicionarBem(`http://localhost:3000/api/patrimonio/barra/${encodeURIComponent(cod)}`);
});

// Botão + (Buscar por Número Patrimonial)
btAddPorNum.addEventListener('click', () => {
    const num = inputNPatrimonial.value.trim();
    if (num) buscarEAdicionarBem(`http://localhost:3000/api/patrimonio/numero/${encodeURIComponent(num)}`);
});


// Enviar solicitação de baixa
formBaixa.addEventListener('submit', async function (event) {
    event.preventDefault();

    const celulasNumeros = document.querySelectorAll('.n-patrimonial-celula');
    const listaBens = Array.from(celulasNumeros).map(td => parseInt(td.textContent, 10));

    if (listaBens.length === 0) {
        alert('Adicione pelo menos um bem na tabela antes de salvar.');
        return;
    }

    const centroCustoOrigem = tbodyBens.querySelector('.centro-custo-celula').textContent;

    const dadosEnvio = {
        tipo: 'Baixa',
        solicitante: solicitante.value.trim(),
        centroCusto: centroCustoOrigem,
        telefone: telefone.value.trim(),
        motivoTransferencia: `Baixa de bens em desuso - Local de Coleta: ${localColeta.value.trim()}`,
        novoCentroCusto: 'DICDE',
        novoLocal: novoLocal.value.trim(),
        responsavel: 'DICDE - Depósito de Itens Usados',
        coResponsavel: '',
        bens: listaBens
    };

    try {
        const resposta = await fetch('http://localhost:3000/api/tbp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosEnvio)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            mensagem.innerText = resultado.mensagem || 'Erro ao salvar baixa.';
            mensagem.style.color = '#ff0000';
            return;
        }

        tituloTBP.innerText = `Bens em Desuso T.B.P. # ${resultado.nTBP}`;
        mensagem.innerText = resultado.mensagem;
        mensagem.style.color = 'green';
        salvar.disabled = true;

    } catch (erro) {
        console.error('Erro ao salvar baixa:', erro);
        mensagem.innerText = 'Erro ao conectar com o servidor.';
        mensagem.style.color = '#ff0000';
    }
});

// Botão cancelar corrigido para usar formBaixa
cancelar.addEventListener('click', function (event) {
    event.preventDefault();
    formBaixa.reset();
    window.location.href = 'index.html';
});