// 取得錯誤顯示框，若發生載入或執行錯誤可直接顯示在畫面上
const errorBox = document.getElementById('error-box');
function showError(msg) {
  if (!errorBox) return;
  errorBox.style.display = 'block';
  errorBox.textContent = `程式錯誤：\n${msg}`;
}

window.addEventListener('error', (event) => {
  showError(event.message || String(event.error || '未知錯誤'));
});

window.addEventListener('unhandledrejection', (event) => {
  showError(event.reason ? String(event.reason) : 'Promise 發生錯誤');
});

// 從 importmap 對應的 ./lib/three.module.js 載入 three.js
import * as THREE from 'three';

// ========================
// 1. 取得網頁上的 UI 元素
// ========================
const container = document.getElementById('scene-container');
const doorPrompt = document.getElementById('door-prompt');
const scoreBanner = document.getElementById('score-banner');
const fadeBlack = document.getElementById('fade-black');
const gameOverlay = document.getElementById('game-overlay');
const gameFrame = document.getElementById('game-frame');

// ========================
// 2. 建立場景、相機與 WebGL 渲染器
// ========================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // 清爽天空藍
scene.fog = new THREE.Fog(0x87ceeb, 42, 95); // 遠方景深霧效

// 透視相機
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

// WebGL 渲染器
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

// ========================
// 3. 加入環境光與方向光（太陽光）
// ========================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.78);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfff5e4, 0.92);
sunLight.position.set(18, 28, 16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 85;
sunLight.shadow.camera.left = -28;
sunLight.shadow.camera.right = 28;
sunLight.shadow.camera.top = 28;
sunLight.shadow.camera.bottom = -28;
scene.add(sunLight);

// ========================
// 4. 碰撞盒管理（房子、樹與小鎮邊界）
// ========================
const colliders = [];

// 新增 XZ 平面碰撞盒，讓主角遇到房子與樹時停住
function addCollider(centerX, centerZ, width, depth, padding = 0.45) {
  colliders.push({
    minX: centerX - width / 2 - padding,
    maxX: centerX + width / 2 + padding,
    minZ: centerZ - depth / 2 - padding,
    maxZ: centerZ + depth / 2 + padding,
  });
}

// ========================
// 5. 建立 40×40 草地與十字道路
// ========================
const groundSize = 40;
const groundBoundary = groundSize / 2 - 1.2; // 主角不能走出 40×40 小鎮邊界

// 40×40 草地
const grass = new THREE.Mesh(
  new THREE.PlaneGeometry(groundSize, groundSize),
  new THREE.MeshStandardMaterial({ color: 0x6abf69 })
);
grass.rotation.x = -Math.PI / 2;
grass.receiveShadow = true;
scene.add(grass);

// 十字道路（東西向 + 南北向）
const roadMat = new THREE.MeshStandardMaterial({ color: 0x494d52 });

const roadEW = new THREE.Mesh(new THREE.BoxGeometry(groundSize, 0.06, 5.2), roadMat);
roadEW.position.set(0, 0.03, 0);
roadEW.receiveShadow = true;
scene.add(roadEW);

const roadNS = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.06, groundSize), roadMat);
roadNS.position.set(0, 0.03, 0);
roadNS.receiveShadow = true;
scene.add(roadNS);

// 道路白色虛線標線
const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
for (let i = -18; i <= 18; i += 4) {
  if (Math.abs(i) < 3.2) continue; // 十字路口中心留空
  const stripeEW = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.25), stripeMat);
  stripeEW.position.set(i, 0.04, 0);
  scene.add(stripeEW);

  const stripeNS = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 2), stripeMat);
  stripeNS.position.set(0, 0.04, i);
  scene.add(stripeNS);
}

