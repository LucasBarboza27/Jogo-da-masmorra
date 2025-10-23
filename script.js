const meta = 200;

const jogadores = [
  { nome: "", vida: 100, ouro: 0 },
  { nome: "", vida: 100, ouro: 0 },
];

let turno = 0;

const nomeJogador1Input = document.getElementById("nomeJogador1");
const nomeJogador2Input = document.getElementById("nomeJogador2");
const btnIniciar = document.getElementById("btnIniciar");

const entradaNomesDiv = document.getElementById("entrada-nomes");
const jogoDiv = document.getElementById("jogo");

const nomeEls = [document.getElementById("nome1"), document.getElementById("nome2")];
const vidaEls = [document.getElementById("vida1"), document.getElementById("vida2")];
const ouroEls = [document.getElementById("ouro1"), document.getElementById("ouro2")];

const barraOuro1 = document.getElementById("barraOuro1");
const barraOuro2 = document.getElementById("barraOuro2");

const turnoNomeEl = document.getElementById("turnoNome");
const resultadoEl = document.getElementById("resultado");

const opcoesBtns = {
  baú: document.getElementById("opcaoBaú"),
  ponte: document.getElementById("opcaoPonte"),
  caverna: document.getElementById("opcaoCaverna"),
};

const barrasProbabilidade = {
  baú: document.getElementById("fillBaú"),
  ponte: document.getElementById("fillPonte"),
  caverna: document.getElementById("fillCaverna"),
};

const percentsProbabilidade = {
  baú: document.getElementById("percentBaú"),
  ponte: document.getElementById("percentPonte"),
  caverna: document.getElementById("percentCaverna"),
};

const btnReiniciar = document.getElementById("btnReiniciar");

const hudEls = [document.getElementById("jogador1"), document.getElementById("jogador2")];

// Probabilidades dinâmicas por jogador para as opções (0 a 100)
let probabilidades = [
  { baú: 30, ponte: 90, caverna: 20 }, // jogador 1 - inicial
  { baú: 25, ponte: 85, caverna: 15 }, // jogador 2 - inicial
];

// Função para gerar probabilidades aleatórias (dentro de limites razoáveis)
function gerarProbabilidades() {
  return {
    baú: Math.floor(Math.random() * 40) + 20, // 20 a 59%
    ponte: Math.floor(Math.random() * 30) + 60, // 60 a 89%
    caverna: Math.floor(Math.random() * 30) + 10, // 10 a 39%
  };
}

// Atualiza as barras e % para o jogador atual
function atualizarProbabilidades() {
  const p = probabilidades[turno];
  Object.keys(p).forEach((opcao) => {
    const valor = p[opcao];
    barrasProbabilidade[opcao].style.width = valor + "%";
    percentsProbabilidade[opcao].textContent = valor + "%";
  });
}

// Atualiza HUD e barras de ouro, destaca jogador atual
function iniciarTurno(jogadorIndex) {
  turno = jogadorIndex;

  // Gera novas probabilidades para o jogador da vez
  probabilidades[turno] = gerarProbabilidades();

  atualizarProbabilidades();

  nomeEls[0].textContent = jogadores[0].nome;
  nomeEls[1].textContent = jogadores[1].nome;

  vidaEls[0].textContent = jogadores[0].vida;
  vidaEls[1].textContent = jogadores[1].vida;

  ouroEls[0].textContent = jogadores[0].ouro;
  ouroEls[1].textContent = jogadores[1].ouro;

  barraOuro1.style.width = Math.min((jogadores[0].ouro / meta) * 100, 100) + "%";
  barraOuro2.style.width = Math.min((jogadores[1].ouro / meta) * 100, 100) + "%";

  hudEls.forEach((h, i) => h.classList.toggle("ativo", i === turno));
  turnoNomeEl.textContent = jogadores[turno].nome;

  resultadoEl.textContent = "";
}

