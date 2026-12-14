const box = document.getElementById("reaction-box");
const result = document.getElementById("reaction-result");

let state = "idle";
let startTime = 0;
let timerId = null;
let bestMs = null;

function renderStats(lastText) {
  const bestText = bestMs !== null ? `${bestMs} ms` : "-- ms";
  result.textContent = `Mejor marca: ${bestText} | Último intento: ${lastText}`;
}

function startRound() {
  clearTimeout(timerId);
  state = "waiting";
  box.className = "box ready";
  box.textContent = "Espera a que se ponga VERDE...";

  const delay = 1200 + Math.floor(Math.random() * 2300);
  timerId = setTimeout(() => {
    state = "go";
    startTime = performance.now();
    box.className = "box go";
    box.textContent = "¡TOCA YA!";
  }, delay);
}

box.addEventListener("click", () => {
  if (state === "idle") {
    startRound();
    return;
  }

  if (state === "waiting") {
    clearTimeout(timerId);
    state = "idle";
    box.className = "box waiting";
    box.textContent = "¡Muy pronto! Toca para reintentar";
    renderStats("Adelantado");
    return;
  }

  if (state === "go") {
    const elapsed = Math.round(performance.now() - startTime);
    if (bestMs === null || elapsed < bestMs) {
      bestMs = elapsed;
    }
    state = "idle";
    box.className = "box waiting";
    box.textContent = `${elapsed} ms — Toca para jugar otra vez`;
    renderStats(`${elapsed} ms`);
  }
});
