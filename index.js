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