//formularios
const salvar = document.getElementById('btSalvar');
const cancelar = document.getElementById('btCancelar');
const mensagem = document.getElementById('mensagem');

//form transferencia
const formManutencao = document.getElementById('formTransferencia');

//dados solicitante
const solicitante = document.getElementById('solicitante');
const centroCusto = document.getElementById('centroCusto');
const telefone = document.getElementById('telefone');

//dados transferencia
const motivoTransferenciaxxxx = document.getElementById('motivoTransferenciaxxxx');
const novoCentroCusto = document.getElementById('novoCentroCusto');
const novoLocal = document.getElementById('novoLocal');
const responsavel = document.getElementById('responsavel');
const coResponsavel = document.getElementById('coResponsavel');

//selecao de bens
const bens = document.getElementById('bens');

//confirmaçao tbp
const confirmacoes = document.getElementById('confirmacoes');

formManutencao.addEventListener('submit', function(event){
    event.preventDefault();

    mensagem.innerText = 'Alterações salvas com sucesso!';
    mensagem.style.color = 'green';

    formManutencao.reset();
});

cancelar.addEventListener('click', function (event) {
    event.preventDefault();

    mensagem.textContent = 'Ação cancelada pelo usuário.';
    mensagem.style.color = '#ff0000';

    window.location.href = 'index.html';

    formManutencao.reset();
});