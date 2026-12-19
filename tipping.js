// Shishi-odoshi. One drop per second, one tip per minute, one big tip per hour.
const ink = '#1c241c', waterBlue = '#3897e5', green = '#a5c46d';
const tubes = [
  { x:211, y:202, direction:1, length:170, tail:146, radius:29, cut:74,
    period:60, start:0, down:.47, up:.31, flight:.26 },
  { x:530, y:448, direction:-1, length:208, tail:184, radius:40, cut:103,
    period:3600, start:.59, down:.72, up:.44, flight:.32 }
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
  const top = tubeState(tubes[0], time);
  const bottom = tubeState(tubes[1], time);
  hourDial(hours, time % 3600);
  for (const b of tubes) supports(b);

  pen(ink,2);
  line(235,626,477,626);
  drawTube(tubes[0],top);
  drawTube(tubes[1],bottom);
  drip(time,top);
  pour(tubes[0],top,bottom);
  pour(tubes[1],bottom,null);
  // Sound is tied to the return stroke, never the drops.
  for (let i=0; i<tubes.length; i++) {
    const b = tubes[i];
    const hit = b.start + b.down + b.up;
    if (audible && lastTime !== null && phase(time-lastTime,86400) < .25 &&
        floor((time-hit)/b.period) !== floor((lastTime-hit)/b.period)) knock(i);
  }
  lastTime = time;
  noStroke(); fill(ink); textSize(28);
  text(nf(seconds,2)+' sec', 478, 214);
  text(nf(minutes,2)+' min', 621, 584);
}

function pen(col,w) {
  stroke(col);
  drawingContext.strokeStyle = col;
  strokeWeight(w);
}
function phase(t,period) { return ((t%period)+period)%period; }
function unit(t) { return constrain(t,0,1); }
function ease(t) { return (1-cos(PI*unit(t)))/2; }
const rest = -.31;

function angleAt(b,age) {
  let swing = age < b.down ? ease(age/b.down) : 1-ease((age-b.down)/b.up);
  return lerp(rest,.63,swing);
}

// The water in a sloping pipe forms a triangular wedge. Its area is
// proportional to depth squared, so take the square root of the fill ratio.
function tubeState(b,time) {
  const age = phase(time-b.start,b.period);
  const a = angleAt(b,age);
  let amount;
  if (b === tubes[0]) {
    amount = floor(age)/60;
  } else {
    // The lower tube gains one measure when the upper stream arrives.
    const t = age + b.start - tubes[0].flight;
    amount = (floor(t/60)+ease(phase(t,60)/.30))/60;
  }
  if (age < b.down) amount = 1;
  else if (age < b.down+b.up) amount = 0;
  const base = b.y + (b.radius-5)*cos(a);
  const depth = -(b.length-6)*sin(rest)*sqrt(unit(amount));
  const lipY = b.y+b.length*sin(a)+(b.radius-5)*cos(a);
  return {age,a,amount,level:max(base-depth,lipY)};
}

function supports(b) {
  const d=b.direction;
  const y=b.y+b.radius+56;
  pen(ink,2);
  fill('#ceb48a');
  quad(b.x-5,b.y,b.x+5,b.y,b.x+13,y,b.x+1,y);
  line(b.x-25,y,b.x+32,y);
  // A stone under the weighted end stops its return.
  const x=b.x+d*(-(b.tail-6)*cos(rest)-b.radius*sin(rest));
  const stop=b.y-(b.tail-6)*sin(rest)+b.radius*cos(rest);
  fill('#babbb4');
  beginShape();
  vertex(x-31,stop+17); vertex(x-21,stop+4); vertex(x-5,stop);
  vertex(x+15,stop+2); vertex(x+26,stop+9); vertex(x+30,stop+17);
  endShape(CLOSE);
}