// ========================
// 6. 用 CanvasTexture 製作「GAME 電玩店」霓虹粉紅字招牌
// ========================
function createGameSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  // 深藍底色搭配霓虹邊框
  ctx.fillStyle = '#091838';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#ff2e93';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // 霓虹粉紅文字
  ctx.font = 'bold 62px "Microsoft JhengHei", "PingFang TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff2e93';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#ff66b2';
  ctx.fillText('GAME 電玩店', canvas.width / 2, canvas.height / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// ========================
// 7. 建立多棟不同顏色的房子與「深藍色大房子 GAME 電玩店」
// ========================
// 方塊房子 + 四角錐屋頂
function createBoxHouse(x, z, wallColor, roofColor, w = 5.5, h = 4, d = 5.5, rotationY = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: wallColor })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 四角錐屋頂（ConeGeometry 分段數 4）
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.8, 4),
    new THREE.MeshStandardMaterial({ color: roofColor })
  );
  roof.position.y = h + 1.4;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  // 門與窗戶裝飾
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.0, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x6b4423 })
  );
  door.position.set(0, 1.0, d / 2 + 0.05);
  group.add(door);

  const winMat = new THREE.MeshStandardMaterial({ color: 0xd6f0ff });
  const winL = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.12), winMat);
  winL.position.set(-1.4, 2.4, d / 2 + 0.05);
  group.add(winL);

  const winR = winL.clone();
  winR.position.x = 1.4;
  group.add(winR);

  scene.add(group);
  addCollider(x, z, w, d, 0.45);
}

// 多邊形方塊（八角柱）房子
function createPolyHouse(x, z, wallColor, roofColor, radius = 2.8, height = 3.8) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const polyBody = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 8),
    new THREE.MeshStandardMaterial({ color: wallColor })
  );
  polyBody.position.y = height / 2;
  polyBody.castShadow = true;
  polyBody.receiveShadow = true;
  group.add(polyBody);

  const polyRoof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 1.18, 2.5, 8),
    new THREE.MeshStandardMaterial({ color: roofColor })
  );
  polyRoof.position.y = height + 1.25;
  polyRoof.castShadow = true;
  group.add(polyRoof);

  scene.add(group);
  addCollider(x, z, radius * 2, radius * 2, 0.4);
}

// 圓形（圓柱 + 圓錐頂）房子
function createRoundHouse(x, z, wallColor, roofColor, radius = 2.6, height = 3.6) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const roundBody = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 20),
    new THREE.MeshStandardMaterial({ color: wallColor })
  );
  roundBody.position.y = height / 2;
  roundBody.castShadow = true;
  roundBody.receiveShadow = true;
  group.add(roundBody);

  const roundRoof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 1.18, 2.4, 20),
    new THREE.MeshStandardMaterial({ color: roofColor })
  );
  roundRoof.position.y = height + 1.2;
  roundRoof.castShadow = true;
  group.add(roundRoof);

  scene.add(group);
  addCollider(x, z, radius * 2, radius * 2, 0.35);
}

// 放置多棟不同顏色與形狀的房子
createBoxHouse(-11, 10, 0xf7d794, 0xe15f41, 5.5, 4.0, 5.5, 0);        // 黃牆紅頂方塊屋
createBoxHouse(11, -10, 0x78e08f, 0x218c74, 6.0, 4.4, 5.5, Math.PI); // 綠牆深綠頂方塊屋
createBoxHouse(11, 10, 0xf8a5c2, 0x596275, 5.5, 3.8, 6.0, 0);         // 粉牆灰頂方塊屋
createPolyHouse(13, 2.2, 0xf5cd79, 0xc44569, 2.5, 3.6);              // 多邊形特色屋
createRoundHouse(-12, -16, 0xffbe76, 0x303952, 2.6, 3.6);            // 圓形特色屋

// --- 建立「深藍色大房子」GAME 電玩店 ---
const arcadePos = new THREE.Vector3(-9.5, 0, -7.5);
const arcadeW = 8.2;
const arcadeH = 6.2;
const arcadeD = 6.6;

const arcadeGroup = new THREE.Group();
arcadeGroup.position.copy(arcadePos);

// 深藍色主建築
const arcadeBody = new THREE.Mesh(
  new THREE.BoxGeometry(arcadeW, arcadeH, arcadeD),
  new THREE.MeshStandardMaterial({ color: 0x0d2b6b })
);
arcadeBody.position.y = arcadeH / 2;
arcadeBody.castShadow = true;
arcadeBody.receiveShadow = true;
arcadeGroup.add(arcadeBody);

