// Spin Cycle • Willy Ko • Off the Clock
// Draw at the resolution of a small arcade screen, then scale up the pixels.
let screenCanvas, ctx, machines, topY, floorY, narrow, catX, catY;
let previousMinute, previousSecond, scenery, skyHour;
let awakeUntil = 0, bursts = [0, 0, 0];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const ink='#211a41', deep='#171634', plum='#43305c', lavender='#a794d3';
const cream='#fff2cb', pink='#ff80a7', mint='#8af5dc', gold='#ffca70';
const colors = [
  ['#85e6ce','#caffdf','#55b2b2','#396986','#278eaa','#49cdd0',mint],
  ['#ffb5ca','#ffe2da','#ed809e','#975077','#bd568d','#ed77ad','#ffa7ca'],
  ['#ffcd77','#fff0b3','#e68c56','#a65359','#d97151','#ffa964','#ffd17a']
];

function setup() {
  pixelDensity(1);
  screenCanvas=createCanvas(448,300);
  // p5 creates a main element automatically in a blank editor sketch.
  screenCanvas.parent(document.querySelector('main'));
  if(!document.getElementById('time')){
    const clock=document.createElement('time');
    clock.id='time';clock.hidden=true;
    document.body.appendChild(clock);
  }
  screenCanvas.elt.setAttribute('aria-label','A clock made of three washing machines. The displays read hours, minutes and seconds in local time.');
  ctx=drawingContext;
  frameRate(24);
  windowResized();
  screenCanvas.elt.addEventListener('pointerdown', e => {
    const r=screenCanvas.elt.getBoundingClientRect();
    const id=targetAt((e.clientX-r.left)*width/r.width,(e.clientY-r.top)*height/r.height);
    interact(id);
  });
}
function windowResized() {
  const area=document.querySelector('main');
  const inEditor= !area.getAttribute('aria-label');
  const w=inEditor?window.innerWidth:area.clientWidth;
  const h=inEditor?window.innerHeight:area.clientHeight;
  narrow=w/h<0.92;
  const zoom=Math.min(w/(narrow?280:406),h/(narrow?458:304));
  const W=Math.min(narrow?360:680,Math.floor(w/zoom));
  const H=Math.min(narrow?690:438,Math.floor(h/zoom));
  resizeCanvas(W,H,true);
  screenCanvas.elt.style.width=W*zoom+'px';
  screenCanvas.elt.style.height=H*zoom+'px';
  ctx=drawingContext;
  ctx.imageSmoothingEnabled=false;
  topY=110+Math.floor((H-(narrow?458:304))*.72);
  floorY=topY+(narrow?306:153);
  const left=Math.floor(W/2)-(narrow?126:190);
  machines=[[left,topY],[left+128,topY],narrow?[left+128,topY+153]:[left+256,topY]];
  catX=left+(narrow?197:324); catY=topY-2;
  scenery=null;
}
function targetAt(x,y) {
  if(Math.abs(x-catX)<33 && y<catY && y>catY-29) return 3;
  return machines.findIndex(([a,b])=>x>=a && x<a+124 && y>=b && y<b+152);
}
function interact(id) {
  if(id===3) awakeUntil=millis()+3000;
  if(id>=0 && id<3) bursts[id]=millis()+1500;
}
function keyPressed() {
  if('123'.includes(key)) interact(Number(key)-1);
  if(key==='c'||key==='C') interact(3);
}
function draw() {
  const hr=hour(), min=minute(), sec=second();
  const stamp=hr*60+min;
  if(stamp!==previousMinute) {
    console.log(min);
    previousMinute=stamp;
  }
  const tick=stamp*60+sec;
  const still=reduced.matches;
  const t=still?0:millis()/1000;
  const fraction=still?0:new Date().getMilliseconds()/1000;
  if(previousSecond!==tick) {
    // A completed cycle empties the drum and releases a puff of suds.
    if(previousSecond!==undefined && sec===0 && !still){
      interact(2);
      if(min===0) interact(1);
      if(min===0 && hr%12===0) interact(0);
    }
    const clock=document.getElementById('time');
    clock.dateTime=[hr,min,sec].map(two).join(':');
    clock.textContent=clock.dateTime+' local time';
    previousSecond=tick;
  }
  if(!scenery || skyHour!==hr) {
    scenery=document.createElement('canvas');
    scenery.width=width; scenery.height=height;
    ctx=scenery.getContext('2d');
    room(hr);
    ctx=drawingContext; skyHour=hr;
  }
  ctx.drawImage(scenery,0,0);
  const values=[hr%12||12,min,sec];
  const seconds=sec+fraction;
  const levels=[map(hr%12+min/60,0,12,0,1),map(min+seconds/60,0,60,0,1),map(seconds,0,60,0,1)];
  for(let i=0;i<3;i++) washer(...machines[i],i,values[i],levels[i],t,hr);
  cat(catX,catY,t);
  stars(t,hr);
  screenCanvas.elt.style.cursor=targetAt(mouseX,mouseY)>=0?'pointer':'default';
}

