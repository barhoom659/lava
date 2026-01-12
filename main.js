const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const restartBtn = document.getElementById('restart');

canvas.width = 480;
canvas.height = 640;

let player = { x: canvas.width/2 - 20, y: canvas.height - 60, w: 40, h: 40, speed: 6 };
let keys = {};
let obstacles = [];
let spawnTimer = 0;
let spawnInterval = 60; // frames
let gameOver = false;
let score = 0;
let frame = 0;

function spawnObstacle(){
  const size = 18 + Math.random() * 36;
  const x = Math.random() * (canvas.width - size);
  const speed = 2 + Math.random() * 3 + Math.min(score/500, 3);
  obstacles.push({ x, y: -size, w: size, h: size, speed });
}

function reset(){
  player.x = canvas.width/2 - player.w/2;
  obstacles = [];
  spawnTimer = 0;
  gameOver = false;
  score = 0;
  frame = 0;
}

function update(){
  if(gameOver) return;
  frame++;
  // input
  if(keys.ArrowLeft || keys.a) player.x -= player.speed;
  if(keys.ArrowRight || keys.d) player.x += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

  // spawn
  spawnTimer++;
  if(spawnTimer >= spawnInterval){
    spawnTimer = 0;
    spawnObstacle();
    if(spawnInterval > 20 && frame % 600 === 0) spawnInterval -= 4;
  }

  // move obstacles
  for(let i = obstacles.length - 1; i >= 0; i--){
    let ob = obstacles[i];
    ob.y += ob.speed;
    if(ob.y > canvas.height) obstacles.splice(i,1);
    // collision
    if(rectIntersect(player, ob)){
      gameOver = true;
    }
  }

  // score (survival)
  score = Math.floor(frame / 6);
}

function rectIntersect(a,b){
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function draw(){
  // clear
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // player
  ctx.fillStyle = '#10b981';
  roundRect(ctx, player.x, player.y, player.w, player.h, 6, true);

  // obstacles
  ctx.fillStyle = '#ef4444';
  obstacles.forEach(o => roundRect(ctx, o.x, o.y, o.w, o.h, 4, true));

  // HUD overlay
  if(gameOver){
    ctx.fillStyle = 'rgba(2,6,23,0.7)';
    ctx.fillRect(0, canvas.height/2 - 60, canvas.width, 140);
    ctx.fillStyle = '#fff';
    ctx.font = '28px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width/2, canvas.height/2 - 10);
    ctx.font = '18px system-ui';
    ctx.fillText(`Score: ${score}`, canvas.width/2, canvas.height/2 + 20);
  }
}

function loop(){
  update();
  draw();
  scoreEl.textContent = `Score: ${score}`;
  requestAnimationFrame(loop);
}

function roundRect(ctx, x, y, w, h, r, fill){
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if(fill) ctx.fill(); else ctx.stroke();
}

// input handlers
window.addEventListener('keydown', e => { keys[e.key] = true; if(e.key === ' ' && gameOver) reset(); });
window.addEventListener('keyup', e => { keys[e.key] = false; });

// touch / click for restart
restartBtn.addEventListener('click', () => { reset(); });

// start
reset();
loop();
