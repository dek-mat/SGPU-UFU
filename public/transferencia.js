// Formulários e botões
const salvar = document.getElementById('btSalvar');
const cancelar = document.getElementById('btCancelar');
const mensagem = document.getElementById('mensagem');
const tituloTBP = document.querySelector('header h3');

// Dados do formulário
const formTransferencia = document.getElementById('formTransferencia');
const solicitante = document.getElementById('solicitante');
const centroCusto = document.getElementById('centroCusto');
const telefone = document.getElementById('telefone');
const motivoTransferencia = document.getElementById('motivoTransferencia');
const novoCentroCusto = document.getElementById('novoCentroCusto');
const novoLocal = document.getElementById('novoLocal');
const responsavel = document.getElementById('responsavel');
const coResponsavel = document.getElementById('coResponsavel');

// Tabela e Busca de Bens
const inputCodBarra = document.getElementById('codBarra');
const btAddPorBarra = document.getElementById('btCodBarra');
const inputNPatrimonial = document.getElementById('nPatrimonial');
const btAddPorNum = document.getElementById('btNpatrimonial');
const tbodyBens = document.querySelector('#bens tbody');

// Limpa a linha falsa de exemplo que estava no HTML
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
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="n-patrimonial-celula">${patrimonio.nPatrimonial}</td>
            <td>${patrimonio.cBarra || '-'}</td>
            <td>${patrimonio.descricao || '-'}</td>
            <td>${patrimonio.localizacao || '-'}</td>
            <td>${patrimonio.centroCusto}</td>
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


// Enviar Formulário
formTransferencia.addEventListener('submit', async function(event){
    event.preventDefault();

    // Pega todos os números patrimoniais da primeira coluna da tabela
    const celulasNumeros = document.querySelectorAll('.n-patrimonial-celula');
    const listaBens = Array.from(celulasNumeros).map(td => parseInt(td.textContent, 10));

    if (listaBens.length === 0) {
        alert('Adicione pelo menos um bem na tabela antes de salvar.');
        return;
    }

    const dadosEnvio = {
        tipo: 'Transferência',
        solicitante: solicitante.value.trim(),
        centroCusto: centroCusto.value.trim(),
        telefone: telefone.value.trim(),
        motivoTransferencia: motivoTransferencia ? motivoTransferencia.value.trim() : '',
        novoCentroCusto: novoCentroCusto.value.trim(),
        novoLocal: novoLocal.value, 
        responsavel: responsavel.value.trim(),
        coResponsavel: coResponsavel.value.trim(),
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
            mensagem.innerText = resultado.mensagem || 'Erro ao gerar TBP.';
            mensagem.style.color = '#ff0000';
            return;
        }

        tituloTBP.innerText = `Solicitação T.B.P. # ${resultado.nTBP}`;
        mensagem.innerText = resultado.mensagem;
        mensagem.style.color = 'green';
        salvar.disabled = true;

    } catch (erro) {
        console.error('Erro ao gerar TBP:', erro);
        mensagem.innerText = 'Erro ao conectar com o servidor.';
        mensagem.style.color = '#ff0000';
    }
});

cancelar.addEventListener('click', function (event) {
    event.preventDefault();
    window.location.href = 'index.html';
});