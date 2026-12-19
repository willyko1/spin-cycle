// 자격루 — a water clock inspired by Jang Yeong-sil
// Read left to right. Time accumulates from right to left.
let lastMinute = -1;
let demoStart = null;
let demoHour;
let button, clockCanvas;

function setup() {
  clockCanvas = createCanvas(680, 420);
  clockCanvas.parent('clock');
  textAlign(CENTER, CENTER);
  textFont('Arial');
  button = document.getElementById('demo');
  button.onclick = function () {
    if (demoStart === null) {
      demoStart = millis();
      demoHour = hour();
    } else {
      demoStart = null;
    }
  };
}

function draw() {
  let h = hour();
  let m = minute();
  let s = second();
  let fraction = new Date().getMilliseconds() / 1000;

  if (m !== lastMinute) {
    console.log(m);
    lastMinute = m;
  }

  // Preview five seconds before the next hour, then go back to live time.
  if (demoStart !== null) {
    let elapsed = (millis() - demoStart) / 1000;
    if (elapsed < 8) {
      let t = 3595 + elapsed;
      h = (demoHour + floor(t / 3600)) % 24;
      m = floor(t / 60) % 60;
      s = floor(t) % 60;
      fraction = t - floor(t);
    } else {
      demoStart = null;
    }
  }
  let label = demoStart === null ? 'Watch the hour change' : 'Demo — return to live time';
  if (button.textContent !== label) button.textContent = label;

  clockCanvas.elt.setAttribute('aria-label', nf(h, 2) + ':' + nf(m, 2) + ':' + nf(s, 2));
  background(255);
  const blue = '#4099e6';
  // The 60th drop trips the float before the tank drains.
  const full = s === 59 && fraction >= 0.3;
  const waterY = map(full ? 60 : s, 0, 60, 346, 106);
  noStroke();
  fill(blue);
  rect(480, waterY, 160, 346 - waterY);

  // One drop falls into the tank every second.
  let fall = s === 59 ? fraction / 0.3 : fraction;
  if (!full) circle(595, 32 + (waterY - 32) * fall * fall, 10);

  // A float lifts a ball as the tank fills.
  fill(0);
  rect(502, waterY - 4, 40, 4);
  rect(521, waterY - 26, 2, 22);

  // Hours, minutes and seconds
  noFill();
  stroke(0);
  strokeWeight(2);
  for (let x of [40, 260, 480]) rect(x, 106, 160, 240);

  noStroke();
  fill(0);
  for (let i = 0; i < h; i++) {
    circle(60 + (i % 4) * 40, 326 - floor(i / 4) * 40, 28);
  }
  for (let i = 0; i < m; i++) {
    circle(280 + (i % 6) * 24, 334 - floor(i / 6) * 24, 16);
  }

  // The last drop releases the ball into the next empty spot.
  if (full) {
    let t = map(fraction, 0.3, 1, 0, 1);
    let x = 280 + (m % 6) * 24;
    let y = 334 - floor(m / 6) * 24;
    if (m < 59) {
      transfer(522, waterY - 34, x, y, t, 16);
    } else if (t < 0.48) {
      transfer(522, waterY - 34, x, y, t / 0.48, 16);
    } else {
      circle(x, y, 16);
      let nextX = 60 + (h % 4) * 40;
      let nextY = 326 - floor(h / 4) * 40;
      transfer(340, 95, nextX, nextY, (t - 0.48) / 0.52, 28);
    }
  } else {
    circle(522, waterY - 34, 16);
  }

  textSize(30);
  text(nf(h, 2), 120, 374);
  text(nf(m, 2), 340, 374);
  text(nf(s, 2), 560, 374);
  textSize(17);
  text('hours', 120, 402);
  text('minutes', 340, 402);
  text('seconds', 560, 402);
}

// Clear the rim before dropping down into the box.
function transfer(x, y, endX, endY, t, size) {
  if (t < 0.6) {
    let u = t / 0.6;
    circle(lerp(x, endX, u), lerp(y, 75, u) - 42 * sin(PI * u), size);
  } else {
    let u = (t - 0.6) / 0.4;
    circle(endX, lerp(75, endY, u * u), size);
  }
}
