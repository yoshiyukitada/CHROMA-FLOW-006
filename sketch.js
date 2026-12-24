
let mic;
let fft;
let audioReady = false;
let startButton;

let blobs = [];
let t = 0;

const palette = [215, 260, 285, 45, 25, 235, 310];

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  colorMode(HSB, 360, 100, 100, 1);

  // マイクの準備
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.85, 1024);
  fft.setInput(mic);

  startButton = createButton("START AUDIO");
  startButton.position(20, 20);
  startButton.mousePressed(startAudio);

  // 色のブロブを作成
  for (let i = 0; i < 9; i++) {
    blobs.push({
      x: random(width),
      y: random(height),
      size: random(180, 340),
      hue: palette[i % palette.length],
      phase: random(TWO_PI),
      speed: random(0.15, 0.35)
    });
  }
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
  background(0, 0, 3);

  let bass = 0;
  let mid = 0;
  let treble = 0;

  if (audioReady) {
    fft.analyze();
    bass = fft.getEnergy("bass");
    mid = fft.getEnergy("mid");
    treble = fft.getEnergy("treble");
  }

  // 音がなくてもゆっくり動く
  t += 0.006 + bass * 0.00002;

  blendMode(ADD);
  noStroke();

  for (let i = 0; i < blobs.length; i++) {
    let b = blobs[i];

    let moveX =
      sin(t * b.speed + b.phase) * width * 0.23;

    let moveY =
      cos(t * b.speed * 0.8 + b.phase) * height * 0.22;

    let x = width * (0.5 + 0.32 * sin(b.phase)) +
      moveX;

    let y = height * (0.5 + 0.32 * cos(b.phase)) +
      moveY;

    let pulse = audioReady
      ? 1 + bass / 500
      : 1;

    let size = b.size * pulse;

    let hue = (b.hue + sin(t + b.phase) * 12 + 360) % 360;

    push();
    translate(x, y);
    rotate(sin(t + b.phase) * 0.5);

    // 標準の円描画で柔らかい色を重ねる
    for (let j = 12; j >= 1; j--) {
      let ratio = j / 12;
      let alpha = 0.035 + (1 - ratio) * 0.018;

      fill(hue, 90, 95, alpha);

      ellipse(
        0,
        0,
        size * ratio * (1.3 + mid / 1000),
        size * ratio * (0.9 + treble / 1500)
      );
    }

    pop();
  }

  blendMode(BLEND);

  // タイトル
  if (!audioReady) {
    fill(0, 0, 100);
    textSize(13);
    textStyle(NORMAL);
    text("CHROMA FLOW 006", 20, 90);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
