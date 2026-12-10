"use strict";


const ANNIVERSARY_DATE = "2025-12-11";
const GIRL_NAME = "xiao";
const BOY_NAME = "milo";

const $ = selector => document.querySelector(selector);
const motion = matchMedia("(prefers-reduced-motion: reduce)");

// --- Two-Step Login Gate ---
const loginGate = $("#login-gate");
const gateCard = $(".gate-card");
const bouquetApp = $("#bouquet-app");

const stepDate = $("#step-date");
const dateInput = $("#date-input");
const dateError = $("#date-error");

const stepNames = $("#step-names");
const girlInput = $("#girl-input");
const boyInput = $("#boy-input");
const namesError = $("#names-error");
const backBtn = $("#back-btn");

function triggerShake() {
  gateCard.classList.remove("shake");
  void gateCard.offsetWidth; // restart animation
  gateCard.classList.add("shake");
}

stepDate.addEventListener("submit", event => {
  event.preventDefault();

  if (dateInput.value === ANNIVERSARY_DATE) {
    dateError.hidden = true;
    stepDate.hidden = true;
    stepNames.hidden = false;
    girlInput.focus();
  } else {
    dateError.hidden = false;
    triggerShake();
  }
});

backBtn.addEventListener("click", () => {
  namesError.hidden = true;
  stepNames.hidden = true;
  stepDate.hidden = false;
  dateInput.focus();
});

stepNames.addEventListener("submit", event => {
  event.preventDefault();

  const girl = girlInput.value.trim().toLowerCase();
  const boy = boyInput.value.trim().toLowerCase();

  if (girl === GIRL_NAME && boy === BOY_NAME) {
    namesError.hidden = true;
    loginGate.hidden = true;
    bouquetApp.hidden = false;
    schedule();
  } else {
    namesError.hidden = false;
    triggerShake();
  }
});

// --- Wavy Pink Border on Letter ---
function drawBorder() {
  let path = "M 2 2";

  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const count = dx ? 26 : 32;
    const stepX = dx * 496 / count;
    const stepY = dy * 616 / count;

    for (let i = 0; i < count; i++) {
      const bend = i % 2 ? 4 : -4;
      path += ` q ${stepX / 2 + bend * dy} ${stepY / 2 + bend * dx}
                  ${stepX} ${stepY}`;
    }
  }

  $("#border-path").setAttribute("d", path + " Z");
}

drawBorder();

// --- Floating Background Hearts ---
const sky = $(".sky");

for (let i = 0; i < 32; i++) {
  const heart = document.createElement("i");
  heart.textContent = ["♡", "✧", "♥", "·"][i % 4];
  heart.style.left = `${(i * 37) % 100}%`;
  heart.style.fontSize = `${11 + (i % 5) * 3}px`;
  heart.style.setProperty("--t", `${15 + i % 9}s`);
  heart.style.animationDelay = `-${(i * 7) % 23}s`;
  sky.append(heart);
}

// --- ASCII Bouquet Canvas ---
const canvas = $("#art");
const ctx = canvas.getContext("2d");
const BLOOM_DURATION_MS = 7000;

const flowers = [
  [135, 156, -.42], [204, 102, -.21], [267, 76, .04],
  [326, 140, .23], [390, 109, .42]
];

const petals = [
  [-18, -.64], [-12, -.42], [-6, -.22], [0, 0],
  [6, .22], [12, .42], [18, .64]
];

const colors = [
  "#b65378", "#da7297", "#c95783", "#e285a0",
  "#b94c75", "#e391a9", "#ce6289"
];

const petalRows = ["/\\", "/::\\", "|::|", "|::|", "\\::/", "\\/"];

const fillers = [
  [102, 213, -1, true], [164, 175, -1, false], [225, 147, -1, true],
  [306, 143, 1, false], [362, 209, 1, true], [405, 234, 1, false],
  [123, 253, -1, false]
];

const leaves = [
  [196, 256, -.83, 84], [296, 252, .76, 82], [241, 231, -.25, 72],
  [319, 223, .95, 57], [172, 217, -.76, 52], [281, 230, .28, 57]
];

const folds = [
  [145, 215, 248, 375], [145, 215, 272, 249], [272, 249, 370, 215],
  [370, 215, 278, 375], [248, 375, 278, 375], [272, 249, 252, 337]
];

let cycleStart = performance.now();
let bloomed = false;
let burst = -10000;
let frame = 0;

