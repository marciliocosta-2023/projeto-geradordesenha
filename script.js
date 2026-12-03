// ==========================================
// 1. SELEÇÃO DOS ELEMENTOS
// ==========================================
const botaoTema = document.getElementById("botao-tema");
const formulario = document.getElementById("formulario-senha");
const campoSenha = document.getElementById("senha");
const botaoCopiar = document.getElementById("botao-copiar");
const controleTamanho = document.getElementById("tamanho");
const valorTamanho = document.getElementById("valor-tamanho");

const opcaoMaiusculas = document.getElementById("maiusculas");
const opcaoMinusculas = document.getElementById("minusculas");
const opcaoNumeros = document.getElementById("numeros");
const opcaoSimbolos = document.getElementById("simbolos");

// ==========================================
// 2. CONJUNTOS DE CARACTERES
// ==========================================
const CARACTERES = {
  maiusculas: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  minusculas: "abcdefghijklmnopqrstuvwxyz",
  numeros: "0123456789",
  simbolos: "!@#$%&*()-_=+[]{};:,.?/",
};

// ==========================================
// 3. FUNÇÕES AUXILIARES
// ==========================================

// Retorna um número aleatório entre 0 e (maximo - 1).
// Usa crypto.getRandomValues, que é mais seguro que Math.random para senhas.
function numeroAleatorio(maximo) {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % maximo;
}

// Escolhe um caractere aleatório de um texto.
function caractereAleatorio(texto) {
  return texto[numeroAleatorio(texto.length)];
}

// Embaralha um array (algoritmo Fisher-Yates).
function embaralhar(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = numeroAleatorio(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// ==========================================
// 4. GERAÇÃO DA SENHA
// ==========================================
function gerarSenha() {
  const tamanho = Number(controleTamanho.value);

  // Junta apenas os conjuntos que estão marcados
  const conjuntosSelecionados = [];
  if (opcaoMaiusculas.checked) conjuntosSelecionados.push(CARACTERES.maiusculas);
  if (opcaoMinusculas.checked) conjuntosSelecionados.push(CARACTERES.minusculas);
  if (opcaoNumeros.checked) conjuntosSelecionados.push(CARACTERES.numeros);
  if (opcaoSimbolos.checked) conjuntosSelecionados.push(CARACTERES.simbolos);

  // Nenhuma opção marcada: avisa e para
  if (conjuntosSelecionados.length === 0) {
    alert("Selecione pelo menos um tipo de caractere.");
    return;
  }

  const senha = [];

  // Garante pelo menos 1 caractere de cada tipo escolhido
  conjuntosSelecionados.forEach((conjunto) => {
    senha.push(caractereAleatorio(conjunto));
  });

  // Completa o restante com caracteres de todos os tipos escolhidos
  const todosCaracteres = conjuntosSelecionados.join("");
  while (senha.length < tamanho) {
    senha.push(caractereAleatorio(todosCaracteres));
  }

  // Embaralha para os caracteres garantidos não ficarem sempre no início
  campoSenha.value = embaralhar(senha).join("");
}

// ==========================================
// 5. COPIAR SENHA
// ==========================================

// ==========================================
// 5.1 ALTERNAR TEMA
// ==========================================
function aplicarTema(tema) {
  const claro = tema === "claro";

  // toggle com 2º argumento: adiciona se true, remove se false
  document.body.classList.toggle("tema-claro", claro);
  botaoTema.textContent = claro ? "🌙 Modo escuro" : "☀️ Modo claro";
}

function alternarTema() {
  const temaAtual = document.body.classList.contains("tema-claro") ? "claro" : "escuro";
  const novoTema = temaAtual === "claro" ? "escuro" : "claro";

  aplicarTema(novoTema);
  localStorage.setItem("tema", novoTema); // salva a escolha
}

async function copiarSenha() {
  if (!campoSenha.value) return;

  try {
    await navigator.clipboard.writeText(campoSenha.value);
    botaoCopiar.textContent = "Copiado!";
  } catch (erro) {
    botaoCopiar.textContent = "Erro";
  }

  // Volta o texto original depois de 1,5 segundo
  setTimeout(() => {
    botaoCopiar.textContent = "Copiar";
  }, 1500);
}

// ==========================================
// 6. EVENTOS
// ==========================================

botaoTema.addEventListener("click", alternarTema);

// Atualiza o número exibido enquanto o range é arrastado
controleTamanho.addEventListener("input", () => {
  valorTamanho.textContent = controleTamanho.value;
});

// Gera a senha ao enviar o formulário (botão ou Enter)
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // impede a página de recarregar
  gerarSenha();
});

botaoCopiar.addEventListener("click", copiarSenha);

// Já gera uma senha assim que a página abre
gerarSenha(); // Ao abrir a página, aplica o tema salvo (ou escuro, se não houver)
aplicarTema(localStorage.getItem("tema") || "escuro");
gerarSenha();