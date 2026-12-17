---
title: 程式設計與實習（一）：小鎮電玩店（三小時實作）　作業筆記

---


# 程式設計與實習（一）：小鎮電玩店（三小時實作）　作業筆記

:::info
🌐 **作品網站（可直接執行）**：https://joanna960.github.io/20261217/
📦 **程式碼壓縮檔下載**：https://joanna960.github.io/20261217/%E7%B9%B3%E4%BA%A4/%E5%B0%8F%E9%8E%AE%E9%9B%BB%E7%8E%A9%E5%BA%97_20261217/%E5%B0%8F%E9%8E%AE%E9%9B%BB%E7%8E%A9%E5%BA%97_20261217_%E7%A8%8B%E5%BC%8F%E7%A2%BC.zip
💻 **GitHub 原始碼**：https://github.com/Joanna960/20261217
📝 **HackMD 筆記**：https://hackmd.io/@ppppap/r1rXWGb-7l
:::

## 詢問AI_1

> 需求卡｜結果：成功｜2026/12/17 14:38:21

:::success
```tex!
【角色】你是熟悉 three.js 和網頁遊戲的程式老師，請用大一同學聽得懂的話說明你做了什麼
【本專案需求書】
1. 用 three.js 做一塊 3D 小鎮街區：有道路、至少 3 棟房子和一些樹，其中一棟是「電玩店」，招牌要看得出是電玩店。
2. 主角可以在小鎮裡走動，走路時手腳會擺動，相機跟在主角後面；主角不能穿過房子，也不能走出小鎮。
3. 主角靠近電玩店門口時，畫面提示可以開門；開門時門要真的轉開，主角再走進去。
4. 進到店裡後，畫面換成 game 資料夾的 p5.js 電動玩具遊戲（角色闖關測驗）。
5. 在遊戲裡答完三位關主的題目、走到遊戲最右邊的「出口」，就回到 three.js 小鎮。
6. 回到小鎮時，主角從電玩店的門跑出來，畫面上顯示闖關完成和得分。
7. 手機上也能玩：要有方向按鈕和開門按鈕。
8. 每段程式都有中文註解，最後放上 GitHub Pages。
【目標】依照本專案需求書，做出一個 3D 小鎮網頁：主角可以走進電玩店玩 p5.js 遊戲，闖關完成後從店裡跑出來
【內容】40×40 草地、十字道路、多棟顏色不同的房子（方塊加四角錐屋頂，多邊形方塊，圓形也可以）、8 棵樹；電玩店是深紫色大房子，屋頂招牌用 CanvasTexture 寫「GAME 電玩店」（霓虹粉紅字）；主角用方塊身體、球形頭、圓柱手腳組成，戴紅色帽子；遊戲在 game/index.html
【限制】three.js 用 lib/three.module.js（在 index.html 用 importmap 設定 "three"），不要用 CDN，也不要載入外部模型、圖片或字型；3D 物件全部用 three.js 內建幾何組合；game 資料夾不要修改；請給我完整的檔案內容並註明檔名，每一段程式都加中文註解
【驗收條件】
1. 當我開啟網頁，應該看到小鎮、電玩店招牌和主角
2. 當我按住 ↑，應該看到主角往前走、手腳擺動，撞到房子會停住
3. 當我走到電玩店門口按 E，應該看到門轉開、主角走進去，接著出現 p5.js 遊戲
4. 當我在遊戲裡答完題、走到出口，應該看到回到小鎮、主角從門裡跑出來，上方顯示得分
5. 當我用 F12 切換成手機模式，應該看到方向按鈕和 E 按鈕可以用

【回覆方式】
請提供修改後「完整」的檔案內容（不要只給片段），並註明檔名；最後用繁體中文三行以內說明你改了什麼。
```
:::

