
let mic;
let fft;
let audioReady = false;
let startButton;

let blobs = [];
let t = 0;

const palette = [
  { h: 220, s: 100, b: 48 },
  { h: 270, s: 100, b: 45 },
  { h: 52, s: 100, b: 55 },
  { h: 27, s: 100, b: 52 },
  { h: 245, s: 100, b: 48 },
  { h: 290, s: 100, b: 42 }
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  colorMode(HSB, 360, 100, 100, 1);

  mic = new p5.AudioIn();
  fft = new p5.FFT(0.85, 1024);
  fft.setInput(mic);

  startButton = createButton("START AUDIO");
  startButton.position(20, 20);
  startButton.mousePressed(startAudio);

  for (let i = 0; i < 14; i++) {
    blobs.push({
      x: random(width),
      y: random(height),
      baseSize: random(260, 520),
      phase: random(TWO_PI),
      speed: random(0.15, 0.4),
      color: palette[i % palette.length],
      drift: random(0.5, 1.0)
    });
  }

  background(0);
}

function startAudio() {
  userStartAudio();

  mic.start(
    () => {
      audioReady = true;
      startButton.hide();
    },
    () => {
      startButton.html("MIC ERROR - RETRY");
    }
  );
}

function draw() {
  background(0, 0, 0);

  let bass = 0;
  let mid = 0;
  let treble = 0;

  // マイクが起動した場合だけ音を解析
  if (audioReady) {
    fft.analyze();
    bass = fft.getEnergy("bass");
    mid = fft.getEnergy("mid");
    treble = fft.getEnergy("treble");
  }

  // 音がなくてもゆっくり動く
  t += audioReady
    ? 0.006 + bass * 0.000025
    : 0.006;

  let ctx = drawingContext;
  ctx.save();
  ctx.globalCompositeOperation = "screen";

  for (let i = 0; i < blobs.length; i++) {
    let b = blobs[i];

    let nx = noise(
      b.phase + t * b.speed,
      i * 0.13
    );

    let ny = noise(
      b.phase + 100 + t * b.speed,
      i * 0.17
    );

    let targetX = nx * width;
    let targetY = ny * height;

    b.x = lerp(b.x, targetX, 0.012 * b.drift);
    b.y = lerp(b.y, targetY, 0.012 * b.drift);

    // 音なしでも一定のサイズで動く
    let pulse = audioReady
      ? map(bass, 0, 255, 0.9, 1.35)
      : 1.0;

    let size = b.baseSize * pulse;
    let hue = b.color.h + sin(t + b.phase) * 4;

    let gradient = ctx.createRadialGradient(
      b.x,
      b.y,
      size * 0.02,
      b.x,
      b.y,
      size
    );

    gradient.addColorStop(
      0,
      `hsla(${hue}, 100%, 38%, 0.82)`
    );

    gradient.addColorStop(
      0.35,
      `hsla(${b.color.h}, 100%, 30%, 0.75)`
    );

    gradient.addColorStop(
      0.65,
      `hsla(${b.color.h}, 95%, 22%, 0.5)`
    );

    gradient.addColorStop(
      0.88,
      `hsla(${b.color.h}, 85%, 12%, 0.18)`
    );

    gradient.addColorStop(
      1,
      "rgba(0,0,0,0)"
    );

    ctx.fillStyle = gradient;
    ctx.beginPath();

    ctx.ellipse(
      b.x,
      b.y,
      size * (1.45 + mid / 1300),
      size * (0.95 + treble / 1800),
      sin(t + b.phase) * 0.6,
      0,
      TWO_PI
    );

    ctx.fill();
  }

  // 控えめな白いハイライト
  for (let i = 0; i < 3; i++) {
    let x = width * (0.25 + i * 0.25);
    let y = height * 0.5 +
      sin(t * 0.7 + i) * height * 0.2;

    let gradient = ctx.createRadialGradient(
      x, y, 0,
      x, y, 100
    );

    gradient.addColorStop(
      0,
      "rgba(255,255,255,0.045)"
    );

    gradient.addColorStop(
      1,
      "rgba(255,255,255,0)"
    );

    ctx.fillStyle = gradient;
    ctx.fillRect(x - 100, y - 100, 200, 200);
  }

  ctx.restore();

  // マイク起動前のタイトル
  if (!audioReady) {
    fill(0, 0, 65);
    noStroke();
    textSize(16);
    text("CHROMA FLOW 006", 20, 90);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