// 屋頂邊框飾條
const arcadeTrim = new THREE.Mesh(
  new THREE.BoxGeometry(arcadeW + 0.4, 0.45, arcadeD + 0.4),
  new THREE.MeshStandardMaterial({ color: 0x1e56a0 })
);
arcadeTrim.position.y = arcadeH + 0.22;
arcadeGroup.add(arcadeTrim);

// 屋頂大型招牌（寫「GAME 電玩店」，霓虹粉紅字）
const signTex = createGameSignTexture();
const signBase = new THREE.Mesh(
  new THREE.BoxGeometry(7.2, 2.25, 0.3),
  new THREE.MeshStandardMaterial({ color: 0x091838 })
);
signBase.position.set(0, arcadeH + 1.65, arcadeD / 2 - 0.3);
arcadeGroup.add(signBase);

const signFaceMat = new THREE.MeshBasicMaterial({ map: signTex });
const signFront = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.1), signFaceMat);
signFront.position.set(0, arcadeH + 1.65, arcadeD / 2 - 0.13);
arcadeGroup.add(signFront);

const signBack = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.1), signFaceMat);
signBack.position.set(0, arcadeH + 1.65, arcadeD / 2 - 0.47);
signBack.rotation.y = Math.PI;
arcadeGroup.add(signBack);

// 門框內側暗色入口
const doorwayInner = new THREE.Mesh(
  new THREE.BoxGeometry(2.0, 3.0, 0.2),
  new THREE.MeshStandardMaterial({ color: 0x050914 })
);
doorwayInner.position.set(0, 1.5, arcadeD / 2 - 0.05);
arcadeGroup.add(doorwayInner);

// 會繞著左邊門軸轉開的門
const doorPivot = new THREE.Group();
doorPivot.position.set(-1.0, 0, arcadeD / 2 + 0.06);

const doorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(2.0, 3.0, 0.16),
  new THREE.MeshStandardMaterial({ color: 0xff2e93 })
);
doorMesh.position.set(1.0, 1.5, 0);
doorPivot.add(doorMesh);

const doorHandle = new THREE.Mesh(
  new THREE.SphereGeometry(0.14, 10, 10),
  new THREE.MeshStandardMaterial({ color: 0xffd700 })
);
doorHandle.position.set(1.7, 1.4, 0.14);
doorPivot.add(doorHandle);

arcadeGroup.add(doorPivot);
scene.add(arcadeGroup);

// 電玩店建築碰撞盒
addCollider(arcadePos.x, arcadePos.z, arcadeW, arcadeD, 0.45);

// 電玩店門前互動位置（走到店門口 2 公尺內可觸發提示與開門）
const doorFrontPos = new THREE.Vector3(arcadePos.x, 0, arcadePos.z + arcadeD / 2 + 0.35);

// ========================
// 8. 建立多種不同樣子的樹
// ========================
function createTree(x, z, style = 0) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  // 樹幹
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.42, 2.1, 8),
    new THREE.MeshStandardMaterial({ color: 0x8d5524 })
  );
  trunk.position.y = 1.05;
  trunk.castShadow = true;
  tree.add(trunk);

  if (style === 0) {
    // 款式 0：雙層圓錐松樹型
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71 });
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.5, 8), leafMat);
    c1.position.y = 2.9;
    c1.castShadow = true;
    tree.add(c1);

    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.1, 8), leafMat);
    c2.position.y = 4.1;
    c2.castShadow = true;
    tree.add(c2);
  } else if (style === 1) {
    // 款式 1：圓球蓬鬆樹冠型
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x27ae60 });
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 14, 14), crownMat);
    s1.position.set(0, 3.0, 0);
    s1.castShadow = true;
    tree.add(s1);

    const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 12), crownMat);
    s2.position.set(0.7, 2.6, 0.4);
    s2.castShadow = true;
    tree.add(s2);
  } else {
    // 款式 2：方塊像素感樹冠型
    const blockMat = new THREE.MeshStandardMaterial({ color: 0x16a085 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.8, 2.3), blockMat);
    b1.position.y = 2.8;
    b1.castShadow = true;
    tree.add(b1);

    const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.6), blockMat);
    b2.position.y = 4.1;
    b2.castShadow = true;
    tree.add(b2);
  }

  scene.add(tree);
  addCollider(x, z, 0.9, 0.9, 0.35);
}