## 詢問後_程式碼_1
::::spoiler 按下顯示_程式碼_1
:::info
**code.html**
```html=
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>3D 小鎮與電玩店冒險</title>
  <!-- 設定 importmap，讓 main.js 可以直接 import "three"，不使用外部 CDN -->
  <script type="importmap">
    {
      "imports": {
        "three": "./lib/three.module.js"
      }
    }
  </script>
  <style>
    /* 重設邊距與防止手機滑動 */
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #87ceeb;
      font-family: "Microsoft JhengHei", "PingFang TC", sans-serif;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }

    /* 3D 畫布容器 */
    #scene-container {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* 左上角操作提示與得分面板 */
    #hud {
      position: fixed;
      top: 12px;
      left: 12px;
      background: rgba(0, 0, 0, 0.55);
      color: #ffffff;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 14px;
      line-height: 1.5;
      pointer-events: none;
      z-index: 10;
    }

    /* 闖關完成後的得分橫幅 */
    #score-banner {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #2d1b4e, #ff2e93);
      color: #ffffff;
      padding: 12px 24px;
      border-radius: 999px;
      font-size: 18px;
      font-weight: bold;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      display: none;
      z-index: 20;
      text-align: center;
      white-space: nowrap;
    }

    /* 靠近電玩店門口的互動提示 */
    #door-prompt {
      position: fixed;
      bottom: 130px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(34, 10, 56, 0.88);
      color: #ff79c6;
      border: 2px solid #ff2e93;
      padding: 10px 20px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: bold;
      display: none;
      z-index: 15;
      pointer-events: none;
      box-shadow: 0 0 12px rgba(255, 46, 147, 0.5);
    }

    /* 內嵌 p5.js 遊戲的 iframe 覆蓋層（預設隱藏） */
    #game-overlay {
      position: fixed;
      inset: 0;
      background: #000000;
      display: none;
      z-index: 100;
    }

    #game-frame {
      width: 100%;
      height: 100%;
      border: none;
      display: block;
    }

    /* 手機與觸控裝置使用的虛擬按鈕區 */
    #mobile-controls {
      position: fixed;
      bottom: 18px;
      left: 18px;
      right: 18px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      pointer-events: none;
      z-index: 30;
    }

    /* 十字方向鍵排列 */
    .dpad {
      display: grid;
      grid-template-columns: repeat(3, 52px);
      grid-template-rows: repeat(3, 52px);
      gap: 6px;
      pointer-events: auto;
    }

    .ctrl-btn {
      width: 52px;
      height: 52px;
      border: 2px solid rgba(255, 255, 255, 0.75);
      border-radius: 12px;
      background: rgba(0, 0, 0, 0.45);
      color: #ffffff;
      font-size: 20px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
      cursor: pointer;
    }

    .ctrl-btn:active,
    .ctrl-btn.active {
      background: rgba(255, 46, 147, 0.75);
      border-color: #ffffff;
    }

    /* 方向鍵在網格中的位置 */
    #btn-up { grid-column: 2; grid-row: 1; }
    #btn-left { grid-column: 1; grid-row: 2; }
    #btn-down { grid-column: 2; grid-row: 3; }
    #btn-right { grid-column: 3; grid-row: 2; }

    /* 右下角 E 開門互動鍵 */
    #btn-action {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      font-size: 22px;
      background: rgba(110, 20, 120, 0.72);
      border: 3px solid #ff79c6;
      pointer-events: auto;
    }
  </style>
</head>
<body>
  <!-- 3D 場景渲染區 -->
  <div id="scene-container"></div>

  <!-- 左上角操作說明 -->
  <div id="hud">
    <div><strong>3D 小鎮冒險</strong></div>
    <div>移動：方向鍵 ↑↓←→ 或 WASD</div>
    <div>互動：靠近電玩店按 <strong>E</strong> 開門</div>
  </div>

  <!-- 闖關完成得分顯示 -->
  <div id="score-banner"></div>

  <!-- 門口開門提示 -->
  <div id="door-prompt">按 E 開門進入「GAME 電玩店」</div>

  <!-- 手機虛擬按鈕（桌面 F12 切換手機模式即可操作） -->
  <div id="mobile-controls">
    <div class="dpad">
      <button id="btn-up" class="ctrl-btn" aria-label="前進">↑</button>
      <button id="btn-left" class="ctrl-btn" aria-label="左轉">←</button>
      <button id="btn-down" class="ctrl-btn" aria-label="後退">↓</button>
      <button id="btn-right" class="ctrl-btn" aria-label="右轉">→</button>
    </div>
    <button id="btn-action" class="ctrl-btn" aria-label="開門">E</button>
  </div>

  <!-- p5.js 遊戲切換層 -->
  <div id="game-overlay">
    <iframe id="game-frame" title="電玩店 p5.js 遊戲"></iframe>
  </div>

  <!-- 主程式 -->
  <script type="module" src="./main.js"></script>
</body>
</html>
```
:::
:::info
**index.html**
```html=
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>3D 小鎮與電玩店冒險</title>
  <!-- 設定 importmap，讓 main.js 可以直接 import "three"，不使用外部 CDN -->
  <script type="importmap">
    {
      "imports": {
        "three": "./lib/three.module.js"
      }
    }
  </script>
  <style>
    /* 重設邊距與防止手機滑動 */
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #87ceeb;
      font-family: "Microsoft JhengHei", "PingFang TC", sans-serif;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }

    /* 3D 畫布容器 */
    #scene-container {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      z-index: 1;
    }

    /* 若有 JS 錯誤，直接顯示在畫面上方便排查 */
    #error-box {
      position: fixed;
      bottom: 100px;
      left: 12px;
      right: 12px;
      background: rgba(160, 0, 30, 0.9);
      color: #ffffff;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 13px;
      display: none;
      z-index: 200;
      white-space: pre-wrap;
      word-break: break-all;
    }

    /* 左上角操作提示面板 */
    #hud {
      position: fixed;
      top: 12px;
      left: 12px;
      background: rgba(0, 0, 0, 0.55);
      color: #ffffff;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 14px;
      line-height: 1.5;
      pointer-events: none;
      z-index: 10;
    }

    /* 闖關完成後的得分橫幅 */
    #score-banner {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #2d1b4e, #ff2e93);
      color: #ffffff;
      padding: 12px 24px;
      border-radius: 999px;
      font-size: 18px;
      font-weight: bold;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      display: none;
      z-index: 20;
      text-align: center;
      white-space: nowrap;
    }

    /* 靠近電玩店門口的互動提示 */
    #door-prompt {
      position: fixed;
      bottom: 130px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(34, 10, 56, 0.88);
      color: #ff79c6;
      border: 2px solid #ff2e93;
      padding: 10px 20px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: bold;
      display: none;
      z-index: 15;
      pointer-events: none;
      box-shadow: 0 0 12px rgba(255, 46, 147, 0.5);
    }

    /* 內嵌 p5.js 遊戲的 iframe 覆蓋層（預設隱藏） */
    #game-overlay {
      position: fixed;
      inset: 0;
      background: #000000;
      display: none;
      z-index: 100;
    }

    #game-frame {
      width: 100%;
      height: 100%;
      border: none;
      display: block;
    }

    /* 手機與觸控裝置使用的虛擬按鈕區 */
    #mobile-controls {
      position: fixed;
      bottom: 18px;
      left: 18px;
      right: 18px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      pointer-events: none;
      z-index: 30;
    }

    /* 十字方向鍵排列 */
    .dpad {
      display: grid;
      grid-template-columns: repeat(3, 52px);
      grid-template-rows: repeat(3, 52px);
      gap: 6px;
      pointer-events: auto;
    }

    .ctrl-btn {
      width: 52px;
      height: 52px;
      border: 2px solid rgba(255, 255, 255, 0.75);
      border-radius: 12px;
      background: rgba(0, 0, 0, 0.45);
      color: #ffffff;
      font-size: 20px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
      cursor: pointer;
    }

    .ctrl-btn:active,
    .ctrl-btn.active {
      background: rgba(255, 46, 147, 0.75);
      border-color: #ffffff;
    }

    /* 方向鍵在網格中的位置 */
    #btn-up { grid-column: 2; grid-row: 1; }
    #btn-left { grid-column: 1; grid-row: 2; }
    #btn-down { grid-column: 2; grid-row: 3; }
    #btn-right { grid-column: 3; grid-row: 2; }

    /* 右下角 E 開門互動鍵 */
    #btn-action {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      font-size: 22px;
      background: rgba(110, 20, 120, 0.72);
      border: 3px solid #ff79c6;
      pointer-events: auto;
    }
  </style>
</head>
<body>
  <!-- 3D 場景渲染區 -->
  <div id="scene-container"></div>

  <!-- 錯誤訊息顯示區 -->
  <div id="error-box"></div>

  <!-- 左上角操作說明 -->
  <div id="hud">
    <div><strong>3D 小鎮冒險</strong></div>
    <div>移動：方向鍵 ↑↓←→ 或 WASD</div>
    <div>互動：靠近電玩店按 <strong>E</strong> 開門</div>
  </div>

  <!-- 闖關完成得分顯示 -->
  <div id="score-banner"></div>

  <!-- 門口開門提示 -->
  <div id="door-prompt">按 E 開門進入「GAME 電玩店」</div>

  <!-- 手機虛擬按鈕（桌面 F12 切換手機模式即可操作） -->
  <div id="mobile-controls">
    <div class="dpad">
      <button id="btn-up" class="ctrl-btn" aria-label="前進">↑</button>
      <button id="btn-left" class="ctrl-btn" aria-label="左轉">←</button>
      <button id="btn-down" class="ctrl-btn" aria-label="後退">↓</button>
      <button id="btn-right" class="ctrl-btn" aria-label="右轉">→</button>
    </div>
    <button id="btn-action" class="ctrl-btn" aria-label="開門">E</button>
  </div>

  <!-- p5.js 遊戲切換層 -->
  <div id="game-overlay">
    <iframe id="game-frame" title="電玩店 p5.js 遊戲"></iframe>
  </div>

  <!-- 主程式 -->
  <script type="module" src="./main.js"></script>
</body>
</html>
```
:::
:::info
**main.js**
```javascript=
// 取得錯誤顯示框，若發生模組載入或執行錯誤可直接看到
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
const gameOverlay = document.getElementById('game-overlay');
const gameFrame = document.getElementById('game-frame');

// ========================
// 2. 建立場景、相機、渲染器
// ========================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // 天空藍背景
scene.fog = new THREE.Fog(0x87ceeb, 40, 95); // 遠方微微起霧，增加景深

// 透視相機（視野角度 60 度）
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
renderer.shadowMap.enabled = true; // 開啟陰影
container.appendChild(renderer.domElement);

// ========================
// 3. 加入燈光（環境光 + 太陽光）
// ========================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfff5e4, 0.9);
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
// 4. 儲存碰撞盒的陣列
// ========================
// 每個物件存 { minX, maxX, minZ, maxZ }，用來判斷主角不能穿過房子與樹
const colliders = [];

// 幫物件新增一個 XZ 平面的簡易碰撞盒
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
const groundBoundary = groundSize / 2 - 1.2; // 主角活動邊界（不能走出小鎮）

// 草地
const grassGeo = new THREE.PlaneGeometry(groundSize, groundSize);
const grassMat = new THREE.MeshStandardMaterial({ color: 0x6abf69 });
const grass = new THREE.Mesh(grassGeo, grassMat);
grass.rotation.x = -Math.PI / 2;
grass.receiveShadow = true;
scene.add(grass);

// 道路材質（深灰色柏油）
const roadMat = new THREE.MeshStandardMaterial({ color: 0x4a4e54 });

// 東西向道路
const roadH = new THREE.Mesh(new THREE.BoxGeometry(groundSize, 0.06, 5), roadMat);
roadH.position.set(0, 0.03, 0);
roadH.receiveShadow = true;
scene.add(roadH);

// 南北向道路
const roadV = new THREE.Mesh(new THREE.BoxGeometry(5, 0.06, groundSize), roadMat);
roadV.position.set(0, 0.03, 0);
roadV.receiveShadow = true;
scene.add(roadV);

// 道路白色虛線標線
const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
for (let i = -18; i <= 18; i += 4) {
  if (Math.abs(i) < 3) continue; // 十字路口中央不畫線
  const stripeH = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.25), stripeMat);
  stripeH.position.set(i, 0.04, 0);
  scene.add(stripeH);

  const stripeV = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 2), stripeMat);
  stripeV.position.set(0, 0.04, i);
  scene.add(stripeV);
}

// ========================
// 6. 用 CanvasTexture 製作霓虹招牌貼圖
// ========================
function createGameSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  // 深紫色背景
  ctx.fillStyle = '#1b0b2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 霓虹粉紅外框
  ctx.strokeStyle = '#ff2e93';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // 霓虹粉紅文字
  ctx.font = 'bold 64px "Microsoft JhengHei", "PingFang TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff2e93';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ff66b2';
  ctx.fillText('GAME 電玩店', canvas.width / 2, canvas.height / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// ========================
// 7. 建立一般房子與「GAME 電玩店」
// ========================
// 函式：建立一般方塊房子 + 四角錐屋頂
function createHouse(x, z, wallColor, roofColor, w = 5.5, h = 4, d = 5.5, rotationY = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;

  // 房子主體
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: wallColor })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 四角錐屋頂（ConeGeometry 的徑向分段設為 4 就是四角錐）
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.8, 4),
    new THREE.MeshStandardMaterial({ color: roofColor })
  );
  roof.position.y = h + 1.4;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  // 裝飾門
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21 })
  );
  door.position.set(0, 1, d / 2 + 0.05);
  group.add(door);

  // 裝飾窗戶
  const winMat = new THREE.MeshStandardMaterial({ color: 0xcbe9ff });
  const winL = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.12), winMat);
  winL.position.set(-1.4, 2.4, d / 2 + 0.05);
  group.add(winL);

  const winR = winL.clone();
  winR.position.x = 1.4;
  group.add(winR);

  scene.add(group);
  addCollider(x, z, w, d, 0.45);
}

// 放置 3 棟不同顏色的一般房子
createHouse(-11, 10, 0xf7d794, 0xe15f41, 5.5, 4, 5.5, Math.PI / 2); // 黃牆紅頂（左前）
createHouse(11, -10, 0x778beb, 0x303952, 6, 4.5, 5.5, -Math.PI / 2); // 藍牆深灰頂（右後）
createHouse(11, 10, 0xf8a5c2, 0x596275, 5.5, 3.8, 6, 0);            // 粉牆灰頂（右前）

// 額外放一棟圓柱形特色小屋，讓小鎮更豐富
const roundHouse = new THREE.Group();
roundHouse.position.set(-12, 0, -16);
const roundBody = new THREE.Mesh(
  new THREE.CylinderGeometry(2.6, 2.6, 3.6, 16),
  new THREE.MeshStandardMaterial({ color: 0x78e08f })
);
roundBody.position.y = 1.8;
roundBody.castShadow = true;
roundHouse.add(roundBody);
const roundRoof = new THREE.Mesh(
  new THREE.ConeGeometry(3.1, 2.4, 16),
  new THREE.MeshStandardMaterial({ color: 0x079992 })
);
roundRoof.position.y = 4.8;
roundRoof.castShadow = true;
roundHouse.add(roundRoof);
scene.add(roundHouse);
addCollider(-12, -16, 5.2, 5.2, 0.35);

// --- 建立深紫色大房子「GAME 電玩店」 ---
const arcadePos = new THREE.Vector3(-9.5, 0, -7.5);
const arcadeW = 8;
const arcadeH = 6;
const arcadeD = 6.5;

const arcadeGroup = new THREE.Group();
arcadeGroup.position.copy(arcadePos);

// 主建築（深紫色）
const arcadeBody = new THREE.Mesh(
  new THREE.BoxGeometry(arcadeW, arcadeH, arcadeD),
  new THREE.MeshStandardMaterial({ color: 0x321450 })
);
arcadeBody.position.y = arcadeH / 2;
arcadeBody.castShadow = true;
arcadeBody.receiveShadow = true;
arcadeGroup.add(arcadeBody);

// 屋頂裝飾邊框（霓虹紫紅）
const arcadeTrim = new THREE.Mesh(
  new THREE.BoxGeometry(arcadeW + 0.4, 0.5, arcadeD + 0.4),
  new THREE.MeshStandardMaterial({ color: 0xff2e93, emissive: 0x550022 })
);
arcadeTrim.position.y = arcadeH + 0.25;
arcadeGroup.add(arcadeTrim);

// 屋頂大型招牌（底板 + 前後雙面貼圖平面，避免單一材質陣列相容問題）
const signTex = createGameSignTexture();
const signBase = new THREE.Mesh(
  new THREE.BoxGeometry(7.2, 2.3, 0.3),
  new THREE.MeshStandardMaterial({ color: 0x1b0b2e })
);
signBase.position.set(0, arcadeH + 1.65, arcadeD / 2 - 0.3);
arcadeGroup.add(signBase);

const signFaceMat = new THREE.MeshBasicMaterial({ map: signTex });
const signFront = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.15), signFaceMat);
signFront.position.set(0, arcadeH + 1.65, arcadeD / 2 - 0.13);
arcadeGroup.add(signFront);

const signBack = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.15), signFaceMat);
signBack.position.set(0, arcadeH + 1.65, arcadeD / 2 - 0.47);
signBack.rotation.y = Math.PI;
arcadeGroup.add(signBack);

// 門口黑色門框內部（門打開後看起來是暗暗的店內入口）
const doorwayInner = new THREE.Mesh(
  new THREE.BoxGeometry(2.0, 3.0, 0.2),
  new THREE.MeshStandardMaterial({ color: 0x0b0514 })
);
doorwayInner.position.set(0, 1.5, arcadeD / 2 - 0.05);
arcadeGroup.add(doorwayInner);

// 建立「會轉開的門」：用一個樞紐 Group 放在門的左邊緣，旋轉時門就會像真的鉸鏈一樣打開
const doorPivot = new THREE.Group();
doorPivot.position.set(-1.0, 0, arcadeD / 2 + 0.06);

const doorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(2.0, 3.0, 0.16),
  new THREE.MeshStandardMaterial({ color: 0xff2e93 })
);
doorMesh.position.set(1.0, 1.5, 0);
doorPivot.add(doorMesh);

// 門把
const handle = new THREE.Mesh(
  new THREE.SphereGeometry(0.14, 10, 10),
  new THREE.MeshStandardMaterial({ color: 0xffd700 })
);
handle.position.set(1.7, 1.4, 0.14);
doorPivot.add(handle);

arcadeGroup.add(doorPivot);
scene.add(arcadeGroup);

// 電玩店的碰撞盒
addCollider(arcadePos.x, arcadePos.z, arcadeW, arcadeD, 0.45);

// 電玩店門口互動點（在門前 +Z 方向）
const doorWorldPos = new THREE.Vector3(arcadePos.x, 0, arcadePos.z + arcadeD / 2 + 1.4);

// ========================
// 8. 建立 8 棵樹
// ========================
function createTree(x, z) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  // 樹幹（棕色圓柱）
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.45, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x8d5524 })
  );
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  tree.add(trunk);

  // 樹葉（綠色圓錐組合）
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71 });
  const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.6, 8), leafMat);
  leaf1.position.y = 3.0;
  leaf1.castShadow = true;
  tree.add(leaf1);

  const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.2, 8), leafMat);
  leaf2.position.y = 4.2;
  leaf2.castShadow = true;
  tree.add(leaf2);

  scene.add(tree);
  addCollider(x, z, 0.9, 0.9, 0.35);
}

// 8 棵樹的座標（避開道路與房子）
const treeCoords = [
  [-16, 4.5],
  [-5, 16],
  [5, 16],
  [16, 4.5],
  [16, -4.5],
  [5, -16],
  [-5, -16],
  [-16, -4.5],
];
treeCoords.forEach(([x, z]) => createTree(x, z));

// ========================
// 9. 建立主角（方塊身體、球形頭、圓柱手腳、紅帽子）
// ========================
const player = new THREE.Group();
// 主角初始位置在十字路口稍微偏前，朝向 +Z 或 -Z 皆可，先放在 (0, 0, 5)
player.position.set(0, 0, 5);

// 身體（方塊）
const bodyMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.9, 1.1, 0.55),
  new THREE.MeshStandardMaterial({ color: 0x3498db })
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

// 眼睛（讓同學更容易分辨主角面向哪裡）
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
eyeL.position.set(-0.15, 2.3, 0.38);
player.add(eyeL);
const eyeR = eyeL.clone();
eyeR.position.x = 0.15;
player.add(eyeR);

// 紅色帽子（帽頂 + 帽簷）
const hatMat = new THREE.MeshStandardMaterial({ color: 0xe74c3c });
const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.35, 16), hatMat);
hatTop.position.y = 2.68;
player.add(hatTop);

const hatBrim = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.55), hatMat);
hatBrim.position.set(0, 2.52, 0.25);
player.add(hatBrim);

// 手臂樞紐（用 Group 把旋轉中心移到肩膀）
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

// 腿部樞紐（用 Group 把旋轉中心移到臀部）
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

let mode = 'explore';
let doorAngle = 0;
let doorTargetAngle = 0;
let walkTime = 0;
let animTimer = 0;

// 鍵盤事件監聽
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'KeyE') tryEnterArcade();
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
  const start = (e) => {
    e.preventDefault();
    keys[keyName] = true;
    btn.classList.add('active');
  };
  const end = (e) => {
    e.preventDefault();
    keys[keyName] = false;
    btn.classList.remove('active');
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointerleave', end);
  btn.addEventListener('pointercancel', end);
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
    tryEnterArcade();
  });
  actionBtn.addEventListener('pointerup', () => actionBtn.classList.remove('active'));
  actionBtn.addEventListener('pointerleave', () => actionBtn.classList.remove('active'));
}

// ========================
// 11. 碰撞檢查與進出電玩店邏輯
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

function isNearArcadeDoor() {
  return player.position.distanceTo(doorWorldPos) < 3.4;
}

function tryEnterArcade() {
  if (mode !== 'explore') return;
  if (!isNearArcadeDoor()) return;

  mode = 'entering';
  doorTargetAngle = -Math.PI * 0.65;
  animTimer = 0;
  doorPrompt.style.display = 'none';
  player.rotation.y = Math.PI;
}

function openP5Game() {
  mode = 'playing';
  gameFrame.src = './game/index.html';
  gameOverlay.style.display = 'block';
}

function returnFromP5Game(scoreText) {
  gameOverlay.style.display = 'none';
  gameFrame.src = 'about:blank';

  player.position.set(arcadePos.x, 0, arcadePos.z + arcadeD / 2 - 0.6);
  player.rotation.y = 0;
  doorTargetAngle = -Math.PI * 0.65;
  animTimer = 0;
  mode = 'exiting';

  scoreBanner.textContent = scoreText
    ? `🎉 闖關完成！${scoreText}`
    : '🎉 闖關完成！成功離開電玩店';
  scoreBanner.style.display = 'block';
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;

  if (
    data.type === 'gameComplete' ||
    data.type === 'GAME_COMPLETE' ||
    data.type === 'exit' ||
    data.status === 'done' ||
    data === 'gameComplete' ||
    data === 'exit'
  ) {
    const score = data.score !== undefined ? `得分：${data.score}` : '';
    returnFromP5Game(score);
  }
});

// ========================
// 12. 角色走路擺動與相機跟隨
// ========================
function animateLimbs(isMoving, dt, speedMultiplier = 1) {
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
  // 相機放在主角後方（-Z）並往上看，這樣主角往 +Z 或轉向時視角直覺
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

// 先立刻定位相機並畫出第一幀，避免第一幀還沒算好相機位置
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
  doorAngle += (doorTargetAngle - doorAngle) * Math.min(dt * 5, 1);
  doorPivot.rotation.y = doorAngle;

  if (mode === 'explore') {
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
  } else if (mode === 'entering') {
    animTimer += dt;
    if (animTimer > 0.45) {
      player.position.z -= 4.2 * dt;
      animateLimbs(true, dt, 1.2);
    }
    if (animTimer > 1.35) {
      openP5Game();
    }
  } else if (mode === 'exiting') {
    animTimer += dt;
    player.position.z += 5.5 * dt;
    animateLimbs(true, dt, 1.6);

    if (animTimer > 0.9) {
      doorTargetAngle = 0;
      mode = 'explore';
    }
  }

  updateCamera(false);
  renderer.render(scene, camera);
}

// 視窗大小改變時自動調整畫面比例
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
```
:::
::::

