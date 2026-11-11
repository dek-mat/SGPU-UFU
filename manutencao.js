//formulários
const salvar = document.getElementById('btSalvar');
const cancelar = document.getElementById('btCancelar');
const mensagem = document.getElementById('mensagem');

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



formManutencao.addEventListener('submit', function(event){
    event.preventDefault();

    mensagem.innerText = 'Alterações salvas com sucesso!';
    mensagem.style.color = 'green';

    formManutencao.reset();
});

formManutencao.addEventListener('reset', function(event){

});

cancelar.addEventListener('click', function (event) {
    event.preventDefault();

    mensagem.textContent = 'Ação cancelada pelo usuário.';
    mensagem.style.color = '#ff0000';

    window.location.href = 'index.html';

    formManutencao.reset();
});