const treeConfigs = [
  [-16, 4.5, 0],
  [-5.5, 16, 1],
  [5.5, 16, 2],
  [16, 5.5, 1],
  [16, -4.5, 0],
  [5.5, -16, 2],
  [-4.5, -16, 1],
  [-16, -4.5, 2],
];
treeConfigs.forEach(([x, z, style]) => createTree(x, z, style));

// ========================
// 9. 建立主角（方塊身體、球形頭、圓柱手腳、戴藍色帽子）
// ========================
const player = new THREE.Group();
player.position.set(0, 0, 5.5);

// 身體（方塊）
const bodyMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.9, 1.1, 0.55),
  new THREE.MeshStandardMaterial({ color: 0xf39c12 })
);
bodyMesh.position.y = 1.25;
bodyMesh.castShadow = true;
player.add(bodyMesh);

// 頭部（球體）
const headMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.45, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0xffd2a6 })
);
headMesh.position.y = 2.25;
headMesh.castShadow = true;
player.add(headMesh);

// 眼睛（方便辨識主角面向方向）
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
eyeL.position.set(-0.15, 2.3, 0.38);
player.add(eyeL);
const eyeR = eyeL.clone();
eyeR.position.x = 0.15;
player.add(eyeR);

// 藍色帽子（帽頂 + 帽簷）
const hatMat = new THREE.MeshStandardMaterial({ color: 0x1e6bff });
const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.35, 16), hatMat);
hatTop.position.y = 2.68;
player.add(hatTop);

const hatBrim = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.55), hatMat);
hatBrim.position.set(0, 2.52, 0.25);
player.add(hatBrim);

// 手臂樞紐（旋轉中心在肩膀）
const armMat = new THREE.MeshStandardMaterial({ color: 0xffd2a6 });
const armGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.85, 10);

const leftArmPivot = new THREE.Group();
leftArmPivot.position.set(-0.62, 1.68, 0);
const leftArm = new THREE.Mesh(armGeo, armMat);
leftArm.position.y = -0.38;
leftArmPivot.add(leftArm);
player.add(leftArmPivot);

const rightArmPivot = new THREE.Group();
rightArmPivot.position.set(0.62, 1.68, 0);
const rightArm = new THREE.Mesh(armGeo, armMat);
rightArm.position.y = -0.38;
rightArmPivot.add(rightArm);
player.add(rightArmPivot);

// 腿部樞紐（旋轉中心在臀部）
const legMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50 });
const legGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.85, 10);

const leftLegPivot = new THREE.Group();
leftLegPivot.position.set(-0.24, 0.78, 0);
const leftLeg = new THREE.Mesh(legGeo, legMat);
leftLeg.position.y = -0.4;
leftLegPivot.add(leftLeg);
player.add(leftLegPivot);

const rightLegPivot = new THREE.Group();
rightLegPivot.position.set(0.24, 0.78, 0);
const rightLeg = new THREE.Mesh(legGeo, legMat);
rightLeg.position.y = -0.4;
rightLegPivot.add(rightLeg);
player.add(rightLegPivot);

scene.add(player);

// ========================
// 10. 控制與狀態管理
// ========================
const keys = {
  up: false,
  down: false,
  left: false,
  right: false,
};

// 狀態機：
// 'explore'  = 自由探索小鎮
// 'opening'  = 門轉開中
// 'walkingIn'= 主角自動走進門裡、畫面變黑
// 'playing'  = 正在玩 game/index.html
// 'exiting'  = 闖關完成，主角從門裡往外跑、跳一下舉起雙手
let mode = 'explore';
let doorAngle = 0;
let doorTargetAngle = 0;
let walkTime = 0;
let stateTimer = 0;
let handsUpCelebration = false;