// Pixel drawing primitives. Filled circles are made of horizontal scanlines.
const roundPixel=Math.round;
function pxRect(x,y,w,h,c) {
  ctx.fillStyle=c;ctx.fillRect(roundPixel(x),roundPixel(y),roundPixel(w),roundPixel(h));
}
function dot(x,y,c) { pxRect(x,y,1,1,c); }
function linePx(x,y,X,Y,c,w=1) {
  const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
  for(let i=0;i<=n;i++) pxRect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,c);
}
function oval(x,y,a,b,c) {
  for(let j=-b;j<=b;j++){
    const n=Math.round(a*Math.sqrt(1-j*j/((b+.25)**2)));
    pxRect(x-n,y+j,2*n+1,1,c);
  }
}
function disk(x,y,r,c){oval(x,y,r,r,c)}
function panel(x,y,w,h,c,r=2) {
  pxRect(x+r,y,w-r*2,h,c);pxRect(x,y+r,w,h-r*2,c);
  if(r>1) pxRect(x+1,y+1,w-2,h-2,c);
}
function plus(x,y,r,c) {
  pxRect(x-r,y,2*r+1,1,c);pxRect(x,y-r,1,2*r+1,c);
  if(r>2)pxRect(x-1,y-1,3,3,c);
}
function random01(n) { const v=Math.sin(n*83.48+3.7)*3567;return v-Math.floor(v); }
function two(n){return String(n).padStart(2,'0')}
const glyph={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000',
 0:'0e11111111110e',1:'040c040404040e',2:'1e01010e10101f',3:'1e01010e01011e',
 4:'1212121f020202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010102040808',
 8:'0e11110e11110e',9:'0e11110f01010e'
};
function letters(str,x,y,size,c,thick=0,slant=false) {
  for(let k=0;k<str.length;k++){
    const font=glyph[str[k]];
    for(let j=0;j<7;j++){
      const bits=parseInt(font.slice(j*2,j*2+2),16);
      for(let i=0;i<5;i++) if(bits&(16>>i)){
        pxRect(x+(k*6+i)*size+(slant?Math.floor((6-j)*size/4):0)-thick,y+j*size-thick,size+2*thick,size+2*thick,c);
      }
    }
  }
}

