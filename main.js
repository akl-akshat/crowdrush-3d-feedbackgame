// Scene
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

// Ground
const groundPieces = [];
const groundLength = 50;

for (let i = 0; i < 5; i++) {
  const geo = new THREE.PlaneGeometry(20, groundLength);
  const mat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
  const g = new THREE.Mesh(geo, mat);
  g.rotation.x = -Math.PI / 2;
  g.position.z = -i * groundLength;
  scene.add(g);
  groundPieces.push(g);
}


// Player
const playerGeometry = new THREE.BoxGeometry(1, 1, 1);
const playerMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
const player = new THREE.Mesh(playerGeometry, playerMaterial);
player.position.y = 0.5;
scene.add(player);

// Camera position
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


  // Forward movement
  player.position.z -= 0.1;

  // Left/right
  if (moveLeft) player.position.x -= 0.1;
  if (moveRight) player.position.x += 0.1;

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