// 鍵盤事件監聽
window.addEventListener('keydown', (e) => {
  if (mode === 'playing') return;
  if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'KeyE') tryOpenDoor();
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
});

// 綁定手機虛擬按鈕
function bindTouchButton(id, keyName) {
  const btn = document.getElementById(id);
  if (!btn) return;
  const press = (e) => {
    e.preventDefault();
    keys[keyName] = true;
    btn.classList.add('active');
  };
  const release = (e) => {
    e.preventDefault();
    keys[keyName] = false;
    btn.classList.remove('active');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
}

bindTouchButton('btn-up', 'up');
bindTouchButton('btn-down', 'down');
bindTouchButton('btn-left', 'left');
bindTouchButton('btn-right', 'right');

const actionBtn = document.getElementById('btn-action');
if (actionBtn) {
  actionBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    actionBtn.classList.add('active');
    tryOpenDoor();
  });
  actionBtn.addEventListener('pointerup', () => actionBtn.classList.remove('active'));
  actionBtn.addEventListener('pointerleave', () => actionBtn.classList.remove('active'));
}

// ========================
// 11. 碰撞檢查、開門與 p5.js 遊戲通訊
// ========================
function canMoveTo(x, z) {
  if (x < -groundBoundary || x > groundBoundary || z < -groundBoundary || z > groundBoundary) {
    return false;
  }
  for (const box of colliders) {
    if (x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ) {
      return false;
    }
  }
  return true;
}

// 判斷主角是否走到店門口 2 公尺內
function isNearArcadeDoor() {
  return player.position.distanceTo(doorFrontPos) <= 2.0;
}

// 按 E 觸發：門繞著門邊轉開 -> 主角自動走進門裡、畫面變黑 -> 顯示 game/index.html
function tryOpenDoor() {
  if (mode !== 'explore') return;
  if (!isNearArcadeDoor()) return;

  mode = 'opening';
  stateTimer = 0;
  doorTargetAngle = -Math.PI * 0.65; // 繞著左側門軸向外轉開
  doorPrompt.style.display = 'none';
  player.rotation.y = Math.PI; // 面向店內（-Z）
}

// 顯示全螢幕 p5.js 遊戲並讓 iframe 取得鍵盤焦點
function startP5Game() {
  mode = 'playing';
  gameOverlay.style.display = 'block';
  gameFrame.src = './game/index.html';
  gameFrame.onload = () => {
    try {
      gameFrame.contentWindow.focus();
    } catch (_) {
      // 若同源已取得焦點則忽略
    }
    window.focus();
  };
}

// 收到 { type: "game-cleared", score } 後：關掉遊戲、主角從門裡往外跑並跳一下舉起雙手、上方顯示橫幅、門關上
function handleGameCleared(score) {
  gameOverlay.style.display = 'none';
  gameFrame.src = 'about:blank';
  fadeBlack.style.opacity = '0';

  const safeScore = typeof score === 'number' ? score : Number(score ?? 0);
  scoreBanner.textContent = `闖關完成！得分 ${safeScore} / 3`;
  scoreBanner.style.display = 'block';

  // 主角放到門內側，準備往外跑出（+Z 方向）
  player.position.set(arcadePos.x, 0, arcadePos.z + arcadeD / 2 - 0.5);
  player.rotation.y = 0;
  doorTargetAngle = -Math.PI * 0.65;
  handsUpCelebration = true;
  stateTimer = 0;
  mode = 'exiting';
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (data && data.type === 'game-cleared') {
    handleGameCleared(data.score);
  }
});

