//formulários
const salvar = document.getElementById('btSalvar');
const cancelar = document.getElementById('btCancelar');
const mensagem = document.getElementById('mensagem');
const tituloPSM = document.querySelector('header h1');

//manutenção
const formManutencao = document.getElementById('formManutencao');
//dados do solicitante
const solicitante = document.getElementById('solicitante');
const centroCusto = document.getElementById('centroCusto');
const telefone = document.getElementById('telefone');
//dados equipamentp
const descricao = document.getElementById('descricao');
const nPatrimonial = document.getElementById('nPatrimonial');
const codBarra = document.getElementById('codBarra');
const lotacao = document.getElementById('lotacao');
const centroCustoEquipamento = document.getElementById('centroCustoEquipamento');
const acessorios = document.getElementById('acessorios');
const descricaoPedido = document.getElementById('descricaoPedido');
//dados coleta
const horarioColeta = document.getElementById('horarioColeta');
const localColeta = document.getElementById('localColeta');
const localEntrega = document.getElementById('localEntrega');
const contato = document.getElementById('contato');
const telefoneContato = document.getElementById('telefoneContato');
const obsColeta = document.getElementById('obsColeta');
//resultado manutenção
const resultadoManutencao = document.getElementById('resultadoManutencao');
const statusPSM = document.getElementById('statusPSM');
const valorTotal = document.getElementById('valorTotal');

nPatrimonial.addEventListener('change', async () => {
    const num = nPatrimonial.value.trim();
    if (!num) return;

    const resp = await fetch(`/api/patrimonio/numero/${encodeURIComponent(num)}`);
    if (resp.ok) {
        const { patrimonio } = await resp.json();
        codBarra.value = patrimonio.cBarra || '';
        descricao.value = patrimonio.descricao || '';
        lotacao.value = patrimonio.lotacao || '';
        centroCustoEquipamento.value = patrimonio.centroCusto || '';
    } else {
        alert('Nº Patrimonial não encontrado no banco de dados.');
        codBarra.value = '';
        descricao.value = '';
        lotacao.value = '';
        centroCustoEquipamento.value = '';
    }
});

codBarra.addEventListener('change', async () => {
    const cod = codBarra.value.trim();
    if (!cod) return;

    const resp = await fetch(`/api/patrimonio/barra/${encodeURIComponent(cod)}`);
    if (resp.ok) {
        const { patrimonio } = await resp.json();
        nPatrimonial.value = patrimonio.nPatrimonial || '';
        descricao.value = patrimonio.descricao || '';
        lotacao.value = patrimonio.lotacao || '';
        centroCustoEquipamento.value = patrimonio.centroCusto || '';
    } else {
        alert('Código de barras não encontrado no banco de dados.');
        nPatrimonial.value = '';
        descricao.value = '';
        lotacao.value = '';
        centroCustoEquipamento.value = '';
    }
});


formManutencao.addEventListener('submit', async function(event){
    event.preventDefault();

    const dadosEnvio = {
        solicitante: solicitante.value.trim(),
        centroCusto: centroCusto.value.trim(),
        telefone: telefone.value.trim(),
        nPatrimonial: parseInt(nPatrimonial.value.trim(), 10),
        cBarra: codBarra.value.trim(),
        acessoriosInsumos: acessorios.value.trim(),
        pedidoDefeito: descricaoPedido.value.trim(),
        horarioColeta: horarioColeta.value,
        localColeta: localColeta.value.trim(),
        localEntrega: localEntrega.value.trim(),
        contato: contato.value.trim(),
        telefoneContato: telefoneContato.value.trim(),
        observacoes: obsColeta.value.trim()
    };

    try {
        const resposta = await fetch('/api/manutencao', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosEnvio)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            mensagem.innerText = resultado.mensagem || 'Erro ao salvar solicitação.';
            mensagem.style.color = '#ff0000';
            return;
        }

        formManutencao.reset();
        tituloPSM.innerText = `P.S.M. # ${resultado.nPSM}`;
        mensagem.innerText = resultado.mensagem;
        mensagem.style.color = 'green';
    } catch (erro) {
        console.error('Erro ao salvar manutenção:', erro);
        mensagem.innerText = 'Erro ao conectar com o servidor.';
        mensagem.style.color = '#ff0000';
    }
    
});


cancelar.addEventListener('click', function (event) {

    event.preventDefault();
    formManutencao.reset();
    window.location.href = 'index.html';
});