function glyph(text, x, y, color, size = 10) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.fillText(text, x, y);
}

function line(x, y, endX, endY, color, mark, spacing = 6, size = 10) {
  const count = Math.max(1, Math.ceil(Math.hypot(endX - x, endY - y) / spacing));

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    glyph(mark, x + (endX - x) * t, y + (endY - y) * t, color, size);
  }
}

function leaf(x, y, angle, length) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  for (let j = 0; j < length; j += 5) {
    const width = Math.round(1.6 * Math.sin(Math.PI * j / length));
    glyph("/" + "|".repeat(width) + "\\", 0, -j, "#729171", 8);
  }

  ctx.restore();
}

function sprig(x, y, side, dragon) {
  line(x, y, x + side * 21, y - 82, "#849878", ":");

  for (let j = 1; j <= 8; j++) {
    const t = j / 8;
    const direction = j % 2 ? 1 : -1;
    const branchX = x + side * 21 * t;
    const branchY = y - 82 * t;
    const tip = branchX + direction * (dragon ? 8 : 19) * (1.18 - t * .56);

    line(branchX, branchY, tip, branchY - 8, "#93a080", ".", 4);

    if (dragon) {
      glyph("(_) ", tip, branchY - 9, "#a59799", 11);
      glyph("( )", tip, branchY - 12, "#b6a6a4", 10);
      glyph("*", tip, branchY - 11, "white", 10);
    } else {
      glyph(".*.", tip, branchY - 9, "#b5a4a5", 10);
      glyph("*", tip - 4, branchY - 14, "#958399", 8);
    }
  }
}

function drawFlower(x, y, tilt, progress) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  petals.forEach(([offset, angle], i) => {
    ctx.save();
    ctx.translate(
      offset * (.53 + .53 * progress),
      -Math.sin(i * Math.PI / 6) * 6
    );
    ctx.rotate(angle * (.59 + 1.02 * progress));

    petalRows.forEach((row, j) => {
      glyph(row, 0, -35 + j * 6.6, colors[i], 8.4);
    });

    ctx.restore();
  });

  glyph("\\|/", 0, 5, "#73916c", 13);
  ctx.restore();
}

function drawWrapping() {
  for (let y = 215; y < 376; y += 6) {
    const t = (y - 215) / 161;
    const left = 145 + 103 * t;
    const right = 370 - 92 * t;

    for (let x = left; x < right; x += 7) {
      if (y < 244 - Math.abs(x - 245) * .24) continue;
      const mark = Math.round(x / 7 + y / 6) % 4 === 0 ? "+" : ".";
      glyph(mark, x, y, x < 207 + t * 55 ? "#c19c94" : "#d1aea2", 9);
    }
  }

  for (const [a, b, c, d] of folds) {
    const mark = Math.abs(d - b) < 12 ? "-" : c > a ? "\\" : "/";
    line(a, b, c, d, "#bd978e", mark);
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 32; i++) {
      const angle = i * 2 * Math.PI / 32;
      glyph(
        "o",
        258 + side * (20 + 19 * Math.cos(angle)),
        309 + 10 * Math.sin(angle) - 5 * Math.cos(angle),
        "#b75878", 8
      );
    }

    line(258, 311, 258 + side * 26, 348, "#c16988",
         side < 0 ? "/" : "\\", 4, 12);
  }

  glyph("(@)", 258, 314, "#a74769", 12);
}

function render(now) {
  const bloom = motion.matches
    ? Number(bloomed)
    : (1 - Math.cos(Math.PI * (now - cycleStart) / BLOOM_DURATION_MS)) / 2;

  const scale = Math.min(3, devicePixelRatio || 1) * canvas.clientWidth / 520;
  const width = Math.round(520 * scale);
  const height = Math.round(410 * scale);

  if (width && canvas.width !== width) {
    canvas.width = width;
    canvas.height = height;
  }

  ctx.setTransform(canvas.width / 520, 0, 0, canvas.height / 410, 0, 0);
  ctx.clearRect(0, 0, 520, 410);

  ctx.save();
  ctx.translate(260, 316);
  ctx.rotate(motion.matches ? 0 : .014 * Math.sin(now / 1700));
  ctx.translate(-260, -316);

  for (const [x, y] of flowers) {
    line(x, y, 257, 314, "#6e8c67", x < 245 ? "\\" : "/", 5.5, 11);
  }

  for (const [x, y, side, dragon] of fillers) {
    line(x, y, 257, 314, "#91a184", ".", 5);
    sprig(x, y, side, dragon);
  }

  leaves.forEach(args => leaf(...args));
  drawWrapping();
  flowers.forEach(([x, y, tilt]) => drawFlower(x, y, tilt, bloom));
  ctx.restore();

  const t = (now - burst) / 1750;
  if (t >= 0 && t < 1 && !motion.matches) {
    ctx.globalAlpha = Math.sin(t * Math.PI);

    for (let i = 0; i < 25; i++) {
      glyph(
        i % 2 ? "+" : "*",
        110 + (i * 71) % 300 + Math.sin(i + t * 4) * 12,
        50 + (i * 53) % 150 - t * 33,
        "#d97496", 11
      );
    }

    ctx.globalAlpha = 1;
  }

  frame = 0;
  if (!motion.matches && !document.hidden) schedule();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}

