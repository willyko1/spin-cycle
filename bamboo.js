// A shishi-odoshi clock. The three scoops divide time by 60 twice.
// Distances are in canvas pixels, durations and periods in seconds.
const ink = '#171717', waterBlue = '#3897e5';
const cups = [
  { x:120, y:100, left:42, right:66, depth:42, tail:70, period:1,    down:.25, up:.15, flight:.19, start:-1 },
  { x:261, y:255, left:92, right:108, depth:66, tail:135, period:60, down:.35, up:.23, flight:.21, start:-.56 },
  { x:490, y:445, left:153, right:163, depth:106, tail:182, period:3600, down:.52, up:.38, flight:.26, start:0 }
];
let canvasClock, demo, sound, demoStart = null, demoBase;
let lastMinute = -1, lastTime = null, lastLabel = '';
let audio, audible = false;

function setup() {
  canvasClock = createCanvas(800, 660);
  canvasClock.parent('clock');
  textFont('Arial');
  textAlign(CENTER, CENTER);
  strokeJoin(ROUND);
  demo = document.getElementById('demo');
  sound = document.getElementById('sound');
  demo.onclick = () => {
    if (demoStart === null) {
      demoBase = hour() * 3600 + 3596;
      demoStart = millis();
      demo.textContent = 'Demo: back to live';
      lastTime = null;
    } else endDemo();
  };
  sound.onclick = async () => {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (!audible) await audio.resume();
    audible = !audible;
    sound.textContent = audible ? 'Sound on' : 'Sound off';
    sound.setAttribute('aria-pressed', String(audible));
  };
}

function endDemo() {
  demoStart = lastTime = null;
  demo.textContent = 'Watch the hour turn';
}

function draw() {
  let h = hour(), m = minute(), s = second();
  if (lastMinute !== m) {
    console.log(m);
    lastMinute = m;
  }
  let time = h * 3600 + m * 60 + s + new Date().getMilliseconds() / 1000;
  if (demoStart !== null) {
    const elapsed = (millis() - demoStart) / 1000;
    if (elapsed < 8) time = demoBase + elapsed;
    else endDemo();
  }
  const hours = floor(time / 3600) % 24;
  const minutes = floor(time / 60) % 60;
  const seconds = floor(time) % 60;
  const label = [hours, minutes, seconds].map(n => nf(n, 2)).join(':');
  if (label !== lastLabel) {
    canvasClock.elt.setAttribute('aria-label', label);
    lastLabel = label;
  }

  background(255);
  const states = cups.map(c => scoopState(c, time));
  hourDial(hours, time % 3600);
  for (const c of cups) stand(c);
  // Water from a short pipe and the two handoffs, then the final drain.
  tap(time, states[0]);
  for (let i = 0; i < 3; i++) {
    const dest = i === 2 ? 633 : states[i+1].level;
    pour(cups[i], time, dest, i);
  }
  for (let i = 0; i < 3; i++) {
    scoop(cups[i],states[i]);
    const c = cups[i];
    const hit = c.start + c.down + c.up;
    // Compare cycles, so a skipped frame cannot miss the knock.
    if (audible && lastTime !== null && (time - lastTime + 86400) % 86400 < .25 &&
        floor((time-hit)/c.period) !== floor((lastTime-hit)/c.period)) knock(i);
  }
  lastTime = time;

  pen(ink, 2);
  line(486,633,764,633);
  noStroke(); fill(ink);
  textSize(28);
  text(nf(seconds,2)+' sec', 564, 255);
  text(nf(minutes,2)+' min', 729, 422);
}

function unit(t) { return constrain(t, 0, 1); }
function ease(t) { return (1 - cos(PI * unit(t))) / 2; }
function phase(t, period) { return ((t % period) + period) % period; }

// The mouth swings down, the water runs out and the counterweight
// brings the empty scoop back until its tail hits the stop.
function angleAt(c, age) {
  if (age < c.down) return HALF_PI * ease(age / c.down);
  return HALF_PI * (1 - ease((age - c.down) / c.up));
}

function scoopState(c, time) {
  const age = phase(time - c.start, c.period);
  const angle = angleAt(c, age);
  let amount;
  if (age < c.down) amount = 1;
  else if (age < c.down + c.up) amount = 0;
  else if (c === cups[0]) {
    amount = unit((age - .56) / .415);
  } else {
    // Add one measure only when the stream from above reaches the scoop.
    const prev = c === cups[1] ? cups[0] : cups[1];
    const arrivals = age + c.start - prev.start - prev.flight;
    const measures = floor(arrivals / prev.period);
    const fraction = ease(phase(arrivals, prev.period) / prev.down);
    amount = unit((measures + fraction) / 60);
  }
  const half = c.depth / 2;
  const lipY = c.right * sin(angle) - half * cos(angle);
  // The surface is horizontal and can never rise above the pouring lip.
  const level = c.y + max(half - amount * (c.depth - 3), lipY);
  return {angle, amount, level};
}

function pen(col, thickness) {
  stroke(col);
  drawingContext.strokeStyle = col;
  strokeWeight(thickness);
}