// A green stalk with a diagonal mouth, a pale cut edge and two joints.
function drawTube(b,state) {
  const r=b.radius, L=b.length, cut=L-b.cut;
  push();
  translate(b.x,b.y); scale(b.direction,1); rotate(state.a);
  pen(ink,2); fill(green);
  // Leave the diagonal mouth open so drops fall between the two edges.
  noStroke();
  quad(-b.tail,-r,cut,-r,L,r,-b.tail,r);
  noStroke();
  fill('#779e4b'); rect(-b.tail+2,r*.56,b.tail+cut-2,r*.4);
  fill('#dceba7'); rect(-b.tail+3,-r+5,b.tail+cut-4,4);
  // Transparent section through the hollow end.
  fill('#f5f8e9');
  quad(0,-r+5,cut,-r+5,L-5,r-5,0,r-5);
  if (state.amount>0 && state.a<0) {
    push();
    const ctx=drawingContext;
    ctx.beginPath();
    ctx.moveTo(0,-r+5); ctx.lineTo(cut,-r+5);
    ctx.lineTo(L-5,r-5); ctx.lineTo(0,r-5); ctx.closePath(); ctx.clip();
    rotate(-state.a);
    fill(waterBlue);
    rect(-80,state.level-b.y,400,260);
    pop();
  }
  pen(ink,2);
  line(-b.tail,-r,-b.tail,r);
  line(-b.tail,-r,cut,-r);
  line(-b.tail,r,L,r);
  pen(ink,1.5);
  fill('#f7e6ae');
  quad(cut-7,-r,cut,-r,cut+6,-r+6,cut-1,-r+6);
  quad(L-16,r-6,L-8,r-6,L,r,L-8,r);
  for (const joint of [-b.tail*.68,-3]) {
    fill('#799e48'); rect(joint-5,-r-3,10,r*2+6,3);
    pen('#dfedaf',2); line(joint-2,-r,joint-2,r);
    pen(ink,1.6);
  }
  fill('#dec59e'); circle(0,0,15);
  fill(ink); circle(0,0,4);
  pop();
}

// Water lands on the surface, or on the inside wall when the tube is empty.
function surface(b,state,x) {
  const u=(x-b.x)*b.direction;
  const wall=b.y + (b.radius-5)/cos(rest) + u*tan(rest);
  return min(wall,state.level);
}

function drip(time,state) {
  const x=336, y=52;
  pen(ink,2); fill(green);
  rect(66,22,282,27,2);
  fill('#799e48');
  for (let i of [93,197,306]) rect(i,20,7,31,2);
  noStroke(); fill('#dceba7'); rect(69,26,276,3);
  fill(ink); rect(x-6,48,12,4);
  const f=phase(time,1);
  const fall=unit((f-.63)/.37);
  const end=surface(tubes[0],state,x);
  const radius=6*sqrt(unit(f/.63));
  const cy=lerp(y+radius+1,end,fall*fall);
  noStroke(); fill(waterBlue);
  triangle(x,cy-radius*1.8,x-radius*.9,cy-radius*.25,x+radius*.9,cy-radius*.25);
  circle(x,cy,2*radius);
  if (f<.13 && time%60>=1) {
    const p=f/.13;
    for(let side of [-1,1]) circle(x+side*13*p,end-28*p*(1-p),3*(1-p));
  }
}

// Each part of the stream starts at the moving lip and accelerates downward.
function pour(b,state,receiver) {
  const age=state.age;
  const big=!receiver;
  const duration=b.down*.62;
  if (age>b.flight+duration+.25) return;
  if (age < b.flight+duration) {
    noFill(); pen(waterBlue,big?13:7);
    beginShape();
    for(let i=0;i<=64;i++) {
      const t=i/64;
      const release=age-b.flight*t;
      if(release<.025 || release>duration) continue;
      const a=angleAt(b,release);
      const x=b.x+b.direction*(b.length*cos(a)-b.radius*sin(a));
      const y=b.y+b.length*sin(a)+b.radius*cos(a);
      const endX=x+b.direction*(big?42:35);
      const endY=big?626:surface(tubes[1],receiver,endX);
      vertex(lerp(x,endX,t),lerp(y,endY,t*t));
    }
    endShape();
  }
  if(big) {
    noStroke(); fill(waterBlue);
    for(let i=0;i<12;i++) {
      const f=(age-b.flight-.04-i*.03)/.23;
      if (f>0 && f<1) circle(282+i*2+(i%2?1:-1)*f*(32+i*2),626-110*f*(1-f),5*(1-f)+1);
    }
  }
}

function hourDial(h, elapsed) {
  const x=144, y=457, r=100;
  noFill(); pen(ink, 2); circle(x,y,2*r);
  noStroke(); fill(ink); textSize(19);
  for (let i=1;i<=12;i++) {
    let a = i*TWO_PI/12 - HALF_PI;
    text(i,x+80*cos(a),y+80*sin(a));
  }
  const a = (h%12 - 1 + ease(elapsed / tubes[1].down))*TWO_PI/12 - HALF_PI;
  pen(ink, 4);
  line(x,y,x+61*cos(a),y+61*sin(a));
  noStroke(); fill(ink); circle(x,y,10);
  textSize(24);
  text((h%12||12)+(h<12?' AM':' PM'),x,y+127);
}

// A short attack and two damped resonances give each stop a different knock.
function knock(i) {
  const t = audio.currentTime;
  const base = [510,310][i];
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
    amp.gain.exponentialRampToValueAtTime((.135 + .035*i)/ratio,t+.001);
    amp.gain.exponentialRampToValueAtTime(.0001,t+(.135+.04*i)/ratio);
    tone.connect(amp); amp.connect(audio.destination);
    tone.start(t); tone.stop(t+.22);
  }
}
