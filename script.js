const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const instruction = document.getElementById("instruction");
const resetBtn = document.getElementById("resetBtn");

let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

// Messages for the 5 petals in exact order
const MESSAGES = [
  "i love you",
  "ill always need you",
  "my favorite",
  "future husband",
  "my love"
];

// Color palette
const COLORS = {
  stem: "#14532d",
  leaf: "#166534",
  leafLight: "#22c55e",
  petalDark: "#15803d",
  petalMain: "#22c55e",
  petalBright: "#4ade80",
  petalLight: "#86efac",
  petalSoft: "#bbf7d0",
  centerGlow: "#a7f3d0",
  windParticle: "#4ade80"
};

// State: "bud", "blooming", "bloomed", "falling", "done"
let state = "bud"; 
let bloomProgress = 0; // 0 to 1
let swayTime = 0;
let transitionTimer = 0;

// Flower configuration
let flowerX = width / 2;
let flowerY = height * 0.52;
let stemBaseX = width / 2;
let stemBaseY = height;
let flowerScale = Math.min(width, height) * 0.16;

function updateDimensions() {
  flowerX = width / 2;
  flowerY = height * 0.52;
  stemBaseX = width / 2;
  stemBaseY = height;
  flowerScale = Math.min(width, height) * 0.16;
}

// Particle System
class Particle {
  constructor(x, y, type = "sparkle") {
    this.x = x;
    this.y = y;
    this.type = type; // "sparkle", "leaf", "pollen"
    this.vx = (Math.random() - 0.5) * (type === "pollen" ? 4 : 1.5) + (type === "pollen" ? 1.5 : 0.8);
    this.vy = (Math.random() - 0.5) * (type === "pollen" ? 4 : 1.5) - (type === "pollen" ? 1.5 : 0.5);
    this.size = Math.random() * (type === "pollen" ? 3 : 1.8) + 1;
    this.alpha = 1;
    this.life = 1;
    this.decay = 0.008 + Math.random() * 0.015;
    this.color = [COLORS.petalSoft, COLORS.petalLight, COLORS.petalBright, COLORS.centerGlow][Math.floor(Math.random() * 4)];
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.type === "pollen") {
      this.vx += 0.03; // wind carry
      this.vy += 0.01;
    } else {
      this.vx += 0.01;
    }
    this.life -= this.decay;
    this.alpha = Math.max(0, this.life);
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = this.type === "pollen" ? 8 : 4;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

const particles = [];

// Gentle ambient background drift
class WindBreeze {
  constructor() {
    this.reset();
    this.x = Math.random() * width;
  }
  reset() {
    this.x = -20;
    this.y = Math.random() * height;
    this.vx = 0.6 + Math.random() * 1.5;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.size = 0.8 + Math.random() * 1.5;
    this.alpha = 0.15 + Math.random() * 0.35;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x > width + 20) this.reset();
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = COLORS.petalBright;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

const breezeParticles = Array.from({ length: 45 }, () => new WindBreeze());

// Drifting falling petal class
class FallingPetal {
  constructor(index, text, startX, startY, baseAngle) {
    this.index = index;
    this.text = text;
    this.x = startX;
    this.y = startY;
    this.targetX = startX;
    this.targetY = startY;
    
    this.state = "attached"; // "attached", "detaching", "drifting"
    this.detachProgress = 0;
    
    // Wind & drift physics
    this.angle = baseAngle;
    this.targetAngle = baseAngle;
    this.rotSpeed = 0;
    
    this.vx = 0;
    this.vy = 0;
    this.scale = flowerScale * 0.85;
    this.wobble = Math.random() * Math.PI * 2;
    this.wobbleSpeed = 0.03 + Math.random() * 0.03;
    
    this.glowTimer = 0;
    this.trailTimer = 0;
  }

  detach() {
    this.state = "detaching";
    this.vx = -0.5 + Math.random() * 1;
    this.vy = -1.5 - Math.random() * 1.5; // slight pop upwards before falling
  }