function stand(c) {
  pen(ink, 2); noFill();
  const base = c.y + c.depth * .84;
  line(c.x, c.y, c.x, base);
  line(c.x-18, base, c.x+18, base);
  // Small block that the back of the bamboo hits.
  fill(ink);
  rect(c.x-c.tail-3, c.y+5, 24, 9);
}

function scoop(c, state) {
  const {angle, amount, level} = state;
  const half = c.depth / 2;
  push();
  translate(c.x,c.y);
  rotate(angle);
  pen(ink, 2);
  fill(ink);
  rect(-c.tail, -4, c.tail-c.left, 8);
  // Draw the water in world coordinates, clipped by the tilted walls.
  if (amount > 0) {
    push();
    drawingContext.beginPath();
    drawingContext.rect(-c.left, -half, c.left+c.right, c.depth);
    drawingContext.clip();
    rotate(-angle);
    noStroke(); fill(waterBlue);
    rect(-260, level-c.y, 520, 360);
    pop();
  }
  pen(ink, 2.5);
  line(-c.left,-half,-c.left,half);
  line(-c.left,half,c.right,half);
  line(c.right,half,c.right,-half);
  fill(255); circle(0,0,11);
  pop();
}

function tap(time, state) {
  pen(ink, 2);
  line(40,8,145,8); line(40,18,135,18);
  line(145,8,145,34); line(135,18,135,34);
  const age = phase(time - cups[0].start, 1);
  const end = min(state.level,121);
  const head = unit((age-.42)/.14);
  const tail = unit((age-.835)/.14);
  if (head > tail) {
    pen(waterBlue, 5);
    line(140,lerp(35,end,tail*tail),140,lerp(35,end,head*head));
  }
}

// Track successive bits of the stream from the moving lip.
// Each falls with gravity and keeps its initial horizontal motion.
function pour(c, time, dest, index) {
  const age = phase(time - c.start, c.period);
  // Only the last scoop hits the ground. Give it a few splash drops.
  if (index === 2 && age > c.flight && age < 1.02) {
    noStroke(); fill(waterBlue);
    for (let i = 0; i < 16; i++) {
      const t = (age - c.flight - .08 - i*.022) / .30;
      if (t > 0 && t < 1) {
        const x = 725 - 6*i + (i%2 ? 1 : -1)*t*(28 + i*3);
        circle(x, dest - (90 + 35*(i%3))*t*(1-t), 6*(1-t)+1);
      }
    }
  }
  if (age > c.down + c.flight) return;
  const half = c.depth/2;
  noFill(); pen(waterBlue, [5,9,16][index]);
  beginShape();
  for (let n=0;n<=42;n++) {
    const f = n / 42;
    const release = age - f * c.flight;
    if (release < c.down*.10 || release > c.down*.87) continue;
    const a = angleAt(c,release);
    const x = c.x + c.right*cos(a) + half*sin(a);
    const y = c.y + c.right*sin(a) - half*cos(a);
    vertex(x + [46,82,74][index]*f, lerp(y, dest, f*f));
  }
  endShape();
}

// The big scoop only stores minutes. The hand remembers the hour
// independently of the water level, even while the scoop is empty.
function hourDial(h, elapsed) {
  const x=144, y=457, r=100;
  noFill(); pen(ink, 2); circle(x,y,2*r);
  noStroke(); fill(ink); textSize(19);
  for (let i=1;i<=12;i++) {
    let a = i*TWO_PI/12 - HALF_PI;
    text(i,x+80*cos(a),y+80*sin(a));
  }
  const a = (h%12 - 1 + ease(elapsed / cups[2].down))*TWO_PI/12 - HALF_PI;
  pen(ink, 4);
  line(x,y,x+61*cos(a),y+61*sin(a));
  noStroke(); fill(ink); circle(x,y,10);
  textSize(24);
  text((h%12||12)+(h<12?' AM':' PM'),x,y+127);
}

// A short attack and two damped resonances give each stop a different knock.
function knock(i) {
  const t = audio.currentTime;
  const base = [820,510,310][i];
  // Very short noisy contact, followed by the hollow sound of the tube.
  const samples = audio.createBuffer(1, floor(audio.sampleRate * .024), audio.sampleRate);
  const noiseData = samples.getChannelData(0);
  for (let j=0; j<noiseData.length; j++) {
    noiseData[j] = (Math.random() * 2 - 1) * .19 * Math.exp(-6*j/noiseData.length);
  }
  const impact = audio.createBufferSource();
  impact.buffer = samples;
  impact.connect(audio.destination);
  impact.start(t);
  for (const ratio of [1, 1.53, 3.82]) {
    const tone = audio.createOscillator();
    const amp = audio.createGain();
    tone.frequency.value = base*ratio;
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.exponentialRampToValueAtTime((.10 + .035*i)/ratio,t+.001);
    amp.gain.exponentialRampToValueAtTime(.0001,t+(.095+.04*i)/ratio);
    tone.connect(amp); amp.connect(audio.destination);
    tone.start(t); tone.stop(t+.22);
  }
}