// ========================
// 12. 角色動作與相機跟隨
// ========================
function animateLimbs(isMoving, dt, speedMultiplier = 1) {
  if (handsUpCelebration) {
    // 舉起雙手歡呼
    leftArmPivot.rotation.x = -Math.PI * 0.85;
    rightArmPivot.rotation.x = -Math.PI * 0.85;
    leftLegPivot.rotation.x = Math.sin(stateTimer * 18) * 0.45;
    rightLegPivot.rotation.x = -Math.sin(stateTimer * 18) * 0.45;
    return;
  }

  if (isMoving) {
    walkTime += dt * 10 * speedMultiplier;
    const swing = Math.sin(walkTime) * 0.55;
    leftArmPivot.rotation.x = swing;
    rightArmPivot.rotation.x = -swing;
    leftLegPivot.rotation.x = -swing;
    rightLegPivot.rotation.x = swing;
  } else {
    leftArmPivot.rotation.x *= 0.85;
    rightArmPivot.rotation.x *= 0.85;
    leftLegPivot.rotation.x *= 0.85;
    rightLegPivot.rotation.x *= 0.85;
  }
}

function updateCamera(immediate = false) {
  const offset = new THREE.Vector3(0, 5.2, -7.5);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotation.y);
  const targetCamPos = player.position.clone().add(offset);

  if (immediate) {
    camera.position.copy(targetCamPos);
  } else {
    camera.position.lerp(targetCamPos, 0.12);
  }
  camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z);
}

// 初始立即渲染第一幀，避免畫面空白
updateCamera(true);
renderer.render(scene, camera);

// ========================
// 13. 主動畫迴圈
// ========================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // 平滑旋轉電玩店的門
  doorAngle += (doorTargetAngle - doorAngle) * Math.min(dt * 6, 1);
  doorPivot.rotation.y = doorAngle;

  if (mode === 'explore') {
    player.position.y = 0;
    handsUpCelebration = false;

    const moveSpeed = 7.0;
    const turnSpeed = 2.6;

    if (keys.left) player.rotation.y += turnSpeed * dt;
    if (keys.right) player.rotation.y -= turnSpeed * dt;

    let moveDir = 0;
    if (keys.up) moveDir += 1;
    if (keys.down) moveDir -= 1;

    let moved = false;
    if (moveDir !== 0) {
      const forwardX = Math.sin(player.rotation.y) * moveDir * moveSpeed * dt;
      const forwardZ = Math.cos(player.rotation.y) * moveDir * moveSpeed * dt;
      const nextX = player.position.x + forwardX;
      const nextZ = player.position.z + forwardZ;

      if (canMoveTo(nextX, player.position.z)) {
        player.position.x = nextX;
        moved = true;
      }
      if (canMoveTo(player.position.x, nextZ)) {
        player.position.z = nextZ;
        moved = true;
      }
    }

    animateLimbs(moved, dt);
    doorPrompt.style.display = isNearArcadeDoor() ? 'block' : 'none';
  } else if (mode === 'opening') {
    // 門轉開一段時間後，主角自動走進門裡
    stateTimer += dt;
    animateLimbs(false, dt);
    if (stateTimer >= 0.45) {
      mode = 'walkingIn';
      stateTimer = 0;
    }
  } else if (mode === 'walkingIn') {
    // 主角自動走進門裡，同時畫面漸漸變黑
    stateTimer += dt;
    player.position.z -= 4.2 * dt;
    animateLimbs(true, dt, 1.2);
    fadeBlack.style.opacity = String(Math.min(stateTimer / 0.55, 1));

    if (stateTimer >= 0.65) {
      startP5Game();
    }
  } else if (mode === 'exiting') {
    // 主角從門裡往外跑，並跳一下舉起雙手
    stateTimer += dt;
    player.position.z += 5.5 * dt;

    // 跳一下的拋物線高度（0.25s ~ 0.75s 之間跳起）
    if (stateTimer >= 0.25 && stateTimer <= 0.75) {
      const jumpProgress = (stateTimer - 0.25) / 0.5;
      player.position.y = Math.sin(jumpProgress * Math.PI) * 1.1;
    } else {
      player.position.y = 0;
    }

    animateLimbs(true, dt, 1.6);

    // 跑出門口後關上門並恢復自由走動
    if (stateTimer >= 1.0) {
      player.position.y = 0;
      handsUpCelebration = false;
      doorTargetAngle = 0;
      mode = 'explore';
    }
  }

  updateCamera(false);
  renderer.render(scene, camera);
}

// 視窗大小改變時自動更新畫面與相機比例
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