![貼圖_1]()

---

## 詢問AI_2

> 需求卡｜結果：成功｜2026/12/17 15:09:25

:::success
```tex!
【角色】你是熟悉 three.js 和網頁遊戲的程式老師，請用大一同學聽得懂的話說明你做了什麼
【本專案需求書】
1. 用 three.js 做一塊 3D 小鎮街區：有道路、至少 3 棟房子和一些樹，其中一棟是「電玩店」，招牌要看得出是電玩店。
2. 主角可以在小鎮裡走動，走路時手腳會擺動，相機跟在主角後面；主角不能穿過房子，也不能走出小鎮。
3. 主角靠近電玩店門口時，畫面提示可以開門；開門時門要真的轉開，主角再走進去。
4. 進到店裡後，畫面換成 game 資料夾的 p5.js 電動玩具遊戲（角色闖關測驗）。
5. 在遊戲裡答完三位關主的題目、走到遊戲最右邊的「出口」，就回到 three.js 小鎮。
6. 回到小鎮時，主角從電玩店的門跑出來，畫面上顯示闖關完成和得分。
7. 手機上也能玩：要有方向按鈕和開門按鈕。
8. 每段程式都有中文註解，最後放上 GitHub Pages。
【目標】依照本專案需求書，做出一個 3D 小鎮網頁：主角可以走進所有店面玩 p5.js 遊戲，闖關完成後從店裡跑出來
【使用對象】大一同學與老師，用電腦（鍵盤）和手機（觸控）試玩
【內容】40×40 草地、十字道路、多棟顏色不同的房子（方塊加四角錐屋頂，多邊形方塊，圓形也可以）、多種不同樣子的樹；電玩店是深藍色大房子，屋頂招牌用 CanvasTexture 寫「GAME 電玩店」（霓虹粉紅字）；主角用方塊身體、球形頭、圓柱手腳組成，戴藍色帽子；遊戲在 game/index.html
【版面】網頁全螢幕；相機在主角後上方跟隨；提示文字在畫面下方中央；遊戲用全螢幕 iframe 蓋在 3D 畫面上；過關橫幅在畫面上方中央；手機時左下角放 ↑↓←→ 按鈕、右下角放圓形「E」按鈕，提示文字改放畫面上方，電腦可以用鍵盤上的箭頭移動
【互動】方向鍵或 WASD 走路和轉彎，碰到房子停住；走到店門口 2 公尺內顯示「按 E 開門」；
按 E：門繞著門邊轉開 → 主角自動走進門裡、畫面變黑 → 顯示 game/index.html（載入後讓遊戲取得鍵盤焦點）；
遊戲走到出口時會送出 postMessage 訊息 { type: "game-cleared", score }：收到後關掉遊戲，主角從門裡往外跑、跳一下舉起雙手，上方跳出「闖關完成！得分 n / 3」，然後門關上、可以繼續走
【限制】three.js 用 lib/three.module.js（在 index.html 用 importmap 設定 "three"），不要用 CDN，也不要載入外部模型、圖片或字型；3D 物件全部用 three.js 內建幾何組合；game 資料夾不要修改；請給我完整的檔案內容並註明檔名，每一段程式都加中文註解
【驗收條件】
1. 當我開啟網頁，應該看到小鎮、電玩店招牌和主角
2. 當我按住 ↑，應該看到主角往前走、手腳擺動，撞到房子會停住
3. 當我走到電玩店門口按 E，應該看到門轉開、主角走進去，接著出現 p5.js 遊戲
4. 當我在遊戲裡答完題、走到出口，應該看到回到小鎮、主角從門裡跑出來，上方顯示得分
5. 當我用 F12 切換成手機模式，應該看到方向按鈕和 E 按鈕可以用

【回覆方式】
請提供修改後「完整」的檔案內容（不要只給片段），並註明檔名；最後用繁體中文三行以內說明你改了什麼。
```
:::

