"use strict";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("game-overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const startButton = document.getElementById("start-button");
const distanceDisplay = document.getElementById("distance");
const timerDisplay = document.getElementById("timer");

const game = {
  running: false,
  timeLeft: 60,
  distance: 0,
  lastFrame: 0,
};

const player = {
  x: 170,
  y: 270,
  width: 70,
  height: 42,
  speed: 300,
};

const keys = new Set();
const parcels = [];

function spawnParcel(x = canvas.width + 40) {
  parcels.push({
    x,
    y: 110 + Math.random() * 300,
    size: 22,
  });
}

function resetGame() {
  game.running = true;
  game.timeLeft = 60;
  game.distance = 0;
  game.lastFrame = performance.now();
  player.x = 170;
  player.y = 270;
  parcels.length = 0;

  for (let i = 0; i < 5; i += 1) {
    spawnParcel(420 + i * 180);
  }

  overlay.classList.add("hidden");
  updateHud();
  requestAnimationFrame(update);
}

function updateHud() {
  distanceDisplay.textContent = `${Math.floor(game.distance)} m`;
  timerDisplay.textContent = `${Math.max(0, Math.ceil(game.timeLeft))}`;
}

function endGame(won) {
  game.running = false;
  overlayTitle.textContent = won ? "Parcel delivered!" : "Flight complete";
  overlayMessage.textContent = won
    ? `You flew ${Math.floor(game.distance)} meters and delivered the final parcel.`
    : `You flew ${Math.floor(game.distance)} meters before the bell.`;
  startButton.textContent = "Fly Again";
  overlay.classList.remove("hidden");
}

function update(timestamp) {
  if (!game.running) {
    return;
  }

  const delta = Math.min((timestamp - game.lastFrame) / 1000, 0.05);
  game.lastFrame = timestamp;
  game.timeLeft -= delta;
  game.distance += delta * 38;

  if (keys.has("ArrowUp") || keys.has("w")) {
    player.y -= player.speed * delta;
  }
  if (keys.has("ArrowDown") || keys.has("s")) {
    player.y += player.speed * delta;
  }
  if (keys.has("ArrowLeft") || keys.has("a")) {
    player.x -= player.speed * delta;
  }
  if (keys.has("ArrowRight") || keys.has("d")) {
    player.x += player.speed * delta;
  }

  player.x = Math.max(20, Math.min(canvas.width - player.width - 20, player.x));
  player.y = Math.max(20, Math.min(canvas.height - player.height - 20, player.y));

  for (const parcel of parcels) {
    parcel.x -= delta * 110;
  }

  for (let i = parcels.length - 1; i >= 0; i -= 1) {
    const parcel = parcels[i];
    const intersects =
      player.x < parcel.x + parcel.size &&
      player.x + player.width > parcel.x &&
      player.y < parcel.y + parcel.size &&
      player.y + player.height > parcel.y;

    if (intersects) {
      parcels.splice(i, 1);
      spawnParcel(canvas.width + 100 + Math.random() * 300);
      game.distance += 25;
    } else if (parcel.x + parcel.size < 0) {
      parcels.splice(i, 1);
      spawnParcel(canvas.width + 100 + Math.random() * 300);
    }
  }

  if (game.timeLeft <= 0) {
    updateHud();
    endGame(false);
  } else {
    updateHud();
  }

  draw();
  if (game.running) {
    requestAnimationFrame(update);
  }
}

function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#79aec7");
  sky.addColorStop(1, "#c5d7c2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#f5ddb2";
  ctx.beginPath();
  ctx.arc(820, 105, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(242, 248, 239, 0.72)";
  for (let i = 0; i < 7; i += 1) {
    const x = ((i * 180 - game.distance * 2) % 1100) - 100;
    const y = 80 + (i % 3) * 90;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.arc(x + 28, y - 8, 32, 0, Math.PI * 2);
    ctx.arc(x + 58, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#44516a";
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(180, 390);
  ctx.lineTo(330, 470);
  ctx.lineTo(500, 370);
  ctx.lineTo(690, 470);
  ctx.lineTo(830, 400);
  ctx.lineTo(960, 470);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#26344c";
  ctx.fillRect(0, 470, canvas.width, 70);

  for (const parcel of parcels) {
    ctx.fillStyle = "#9d5b35";
    ctx.fillRect(parcel.x, parcel.y, parcel.size, parcel.size);
    ctx.fillStyle = "#d7aa63";
    ctx.fillRect(parcel.x + 8, parcel.y, 5, parcel.size);
    ctx.fillRect(parcel.x, parcel.y + 8, parcel.size, 5);
  }

  drawDragon();
}

function drawDragon() {
  ctx.save();
  ctx.translate(player.x, player.y);

  ctx.fillStyle = "#b84b43";
  ctx.beginPath();
  ctx.moveTo(16, 26);
  ctx.quadraticCurveTo(5, 5, 34, 15);
  ctx.quadraticCurveTo(55, 2, 68, 21);
  ctx.quadraticCurveTo(48, 44, 16, 26);
  ctx.fill();

  ctx.fillStyle = "#d66a54";
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(-28, 4);
  ctx.lineTo(-12, 30);
  ctx.lineTo(-34, 38);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f1c15c";
  ctx.beginPath();
  ctx.arc(56, 17, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

document.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(event.key)) {
    event.preventDefault();
  }
  keys.add(event.key);
});

document.addEventListener("keyup", (event) => {
  keys.delete(event.key);
});

startButton.addEventListener("click", resetGame);

draw();