  update() {
    if (this.state === "attached") {
      return;
    }

    if (this.state === "detaching") {
      this.detachProgress += 0.03;
      this.x += this.vx;
      this.y += this.vy;
      this.vy += 0.08; // gravity
      this.vx += 0.12; // wind push right
      this.angle += 0.02;

      if (this.detachProgress >= 1) {
        this.state = "drifting";
        this.vx = 1.5 + Math.random() * 1.2;
        this.vy = 0.6 + Math.random() * 0.6;
      }
      
      // Spawn trail sparkles
      if (Math.random() < 0.3) {
        particles.push(new Particle(this.x, this.y, "sparkle"));
      }
    } else if (this.state === "drifting") {
      this.wobble += this.wobbleSpeed;
      
      // Leaf/petal flutter physics: swaying horizontally while drifting down
      const driftWind = 1.4 + Math.sin(this.wobble) * 0.9;
      const fallSpeed = 0.9 + Math.cos(this.wobble * 0.7) * 0.25;
      
      this.vx = driftWind;
      this.vy = fallSpeed;
      
      this.x += this.vx;
      this.y += this.vy;
      this.angle = Math.sin(this.wobble * 0.6) * 0.35 + (this.x * 0.002);

      // Wrap-around or gentle out of frame check
      if (this.x > width + 150 || this.y > height + 100) {
        // Keep gently drifting around bottom/right side or settle near bottom right
        if (this.y > height - 60) {
          this.y = height - 60;
          this.vy = 0;
          this.vx *= 0.8;
        }
      }

      this.trailTimer++;
      if (this.trailTimer % 6 === 0) {
        particles.push(new Particle(this.x, this.y, "sparkle"));
      }
    }
  }

  draw(ctx) {
    if (this.state === "attached") return; // drawn as part of flower

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Glowing aura
    ctx.shadowColor = COLORS.petalBright;
    ctx.shadowBlur = 18;

    // Petal shape
    ctx.fillStyle = COLORS.petalMain;
    
    const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, this.scale);
    grad.addColorStop(0, COLORS.petalLight);
    grad.addColorStop(0.5, COLORS.petalMain);
    grad.addColorStop(1, COLORS.petalDark);
    ctx.fillStyle = grad;

    ctx.beginPath();
    // Beautiful organic teardrop petal shape
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-this.scale * 0.5, -this.scale * 0.4, -this.scale * 0.65, this.scale * 0.5, 0, this.scale * 0.9);
    ctx.bezierCurveTo(this.scale * 0.65, this.scale * 0.5, this.scale * 0.5, -this.scale * 0.4, 0, 0);
    ctx.fill();

    // Delicate vein details
    ctx.strokeStyle = "rgba(187, 247, 208, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, this.scale * 0.75);
    ctx.stroke();

    // Petal highlight rim
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // The handwritten romantic text
    ctx.shadowBlur = 4;
    ctx.shadowColor = "#022c16";
    ctx.fillStyle = "#ffffff";
    ctx.font = "italic 600 13px 'Georgia', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    // Position text along the center of petal body
    ctx.save();
    ctx.translate(0, this.scale * 0.38);
    ctx.fillText(this.text, 0, 0);
    ctx.restore();

    ctx.restore();
  }
}

let fallingPetals = [];
let currentDetachingIndex = -1;
let detachingInterval = 170; // frames between each petal drop

function initPetals() {
  fallingPetals = MESSAGES.map((text, i) => {
    // Distinct starting angle positions around the flower
    const baseAngles = [
      -Math.PI / 2.5,  // Top left
      -Math.PI / 8,    // Top right
      Math.PI / 4,     // Bottom right
      Math.PI / 1.5,   // Bottom
      -Math.PI / 1.4   // Left
    ];
    const offsetAngle = baseAngles[i];
    const px = flowerX + Math.cos(offsetAngle) * (flowerScale * 0.35);
    const py = flowerY + Math.sin(offsetAngle) * (flowerScale * 0.35);
    return new FallingPetal(i, text, px, py, offsetAngle);
  });
}

function triggerBloom() {
  if (state !== "bud") return;
  state = "blooming";
  instruction.classList.add("fade-out");

  // Spawn burst particles
  for (let i = 0; i < 45; i++) {
    particles.push(new Particle(flowerX, flowerY, "pollen"));
  }
}

function startPetalDrop() {
  state = "falling";
  transitionTimer = 0;
  currentDetachingIndex = 0;
  fallingPetals[0].detach();
}

// Reset everything to closed bud state
function resetFlower() {
  state = "bud";
  bloomProgress = 0;
  transitionTimer = 0;
  currentDetachingIndex = -1;
  particles.length = 0;
  initPetals();
  resetBtn.classList.remove("visible");
  instruction.classList.remove("fade-out");
}

initPetals();

// Interaction
window.addEventListener("pointerdown", (e) => {
  if (e.target === resetBtn) return;
  if (state === "bud") {
    triggerBloom();
  }
});

resetBtn.addEventListener("click", resetFlower);

