
let playerHealth = 100;
let score = 0;

const healthEl = document.getElementById("health");
const scoreEl = document.getElementById("score");

// Scene
const roadWidth = 20;
const boundaryLimit = roadWidth / 2 - 1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Camera
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Light
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 5);
scene.add(light);

// ====== Ground + Rails ======
const groundPieces = [];
const rails = [];   // ✅ MISSING BEFORE
const groundLength = 50;

const railMaterial = new THREE.MeshStandardMaterial({ color: 0x555555 }); // ✅ MISSING BEFORE

for (let i = 0; i < 5; i++) {
  const geo = new THREE.PlaneGeometry(roadWidth, groundLength);
  const mat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
  const g = new THREE.Mesh(geo, mat);
  g.rotation.x = -Math.PI / 2;
  g.position.z = -i * groundLength;
  scene.add(g);
  groundPieces.push(g);

  const leftRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 1, groundLength),
    railMaterial
  );
  leftRail.position.set(-roadWidth / 2, 0.5, -i * groundLength);
  scene.add(leftRail);

  const rightRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 1, groundLength),
    railMaterial
  );
  rightRail.position.set(roadWidth / 2, 0.5, -i * groundLength);
  scene.add(rightRail);

  rails.push(leftRail, rightRail);
}

// Player
const playerGeometry = new THREE.BoxGeometry(1, 1, 1);
const playerMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
const player = new THREE.Mesh(playerGeometry, playerMaterial);
player.position.y = 0.5;
scene.add(player);

// ===== Enemies (Zombies) =====
const zombies = [];
const zombieGeometry = new THREE.BoxGeometry(1, 1, 1);
const zombieMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 });

function spawnZombie() {
  const zombie = new THREE.Mesh(zombieGeometry, zombieMaterial);

  const zombieHalfSize = 0.5;
  const minX = -boundaryLimit + zombieHalfSize;
  const maxX = boundaryLimit - zombieHalfSize;
  const randomX = Math.random() * (maxX - minX) + minX;

  zombie.position.set(randomX, 0.5, player.position.z - 50);

  zombie.userData.speed = 0.03 + Math.random() * 0.05; // 👈 different speeds

  scene.add(zombie);
  zombies.push(zombie);
}



// spawn every 1.5 seconds
setInterval(spawnZombie, 1500);

// ===== Bullets =====
const bullets = [];
const bulletGeometry = new THREE.SphereGeometry(0.2, 8, 8);
const bulletMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00 });

function shootBullet() {
  const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
  bullet.position.set(
    player.position.x,
    player.position.y,
    player.position.z - 1
  );
  scene.add(bullet);
  bullets.push(bullet);
}

// auto fire every 300ms
setInterval(shootBullet, 300);

// Camera
camera.position.set(0, 5, 10);
camera.lookAt(player.position);

// Controls
let moveLeft = false;
let moveRight = false;

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveLeft = true;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveRight = true;
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveLeft = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveRight = false;
});

// Animate
function animate() {
  requestAnimationFrame(animate);

  groundPieces.forEach(g => {
    if (player.position.z < g.position.z - groundLength) {
      g.position.z -= groundLength * groundPieces.length;
    }
  });

  rails.forEach(r => {
    if (player.position.z < r.position.z - groundLength) {
      r.position.z -= groundLength * groundPieces.length;
    }
  });

  // Forward movement
  player.position.z -= 0.1;

  // Left/right
  if (moveLeft) player.position.x -= 0.1;
  if (moveRight) player.position.x += 0.1;

  // Clamp inside rails
  player.position.x = Math.max(
    -boundaryLimit,
    Math.min(boundaryLimit, player.position.x)
  );
  // Move zombies toward player
zombies.forEach((zombie, zi) => {
  zombie.position.z += zombie.userData.speed;

  // clamp inside rails
  zombie.position.x = Math.max(
    -boundaryLimit + 0.5,
    Math.min(boundaryLimit - 0.5, zombie.position.x)
  );

  // if zombie hits player
  if (zombie.position.distanceTo(player.position) < 1) {
    scene.remove(zombie);
    zombies.splice(zi, 1);

    playerHealth -= 10;
    healthEl.textContent = playerHealth;

    // hit flash effect
    player.material.color.set(0xffffff);
    setTimeout(() => {
      player.material.color.set(0xff0000);
    }, 100);

    if (playerHealth <= 0) {
      alert("Game Over! Score: " + score);
      window.location.reload();
    }
  }
});


// Move bullets forward
bullets.forEach((bullet, bi) => {
  bullet.position.z -= 0.5;

  // remove far bullets
  if (bullet.position.z < player.position.z - 100) {
    scene.remove(bullet);
    bullets.splice(bi, 1);
  }
});

// Bullet-Zombie collision
bullets.forEach((bullet, bi) => {
  zombies.forEach((zombie, zi) => {
    if (bullet.position.distanceTo(zombie.position) < 0.7) {
      scene.remove(bullet);
      scene.remove(zombie);
      bullets.splice(bi, 1);
      zombies.splice(zi, 1);

      score += 1;
      scoreEl.textContent = score;
    }
  });
});


  // Camera follow
  camera.position.z = player.position.z + 10;

  renderer.render(scene, camera);
}

animate();

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