function updateStatus() {
  $(".status").textContent = motion.matches
    ? (bloomed ? "Tulips in bloom" : "Tulips in bud")
    : "Tulips slowly opening and closing";
}

function setBloom(value) {
  bloomed = value;
  if (!value) cycleStart = performance.now();

  document.body.classList.toggle("bloom", value);
  burst = value ? performance.now() : -10000;

  updateStatus();
  schedule();
}

new ResizeObserver(schedule).observe(canvas);
document.addEventListener("visibilitychange", schedule);
motion.addEventListener("change", () => {
  updateStatus();
  schedule();
});

updateStatus();
schedule();

// --- Envelope and Pop-Up Letter Interaction ---
const dialog = $("#letter-dialog");
const envelope = $(".mail");
const paper = $(".opening-paper");
const reset = $(".reset");
const intro = $(".intro");
const initialIntro = intro.textContent;

let phase = "sealed";
let expansion;

function pause(ms) {
  return new Promise(resolve => setTimeout(resolve, motion.matches ? 0 : ms));
}

async function openLetter() {
  if (phase !== "sealed") return;
  phase = "opening";

  envelope.disabled = true;
  envelope.classList.add("open", "extracting");
  reset.hidden = false;
  reset.disabled = true;

  await pause(650);

  const paperBox = paper.getBoundingClientRect();
  envelope.classList.remove("extracting");

  dialog.showModal();
  dialog.scrollTop = 0;

  const cardBox = dialog.getBoundingClientRect();
  const dx = paperBox.left + paperBox.width / 2
           - cardBox.left - cardBox.width / 2;
  const dy = paperBox.top + paperBox.height / 2
           - cardBox.top - cardBox.height / 2;

  const startPose =
    `translate(${dx}px, ${dy}px) ` +
    `scale(${paperBox.width / cardBox.width}, ${paperBox.height / cardBox.height})`;

  expansion = dialog.animate(
    [
      { transform: startPose, opacity: 1 },
      { transform: "none", opacity: 1 }
    ],
    {
      duration: motion.matches ? 0 : 340,
      easing: "cubic-bezier(.2,.75,.2,1)"
    }
  );

  try {
    await expansion.finished;
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  }

  if (phase === "opening") phase = "reading";
}

async function closeLetter() {
  if (!dialog.open || phase === "closing") return;
  phase = "closing";

  const style = getComputedStyle(dialog);
  const start = { transform: style.transform, opacity: style.opacity };
  expansion?.cancel();

  setBloom(true);
  intro.textContent =
    "Reset the bouquet to seal the envelope and read your letter again.";

  await dialog.animate(
    [start, { transform: "translateY(10px) scale(.97)", opacity: 0 }],
    { duration: motion.matches ? 0 : 190, easing: "ease-in" }
  ).finished;

  dialog.close();

  phase = "read";
  reset.disabled = false;
  reset.focus({ preventScroll: true });
}

async function resetBouquet() {
  if (phase !== "read") return;
  phase = "resetting";

  reset.hidden = true;
  envelope.classList.remove("open");
  intro.textContent = initialIntro;
  setBloom(false);

  await pause(600);

  phase = "sealed";
  envelope.disabled = false;
  envelope.focus({ preventScroll: true });
}

envelope.addEventListener("click", openLetter);
reset.addEventListener("click", resetBouquet);
$(".close").addEventListener("click", closeLetter);

dialog.addEventListener("cancel", event => {
  event.preventDefault();
  closeLetter();
});