## 詢問後_程式碼_2
::::spoiler 按下顯示_程式碼_2
:::info
**index .html**
```html=
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>3D 小鎮與電玩店冒險</title>
  <!-- 設定 importmap，讓 main.js 可以直接 import "three"，不使用任何外部 CDN -->
  <script type="importmap">
    {
      "imports": {
        "three": "./lib/three.module.js"
      }
    }
  </script>
  <style>
    /* 全螢幕重設與防止手機觸控滑動干擾 */
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #87ceeb;
      font-family: "Microsoft JhengHei", "PingFang TC", sans-serif;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }

    /* 3D 全螢幕畫布容器 */
    #scene-container {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      z-index: 1;
    }

    /* 錯誤提示框，方便快速排查程式問題 */
    #error-box {
      position: fixed;
      bottom: 110px;
      left: 12px;
      right: 12px;
      background: rgba(165, 0, 35, 0.92);
      color: #ffffff;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 13px;
      display: none;
      z-index: 250;
      white-space: pre-wrap;
      word-break: break-all;
    }

    /* 左上角簡潔操作說明 */
    #hud {
      position: fixed;
      top: 12px;
      left: 12px;
      background: rgba(0, 0, 0, 0.55);
      color: #ffffff;
      padding: 8px 12px;
      border-radius: 10px;
      font-size: 13px;
      line-height: 1.45;
      pointer-events: none;
      z-index: 10;
    }

    /* 過關橫幅：固定在畫面上方中央 */
    #score-banner {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #0b2559, #ff2e93);
      color: #ffffff;
      padding: 12px 24px;
      border-radius: 999px;
      font-size: 18px;
      font-weight: bold;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      display: none;
      z-index: 35;
      text-align: center;
      white-space: nowrap;
    }

    /* 門口提示文字：預設在畫面下方中央；手機模式改放畫面上方 */
    #door-prompt {
      position: fixed;
      bottom: 36px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(10, 25, 65, 0.9);
      color: #ff79c6;
      border: 2px solid #ff2e93;
      padding: 10px 20px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: bold;
      display: none;
      z-index: 25;
      pointer-events: none;
      box-shadow: 0 0 14px rgba(255, 46, 147, 0.55);
      white-space: nowrap;
    }

    /* 走進門裡時的黑幕過渡層 */
    #fade-black {
      position: fixed;
      inset: 0;
      background: #000000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.35s ease;
      z-index: 80;
    }

    /* 內嵌 p5.js 遊戲的全螢幕 iframe 覆蓋層 */
    #game-overlay {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      background: #000000;
      display: none;
      z-index: 100;
    }

    #game-frame {
      width: 100%;
      height: 100%;
      border: none;
      display: block;
    }

    /* 手機與觸控按鈕區：預設隱藏，手機或 F12 手機模式時顯示 */
    #mobile-controls {
      position: fixed;
      bottom: 18px;
      left: 18px;
      right: 18px;
      display: none;
      justify-content: space-between;
      align-items: flex-end;
      pointer-events: none;
      z-index: 30;
    }

    /* 十字方向鍵排列（左下角） */
    .dpad {
      display: grid;
      grid-template-columns: repeat(3, 54px);
      grid-template-rows: repeat(3, 54px);
      gap: 6px;
      pointer-events: auto;
    }

    .ctrl-btn {
      width: 54px;
      height: 54px;
      border: 2px solid rgba(255, 255, 255, 0.85);
      border-radius: 12px;
      background: rgba(0, 0, 0, 0.52);
      color: #ffffff;
      font-size: 20px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
      cursor: pointer;
    }

    .ctrl-btn:active,
    .ctrl-btn.active {
      background: rgba(255, 46, 147, 0.8);
      border-color: #ffffff;
    }

    /* 方向鍵在網格中的位置 */
    #btn-up { grid-column: 2; grid-row: 1; }
    #btn-left { grid-column: 1; grid-row: 2; }
    #btn-down { grid-column: 2; grid-row: 3; }
    #btn-right { grid-column: 3; grid-row: 2; }

    /* 右下角圓形「E」按鈕 */
    #btn-action {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      font-size: 22px;
      background: rgba(15, 45, 115, 0.82);
      border: 3px solid #ff79c6;
      pointer-events: auto;
    }

    /* 手機模式（寬度小於 900px 或支援觸控且螢幕較窄）：顯示按鈕並將提示文字移到畫面上方 */
    @media (max-width: 900px), (pointer: coarse) {
      #mobile-controls {
        display: flex;
      }
      #door-prompt {
        bottom: auto;
        top: 68px;
      }
    }
  </style>
</head>
<body>
  <!-- 3D 全螢幕渲染區 -->
  <div id="scene-container"></div>

  <!-- 錯誤提示區 -->
  <div id="error-box"></div>

  <!-- 左上角操作說明 -->
  <div id="hud">
    <div><strong>3D 小鎮冒險</strong></div>
    <div>移動：方向鍵 ↑↓←→ 或 WASD</div>
    <div>互動：靠近電玩店按 <strong>E</strong></div>
  </div>

  <!-- 畫面上方中央過關橫幅 -->
  <div id="score-banner"></div>

  <!-- 門口提示文字 -->
  <div id="door-prompt">按 E 開門</div>

  <!-- 走進門裡時變黑的遮罩 -->
  <div id="fade-black"></div>

  <!-- 手機虛擬按鈕（左下方向鍵、右下圓形 E 鍵） -->
  <div id="mobile-controls">
    <div class="dpad">
      <button id="btn-up" class="ctrl-btn" aria-label="向上">↑</button>
      <button id="btn-left" class="ctrl-btn" aria-label="向左">←</button>
      <button id="btn-down" class="ctrl-btn" aria-label="向下">↓</button>
      <button id="btn-right" class="ctrl-btn" aria-label="向右">→</button>
    </div>
    <button id="btn-action" class="ctrl-btn" aria-label="開門">E</button>
  </div>

  <!-- 全螢幕 p5.js 遊戲覆蓋層 -->
  <div id="game-overlay">
    <iframe id="game-frame" title="電玩店 p5.js 遊戲"></iframe>
  </div>

  <!-- 載入主程式 -->
  <script type="module" src="./main.js"></script>
</body>
</html>
```
:::
:::info
**main.js**
```javascript=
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
```
:::
::::

![貼圖_2]()

---


## 作業檢核清單

> 完成 4 / 8 項（打包時間：2026/12/17 15:37:01）

- [x] 有詢問 AI 的筆記紀錄（2 段）
- [ ] 驗收條件全部通過（0 / 5）
- [ ] 筆記有網頁截圖（0 張）
- [ ] 反思三題都寫了（0 / 3）
- [x] GitHub Pages 網址打得開，電腦和手機都能玩　*自行勾選*
- [x] 程式每一段都有中文註解　*自行勾選*
- [x] 筆記裡有每一次詢問 AI 的提示和截圖　*自行勾選*
- [ ] 繳交資料夾已上傳到學校作業區　*自行勾選*