// The view through the shop window changes with local time.
function skyPalette(hr) {
  if(hr<6 || hr>=20) return ['#1f204b','#3c3977','#835b96','#484178','#2f2c59','#ffe49d'];
  if(hr<8 || hr>=17) return ['#433268','#b46498','#ffa877','#84507e','#4d396a','#ffd497'];
  return ['#5697cf','#97d4ed','#ffdfa9','#748dc2','#505e92','#aee2ed'];
}
function room(hr) {
  const center=Math.floor(width/2), ledge=topY-10;
  const sky=skyPalette(hr);
  pxRect(0,0,width,height,ink);
  // Posterized sky with a dithered edge between each pair of colors.
  for(let y=0;y<ledge;y++){
    const u=2*y/ledge, k=Math.floor(u);
    const frac=(u-k)*6,low=Math.floor(frac);
    const mix=n=>lerpColor(color(sky[k]),color(sky[k+1]),n/6).toString();
    pxRect(0,y,width,1,mix(low));
    const high=mix(low+1);
    for(let x=y%2;x<width;x+=2) if(random01(x+y*199)<frac-low) dot(x,y,high);
  }
  const night=hr<6||hr>=18;
  const orbX=center-(narrow?115:144),orbY=narrow?Math.max(15,Math.floor((topY-75)*.33)):Math.max(23,topY-83);
  if(!night) disk(orbX,orbY,12,'#ffed9b');
  if(night) {
    for(let u=-12;u<=12;u++) for(let v=-12;v<=12;v++){
      if(u*u+v*v<=149 && (u-5)**2+(v+4)**2>108) dot(orbX+u,orbY+v,'#ffebbd');
    }
    disk(orbX-6,orbY+3,1,'#faccaa');
  }
  for(let i=0;i<11;i++){
    const x=random01(20+i)*width,y=random01(i)*ledge*.58+10;
    pxRect(x,y,8+random01(i+123)*32,2,night?'#a18bd72c':'#fffbea68');
    pxRect(x+6,y-2,10,2,night?'#a18bd72c':'#fffbea68');
  }
  for(let layer=0;layer<2;layer++){
    let x=-8;
    for(let k=0;x<width;k++){
      const seed=layer*301+k*4, w=Math.floor(13+random01(seed)*26);
      const h=Math.floor((.22+random01(seed+1)*.35)*Math.min(ledge,160)*(layer?.74:1));
      const y=ledge-h, c=sky[3+layer];
      pxRect(x,y,w,h,c);
      if(k%3===0) {
        pxRect(x+3,y-4,w-7,5,c);pxRect(x+6,y-6,w-13,2,c);
        pxRect(x+8,y-13,1,8,c);dot(x+8,y-13,pink);
      } else pxRect(x+4,y-3,6,3,c);
      for(let xx=x+3;xx<x+w-2;xx+=5)for(let yy=y+4;yy<ledge-2;yy+=7){
        const v=random01(xx*13+yy);
        if(v<.72)pxRect(xx,yy,2,3,v<.21?sky[5]:v<.33?'#ffa791':'#afa1d955');
      }
      x+=w+Math.floor(random01(seed+2)*4);
    }
  }
  // Rooftop water tank and antenna.
  const wx=center+(narrow?110:151),wy=ledge-52;
  for(let v of [0,13])pxRect(wx+v,wy,2,40,deep);
  linePx(wx,wy+13,wx+13,wy+27,deep);linePx(wx+13,wy+13,wx,wy+27,deep);
  pxRect(wx-1,wy,17,14,deep);pxRect(wx+1,wy,2,13,plum);
  for(let i=0;i<6;i++)pxRect(wx+7-i*2,wy-6+i,i*4+1,1,deep);
  for(let i of [-1,1]){
    const x=center+i*(narrow?86:120);
    pxRect(x-3,0,6,ledge,ink);pxRect(x-2,0,1,ledge,'#635381');
    for(let n of [0,7,10])linePx(x+20+n,1,x-20+n,ledge,'#ffffff0d',n===0?5:2);
  }
  pxRect(0,ledge-3,width,11,ink);pxRect(0,ledge,width,2,'#766295');
  pxRect(0,ledge+3,width,2,'#4a406c');
  // Glazed wall tiles.
  for(let y=ledge+7;y<floorY;y+=14)for(let x=-3;x<width;x+=28){
    pxRect(x,y,27,13,y-ledge===35?'#e5889f':'#655a90');
    pxRect(x,y,27,1,'#a398c4');pxRect(x,y,1,13,'#8a7eb4');
    pxRect(x+1,y+11,26,2,'#514473');
  }
  // Checkerboard recedes toward the wall.
  pxRect(0,floorY-4,width,5,ink);
  let fy=floorY;
  for(let row=0;fy<height;row++){
    const dh=8+4*row;
    for(let j=0;j<dh;j++){
      const tile=23+(fy+j-floorY)*.48;
      for(let col=-18;col<18;col++){
        const x=Math.round(center+tile*col);
        pxRect(x,fy+j,Math.round(center+tile*(col+1))-x,1,(col+row)%2?'#483c72':'#9989b7');
      }
    }
    fy+=dh;
  }
  pxRect(0,floorY,width,5,'#24173780');
  const left=machines[0][0];
  panel(left-5,floorY-1,narrow?263:391,9,'#24173788',3);
  // Neon window lettering.
  const sy=Math.max(13,Math.floor((topY-82)*.55));
  for(let side of [-1,1]){
    const x=center+side*68;
    pxRect(x,0,2,sy,ink);
    for(let y=1;y<sy;y+=4)pxRect(x,y,1,2,'#9681ab');
  }
  panel(center-108,sy,216,44,ink,4);
  panel(center-106,sy+2,212,39,'#9e467f',4);
  panel(center-105,sy+3,210,37,'#ff9ab1',4);
  panel(center-104,sy+4,208,35,'#38214b',4);
  const sx=center-91;
  ctx.shadowColor='#ff427d';ctx.shadowBlur=7;
  letters('SPIN CYCLE',sx,sy+11,3,'#ff5195',1,true);
  ctx.shadowBlur=0;
  letters('SPIN CYCLE',sx,sy+10,3,'#ffd9c9',0,true);
  plus(center-98,sy+21,3,mint);plus(center+98,sy+21,3,mint);
  for(let x of [center-101,center+99])pxRect(x,sy+5,2,2,'#d58aae');
  // Things left on the washers.
  towels(left+12,topY-1);
  detergent(left+65,topY-1,0);
  if(!narrow) {
    detergent(left+89,topY-1,1);
    plant(left+235,topY-1);
  } else {
    basket(left+6,floorY-1);

  }
  sock(center-60,floorY+20,1,pink,cream);
}
function stars(t,hr) {
  if(hr>=8 && hr<17)return;
  for(let i=0;i<44;i++){
    const x=Math.floor(random01(i+6)*width),y=Math.floor(random01(i+54)*.41*(topY-10));
    if(Math.abs(x-width/2)<110 && y>=Math.floor((topY-82)*.55)-3)continue;
    const f=Math.sin(i+2*t);
    if(f>.8)plus(x,y,1,cream);else dot(x,y,f>0?cream:'#cabcf798');
  }
}
function towels(x,y){
  for(let i=0;i<3;i++){
    const X=x+[0,4,2][i],Y=y-8*(i+1);
    const c=[mint,pink,cream][i],s=['#4e9eae','#c65b85','#da9968'][i];
    panel(X,Y,46,9,ink);panel(X+2,Y+1,42,6,c);
    pxRect(X+3,Y+5,40,2,s);pxRect(X+7,Y+1,2,5,s);
    pxRect(X+11,Y+1,1,5,s);pxRect(X+29,Y+3,14,1,s);
  }
}
function detergent(x,y,type){
  const c=type?mint:'#fb869e',shadow=type?'#4ba5bb':'#d15a84';
  const Y=y-(type?20:27);
  panel(x,Y+6,21,y-Y-5,ink);panel(x+2,Y+7,17,y-Y-8,c);
  pxRect(x+2,Y+2,10,6,ink);pxRect(x+4,Y+3,6,5,c);pxRect(x+2,Y,10,4,ink);
  pxRect(x+3,Y+1,8,2,gold);pxRect(x+16,Y+10,3,y-Y-11,shadow);
  panel(x+12,Y+9,5,7,ink,1);disk(x+7,y-8,5,cream);plus(x+7,y-8,3,shadow);
  pxRect(x+3,Y+8,5,1,cream);
}
function plant(x,y){
  for(let i=0;i<11;i++){
    const a=3.33+i*.275,r=24+8*Math.sin(i*5.7);
    const dx=x+Math.cos(a)*r,dy=y-9+Math.sin(a)*r;
    linePx(x,y-9,dx,dy,ink,2);
    oval(dx,dy,5,4,ink);oval(dx,dy-1,4,3,i%2?'#49ae97':'#8cdda3');
    linePx(dx-2,dy,dx+1,dy-2,'#326d76');
  }
  panel(x-11,y-14,23,15,ink);
  pxRect(x-9,y-12,19,11,'#db706c');pxRect(x-7,y-10,11,8,'#ffa870');
  pxRect(x-13,y-15,27,6,ink);pxRect(x-11,y-14,23,3,'#ffbd7c');
}
function basket(x,y){
  for(let i=0;i<10;i++){
    const X=x+10+i*10,Y=y-57-Math.sin(i*.35)*15;
    disk(X,Y,12,ink);disk(X,Y,10,[pink,mint,gold,lavender][i%4]);
  }
  panel(x,y-60,112,12,ink);pxRect(x+3,y-57,106,6,cream);
  for(let j=0;j<50;j++){
    const n=Math.floor(j/6);pxRect(x+3+n,y-50+j,106-2*n,1,ink);
    if(j<47)pxRect(x+6+n,y-50+j,100-2*n,1,'#ec889e');
  }
  for(let i=0;i<8;i++)for(let j=0;j<3;j++)panel(x+14+11*i,y-45+14*j,7,10,plum);
  sock(x+74,y-52,0,mint,cream);
}

