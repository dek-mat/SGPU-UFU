//formulários
const salvar = document.getElementById('btSalvar');
const cancelar = document.getElementById('btCancelar');
const mensagem = document.getElementById('mensagem');

//form baixa
const formBaixa = document.getElementById('formBaixa');

//dados solicitante
const solicitante = document.getElementById('solicitante');
const telefone = document.getElementById('telefone');

//dados transferencia
const localColeta = document.getElementById('localColeta');
const novoLocal = document.getElementById('novoLocal');

//selecao de bens
const bens = document.getElementById('bens');


formBaixa.addEventListener('submit', function(event){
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