// Função para processar a escolha do jogador
function jogar(opcao) {
  const chance = probabilidades[turno][opcao];
  const sucesso = Math.random() * 100 < chance;

  let ouroGanho = 0;
  let vidaPerdida = 0;
  let mensagem = "";

  if (sucesso) {
    switch (opcao) {
      case "baú":
        ouroGanho = 40;
        mensagem = `${jogadores[turno].nome} abriu o baú com sucesso e ganhou ${ouroGanho} de ouro!`;
        break;
      case "ponte":
        ouroGanho = 10;
        mensagem = `${jogadores[turno].nome} atravessou a ponte e ganhou ${ouroGanho} de ouro.`;
        break;
      case "caverna":
        ouroGanho = 80;
        mensagem = `${jogadores[turno].nome} entrou na caverna e achou ${ouroGanho} de ouro!`;
        break;
    }
  } else {
    // falha causa perda de vida
    switch (opcao) {
      case "baú":
        vidaPerdida = 20;
        mensagem = `${jogadores[turno].nome} tentou abrir o baú mas foi atacado e perdeu ${vidaPerdida} de vida.`;
        break;
      case "ponte":
        vidaPerdida = 10;
        mensagem = `${jogadores[turno].nome} caiu da ponte e perdeu ${vidaPerdida} de vida.`;
        break;
      case "caverna":
        vidaPerdida = 40;
        mensagem = `${jogadores[turno].nome} foi atacado na caverna e perdeu ${vidaPerdida} de vida.`;
        break;
    }
  }

  // Atualiza dados do jogador
  jogadores[turno].ouro += ouroGanho;
  jogadores[turno].vida -= vidaPerdida;

  // Limitar vida para não ficar negativa
  if (jogadores[turno].vida < 0) jogadores[turno].vida = 0;

  resultadoEl.textContent = mensagem;

  // Atualiza HUD
  vidaEls[turno].textContent = jogadores[turno].vida;
  ouroEls[turno].textContent = jogadores[turno].ouro;

  barraOuro1.style.width = Math.min((jogadores[0].ouro / meta) * 100, 100) + "%";
  barraOuro2.style.width = Math.min((jogadores[1].ouro / meta) * 100, 100) + "%";

  // Verifica condições de fim de jogo
  if (jogadores[turno].vida <= 0) {
    resultadoEl.textContent += `\n${jogadores[turno].nome} morreu!`;
    fimDeJogo((turno + 1) % 2, `${jogadores[turno].nome} perdeu por vida zerada!`);
    return;
  }

  if (jogadores[turno].ouro >= meta) {
    fimDeJogo(turno, `${jogadores[turno].nome} venceu por alcançar ${meta} de ouro!`);
    return;
  }

  // Troca turno
  iniciarTurno((turno + 1) % 2);
}

// Função de fim de jogo
function fimDeJogo(vencedorIndex, mensagem) {
  resultadoEl.textContent = mensagem + ` 🎉 ${jogadores[vencedorIndex].nome} venceu o jogo!`;

  // Desativa botões
  Object.values(opcoesBtns).forEach((btn) => (btn.disabled = true));

  btnReiniciar.classList.remove("oculto");
}

// Reiniciar jogo
btnReiniciar.addEventListener("click", () => {
  jogadores[0].vida = 100;
  jogadores[0].ouro = 0;
  jogadores[1].vida = 100;
  jogadores[1].ouro = 0;

  // Reabilitar botões
  Object.values(opcoesBtns).forEach((btn) => (btn.disabled = false));

  btnReiniciar.classList.add("oculto");
  resultadoEl.textContent = "";

  iniciarTurno(0);
});

// Iniciar jogo após inserir nomes
btnIniciar.addEventListener("click", () => {
  const nome1 = nomeJogador1Input.value.trim();
  const nome2 = nomeJogador2Input.value.trim();

  if (nome1 === "" || nome2 === "") {
    alert("Por favor, digite o nome dos dois jogadores.");
    return;
  }

  jogadores[0].nome = nome1;
  jogadores[1].nome = nome2;

  entradaNomesDiv.classList.add("oculto");
  jogoDiv.classList.remove("oculto");

  iniciarTurno(0);
});

// Eventos dos botões de ação
opcoesBtns.baú.addEventListener("click", () => jogar("baú"));
opcoesBtns.ponte.addEventListener("click", () => jogar("ponte"));
opcoesBtns.caverna.addEventListener("click", () => jogar("caverna"));
