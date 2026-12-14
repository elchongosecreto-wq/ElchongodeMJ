(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestScoreEl = document.getElementById("best-score");
  const startBtn = document.getElementById("startBtn");
  const pauseBtn = document.getElementById("pauseBtn");

  const STORAGE_KEY = "mi_juego_best_score_v1";

  function loadBestScore() {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      return Number.isFinite(saved) && saved >= 0 ? Math.floor(saved) : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(value) {
    try {
      localStorage.setItem(STORAGE_KEY, String(Math.floor(value)));
    } catch {
      // Ignora si el almacenamiento está bloqueado
    }
  }

  let bestScore = loadBestScore();
  bestScoreEl.textContent = String(bestScore);

  const keys = Object.create(null);
  let score = 0;
  let running = false;
  let paused = false;
  let lastTime = 0;

  const player = {
    x: canvas.width / 2 - 20,
    y: canvas.height - 40,
    width: 40,
    height: 20,
    speed: 320
  };

  function resetGame() {
    score = 0;
    paused = false;
    running = true;
    player.x = (canvas.width - player.width) / 2;
    scoreEl.textContent = "0";
    pauseBtn.textContent = "Pausar";
  }

  function update(dt) {
    if (!running || paused) return;

    let move = 0;
    if (keys["ArrowLeft"] || keys["KeyA"]) move -= 1;
    if (keys["ArrowRight"] || keys["KeyD"]) move += 1;

    player.x += move * player.speed * dt;
    const maxX = canvas.width - player.width;
    if (player.x < 0) player.x = 0;
    if (player.x > maxX) player.x = maxX;

    score += dt * 10;
    const currentScore = Math.floor(score);
    scoreEl.textContent = String(currentScore);

    if (currentScore > bestScore) {
      bestScore = currentScore;
      bestScoreEl.textContent = String(bestScore);
      saveBestScore(bestScore);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    if (!running) {
      drawOverlay("Pulsa Iniciar para jugar");
    } else if (paused) {
      drawOverlay("Juego en pausa");
    }
  }

  function drawOverlay(message) {
    ctx.fillStyle = "rgba(2, 6, 23, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  startBtn.addEventListener("click", resetGame);

  pauseBtn.addEventListener("click", () => {
    if (!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? "Reanudar" : "Pausar";
  });

  requestAnimationFrame(loop);
})();