// Main Draw & Update function
function loop() {
  ctx.clearRect(0, 0, width, height);
  swayTime += 0.015;

  // 1. Draw ambient breeze
  for (const b of breezeParticles) {
    b.update();
    b.draw(ctx);
  }

  // 2. Update and draw particles
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    if (particles[i].alpha <= 0) {
      particles.splice(i, 1);
    } else {
      particles[i].draw(ctx);
    }
  }

  // Stem natural wind sway calculation
  const swayOffset = Math.sin(swayTime) * 12;
  const currentFlowerX = flowerX + swayOffset * (state === "bud" ? 0.6 : 0.4);
  const currentFlowerY = flowerY + Math.cos(swayTime * 0.8) * 3;

  // 3. Draw Stem & Leaves
  ctx.save();
  ctx.strokeStyle = COLORS.stem;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(5, 46, 22, 0.5)";
  ctx.shadowBlur = 6;
  
  ctx.beginPath();
  ctx.moveTo(stemBaseX, stemBaseY);
  // Quadratic curve towards flower center
  ctx.quadraticCurveTo(
    (stemBaseX + currentFlowerX) / 2 - swayOffset * 0.5,
    (stemBaseY + currentFlowerY) / 2,
    currentFlowerX,
    currentFlowerY + flowerScale * 0.2
  );
  ctx.stroke();

  // Draw natural leaves attached to stem
  const midY = (stemBaseY + currentFlowerY) / 2;
  const midX = (stemBaseX + currentFlowerX) / 2 - swayOffset * 0.25;

  // Leaf Left
  ctx.save();
  ctx.translate(midX - 15, midY + 30);
  ctx.rotate(-0.5 + Math.sin(swayTime) * 0.05);
  ctx.fillStyle = COLORS.leaf;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.leafLight;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Leaf Right
  ctx.save();
  ctx.translate(midX + 18, midY - 10);
  ctx.rotate(0.4 + Math.sin(swayTime * 1.1) * 0.05);
  ctx.fillStyle = COLORS.leaf;
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.leafLight;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // 4. State Management (Blooming / Dropping)
  if (state === "blooming") {
    bloomProgress += 0.012;
    if (bloomProgress >= 1) {
      bloomProgress = 1;
      state = "bloomed";
      transitionTimer = 0;
    }
    // Pollen sparkles during unfurl
    if (Math.random() < 0.2) {
      particles.push(new Particle(currentFlowerX, currentFlowerY, "sparkle"));
    }
  } else if (state === "bloomed") {
    transitionTimer++;
    if (transitionTimer > 80) { // stay open for a brief romantic moment
      startPetalDrop();
    }
  } else if (state === "falling") {
    transitionTimer++;
    if (transitionTimer >= detachingInterval) {
      transitionTimer = 0;
      currentDetachingIndex++;
      if (currentDetachingIndex < fallingPetals.length) {
        fallingPetals[currentDetachingIndex].detach();
      } else {
        state = "done";
        setTimeout(() => {
          resetBtn.classList.add("visible");
        }, 1200);
      }
    }
  }

  // 5. Draw Flower Bud / Petals
  ctx.save();
  ctx.translate(currentFlowerX, currentFlowerY);

  if (state === "bud") {
    // Unopened green flower bud
    const budW = flowerScale * 0.42 + Math.sin(swayTime * 1.5) * 1;
    const budH = flowerScale * 0.72;

    ctx.save();
    ctx.shadowColor = COLORS.petalBright;
    ctx.shadowBlur = 14;

    // Bud Sepals (outer casing)
    ctx.fillStyle = COLORS.petalDark;
    ctx.beginPath();
    ctx.moveTo(0, budH * 0.4);
    ctx.bezierCurveTo(-budW * 1.2, budH * 0.1, -budW * 0.8, -budH * 0.8, 0, -budH);
    ctx.bezierCurveTo(budW * 0.8, -budH * 0.8, budW * 1.2, budH * 0.1, 0, budH * 0.4);
    ctx.fill();

    // Interior petal layers peeking through
    ctx.fillStyle = COLORS.petalMain;
    ctx.beginPath();
    ctx.moveTo(0, budH * 0.2);
    ctx.quadraticCurveTo(-budW * 0.6, -budH * 0.3, 0, -budH * 0.9);
    ctx.quadraticCurveTo(budW * 0.6, -budH * 0.3, 0, budH * 0.2);
    ctx.fill();

    // Bud front overlapping green sepals
    ctx.fillStyle = COLORS.leaf;
    ctx.beginPath();
    ctx.moveTo(-budW * 0.4, budH * 0.4);
    ctx.quadraticCurveTo(-budW * 0.8, 0, -budW * 0.1, -budH * 0.6);
    ctx.quadraticCurveTo(-budW * 0.3, budH * 0.2, -budW * 0.4, budH * 0.4);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(budW * 0.4, budH * 0.4);
    ctx.quadraticCurveTo(budW * 0.8, 0, budW * 0.1, -budH * 0.6);
    ctx.quadraticCurveTo(budW * 0.3, budH * 0.2, budW * 0.4, budH * 0.4);
    ctx.fill();

    ctx.restore();
  } 
  else {
    // Blooming / Bloomed / Falling state
    const pScale = flowerScale * bloomProgress;

    // Base glowing back-plate
    ctx.save();
    ctx.globalAlpha = bloomProgress * 0.6;
    ctx.shadowColor = COLORS.petalBright;
    ctx.shadowBlur = 25 * bloomProgress;
    ctx.fillStyle = COLORS.centerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, pScale * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Outer sepals
    ctx.fillStyle = COLORS.petalDark;
    for (let i = 0; i < 5; i++) {
      const angle = (i * (Math.PI * 2)) / 5 + swayTime * 0.05;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-pScale * 0.5, -pScale * 0.4, -pScale * 0.4, -pScale * 1.1, 0, -pScale * 1.25);
      ctx.bezierCurveTo(pScale * 0.4, -pScale * 1.1, pScale * 0.5, -pScale * 0.4, 0, 0);
      ctx.fill();
      ctx.restore();
    }

    // Main 5 blooming petals (only draw if still attached!)
    for (let i = 0; i < 5; i++) {
      const petalObj = fallingPetals[i];
      if (petalObj.state !== "attached") continue; // it's flying on its own now!

      const angle = (i * (Math.PI * 2)) / 5 + swayTime * 0.02;
      ctx.save();
      ctx.rotate(angle);

      const petalGrad = ctx.createRadialGradient(0, 0, 5, 0, -pScale * 0.4, pScale * 1.1);
      petalGrad.addColorStop(0, COLORS.petalSoft);
      petalGrad.addColorStop(0.3, COLORS.petalLight);
      petalGrad.addColorStop(0.7, COLORS.petalMain);
      petalGrad.addColorStop(1, COLORS.petalDark);

      ctx.fillStyle = petalGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-pScale * 0.6, -pScale * 0.35, -pScale * 0.65, -pScale * 1.0, 0, -pScale * 1.2);
      ctx.bezierCurveTo(pScale * 0.65, -pScale * 1.0, pScale * 0.6, -pScale * 0.35, 0, 0);
      ctx.fill();

      // Veins
      ctx.strokeStyle = "rgba(187, 247, 208, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -pScale * 0.95);
      ctx.stroke();

      ctx.restore();
    }

    // Glowing core center (stamen / pistil)
    ctx.save();
    const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, pScale * 0.35);
    coreGrad.addColorStop(0, "#ffffff");
    coreGrad.addColorStop(0.3, COLORS.centerGlow);
    coreGrad.addColorStop(0.7, COLORS.petalBright);
    coreGrad.addColorStop(1, "rgba(21, 128, 61, 0)");

    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, pScale * 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Little glowing dots/stamen
    ctx.fillStyle = "#ffffff";
    for (let s = 0; s < 12; s++) {
      const sAngle = (s * Math.PI * 2) / 12 + swayTime * 0.1;
      const sRadius = pScale * (0.12 + Math.sin(swayTime + s) * 0.02);
      const sx = Math.cos(sAngle) * sRadius;
      const sy = Math.sin(sAngle) * sRadius;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();

  // 6. Draw falling petals drifting freely across the canvas
  for (const petal of fallingPetals) {
    petal.update();
    petal.draw(ctx);
  }

  requestAnimationFrame(loop);
}

// Start animation loop
requestAnimationFrame(loop);

// Update sizing dynamically on resize
window.addEventListener("resize", () => {
  updateDimensions();
  // Adjust attached petal start anchor positions
  fallingPetals.forEach((petal, i) => {
    if (petal.state === "attached") {
      const baseAngles = [
        -Math.PI / 2.5,
        -Math.PI / 8,
        Math.PI / 4,
        Math.PI / 1.5,
        -Math.PI / 1.4
      ];
      const offsetAngle = baseAngles[i];
      petal.x = flowerX + Math.cos(offsetAngle) * (flowerScale * 0.35);
      petal.y = flowerY + Math.sin(offsetAngle) * (flowerScale * 0.35);
      petal.scale = flowerScale * 0.85;
    }
  });
});