function cat(x,y,t){
  const awake=millis()<awakeUntil;
  const dy=awake?2:Math.round(Math.sin(t*2));
  const orange='#ffab55',shade='#cb5e49';
  oval(x,y-2,33,3,ink);
  oval(x-5,y-10,23,11+dy,ink);oval(x-5,y-10,21,9+dy,orange);
  for(let i=0;i<3;i++)pxRect(x-13+i*6,y-18-dy,3,4+i%2*2,shade);
  const hy=y-10-(awake?6:0);
  for(let d of [-1,1]){
    for(let i=0;i<12;i++){
      pxRect(x+15+d*10-Math.floor(i*.48),hy-16+i,2+Math.floor(i*.95),1,ink);
      if(i>2)pxRect(x+15+d*10-Math.floor(i*.33)+1,hy-16+i,Math.floor(i*.62),1,i>5?pink:orange);
    }
  }
  oval(x+15,hy,14,10,ink);oval(x+15,hy,12,8,orange);
  for(let i of [11,15,19])pxRect(x+i,hy-8,2,4,shade);
  oval(x+15,hy+4,7,3,cream);
  for(let a of [9,21]){
    if(awake){oval(x+a,hy,2,3,deep);dot(x+a,hy-1,cream);}
    else {pxRect(x+a-2,hy+1,5,1,ink);dot(x+a-2,hy,ink);dot(x+a+2,hy,ink);}
    pxRect(x+a-2,hy+3,4,1,'#fb7874');
  }
  pxRect(x+14,hy+2,3,1,ink);dot(x+15,hy+3,ink);
  for(let a of [5,21]){oval(x+a,y-3,5,3,ink);oval(x+a,y-3,4,2,cream);}
  const tail=roundPixel(2*Math.sin(t*2.4));
  oval(x-17,y-5,15,5,ink);oval(x-17,y-5,13,3,orange);
  for(let a of [-24,-19,-14])pxRect(x+a,y-8,2,6,shade);
  disk(x-6,y-5+tail,4,ink);disk(x-6,y-5+tail,3,cream);
  if(!awake){
    const phase=t%3;
    letters('Z',x+35+Math.sin(t)*3,y-19-phase*5,1,cream);
  } else {
    pxRect(x+35,hy-10,2,6,cream);pxRect(x+35,hy-2,2,2,cream);
  }
}
function sock(x,y,angle,c,trim){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);
  panel(-6,-9,11,18,ink);panel(-6,1,17,9,ink);
  pxRect(-4,-7,7,15,c);panel(1,3,8,5,c,1);pxRect(-4,-6,7,2,trim);
  pxRect(-4,-3,7,1,trim);pxRect(6,3,2,5,trim);pxRect(-4,5,3,3,trim);
  ctx.restore();
}
function washer(x,y,i,value,level,t,hr) {
  const [base,light,edge,shadow,water,foam,glow]=colors[i];
  const cx=x+62,cy=y+87;
  // Enamel case and control strip
  panel(x,y,124,153,deep,3);
  panel(x+2,y+2,120,146,shadow);
  panel(x+2,y+2,119,142,base);
  pxRect(x+3,y+2,117,3,light);pxRect(x+3,y+4,3,138,light);
  pxRect(x+117,y+5,4,138,edge);
  pxRect(x+3,y+35,118,2,shadow);pxRect(x+3,y+37,116,1,light);
  panel(x+9,y+7,51,26,shadow);
  panel(x+9,y+6,51,26,ink);
  panel(x+11,y+8,47,22,deep);
  letters(two(value),x+18,y+9,3,glow);
  const title=['HOURS','MINUTES','SECONDS'][i];
  letters(title,x+68,y+10,1,ink);
  if(i===0) letters(hr<12?'AM':'PM',x+101,y+10,1,ink);
  pxRect(x+68,y+23,30,4,shadow);pxRect(x+69,y+24,28,1,deep);
  pxRect(x+68,y+27,30,1,light);
  disk(x+109,y+25,6,ink);disk(x+109,y+25,4,light);
  const a=level*TWO_PI-HALF_PI;
  linePx(x+109,y+25,x+109+3*Math.cos(a),y+25+3*Math.sin(a),ink,1);
  panel(x+10,y+138,26,5,edge);
  for(let k=0;k<5;k++)pxRect(x+12+k*5,y+138,2,4,shadow);
  pxRect(x+92,y+137,19,5,shadow);pxRect(x+93,y+138,17,3,light);
  for(let k=0;k<3;k++)pxRect(x+95+k*5,y+139,3,1,edge);
  pxRect(x+10,y+148,16,5,ink);pxRect(x+98,y+148,16,5,ink);
  // Porthole, hinge and latch
  disk(cx,cy+2,49,shadow);disk(cx,cy,49,ink);
  disk(cx,cy,47,light);disk(cx,cy+2,45,edge);
  disk(cx,cy-1,43,base);disk(cx,cy,41,ink);
  disk(cx,cy,38,'#403959');disk(cx,cy,36,'#25294c');
  panel(cx-51,cy-12,9,25,ink);pxRect(cx-49,cy-10,5,21,edge);
  pxRect(cx-49,cy-10,3,16,light);
  panel(cx+40,cy-11,12,23,ink);panel(cx+42,cy-9,8,18,light);
  pxRect(cx+46,cy-6,3,14,edge);
  // Clip moving laundry, water and suds to the glass.
  ctx.save();ctx.beginPath();
  for(let j=-36;j<=36;j++){
    const hw=Math.round(Math.sqrt(36.3**2-j*j));
    ctx.rect(cx-hw,cy+j,hw*2+1,1);
  }
  ctx.clip();
  const spin=t*[.33,.72,1.43][i]+i*2;
  for(let n=0;n<8;n++){
    const v=spin+n*PI/4;
    disk(cx+31*Math.cos(v),cy+31*Math.sin(v),2,'#504a70');
  }
  // The surface moves from the bottom of the drum to the top.
  const waterY=cy+36-Math.round(72*level);
  const wave=u=>waterY+Math.sin(u*.13+t*2+i)*1.6+Math.cos(u*.27-t*3)*.85;
  for(let u=-36;u<=36;u++){
    const Y=Math.round(wave(u));
    pxRect(cx+u,Y,1,Math.max(0,cy+38-Y),water);
    pxRect(cx+u,Y,1,4,foam);
  }
  for(let n=0;n<3;n++){
    const v=spin+n*TWO_PI/3;
    const sy=cy+Math.min(16,Math.max(-4,(waterY-cy)*.51));
    const sx=cx+Math.cos(v)*(18+2*Math.sin(t+n));
    sock(sx,sy+Math.sin(v)*15,v+1.2,[cream,pink,mint,gold][(n+i)%4],[pink,cream,lavender][n]);
  }
  for(let u=-36;u<=36;u++){
    const Y=Math.round(wave(u));
    pxRect(cx+u,Y,1,Math.max(0,cy+38-Y),foam+'60');
    pxRect(cx+u,Y,1,2,glow);
  }
  for(let n=0;n<19;n++){
    const u=Math.sin(n*35+i)*34;
    const y0=wave(u),r=1+Math.floor(random01(n+3)*3);
    const dy=(t*(5+n%4)+n*11)%70;
    const Y=n<9 ? y0+1 : cy+36-dy;
    if(Y<y0-1 || (n<9 && level<.02)) continue;
    disk(cx+u,Y,r,glow);disk(cx+u,Y,r-1,foam);dot(cx+u-1,Y-1,cream);
  }
  // Reflections
  linePx(cx-29,cy-11,cx-12,cy-28,'#fff5e1',3);
  linePx(cx-28,cy-3,cx-5,cy-26,'#ffffff70',1);
  linePx(cx+12,cy+27,cx+26,cy+13,'#ffffff77',2);
  ctx.restore();
  plus(cx-32,cy-32,3,cream);
  if(!reduced.matches && t>0){
    const left=(bursts[i]-millis())/1500;
    if(left>0) for(let n=0;n<23;n++){
      const v=n*2.4,d=(1-left)*42+10;
      const X=cx+Math.cos(v)*d,Y=cy+Math.sin(v)*d-45*(1-left);
      const r=Math.ceil((2+n%5)*left);
      disk(X,Y,r,cream);disk(X,Y,r-1,foam);dot(X-1,Y-1,cream);
    }
  } else if(millis()<bursts[i])plus(cx+29,cy-29,4,cream);
}
