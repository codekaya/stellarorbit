import { checkpoints, crateY, reserve, TANK, type Asset, type Flight } from './balloon';

const ink = '#304559', cream = '#fff6db', brass = '#efac4b';
const { sin, cos, PI } = Math;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function artwork(canvas: HTMLCanvasElement, reduced: boolean) {
  const c = canvas.getContext('2d', { alpha: false })!;
  let width = 0, speed = 0, x = 0, scale = 1, height = 0;
  let sky: CanvasGradient;

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const density = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    scale = Math.min(h / 720, w / 305);
    width = w / scale;
    height = h / scale;
    speed = Math.min(142, width * .26);
    x = Math.max(91, width * .245);
    c.setTransform(density * scale, 0, 0, density * scale, 0, 0);
    c.lineJoin = c.lineCap = 'round';
    sky = c.createLinearGradient(0,0,0,720);
    sky.addColorStop(0, '#fbe3d3');
    sky.addColorStop(.28, '#ffdcc0');
    sky.addColorStop(.64, '#f6b6ac');
    sky.addColorStop(1, '#d999a9');
  }

  function group(u: number, v: number, draw: () => void, size = 1, angle = 0) {
    c.save();
    c.translate(u,v);
    if (angle) c.rotate(angle);
    c.scale(size,size);
    draw();
    c.restore();
  }
  function oval(u: number, v: number, rx: number, ry: number, color: string) {
    c.fillStyle = color;
    c.beginPath(); c.ellipse(u,v,rx,ry,0,0,2*PI); c.fill();
  }
  function rect(u: number, v: number, w: number, h: number, color: string, r: number | number[] = 0) {
    c.fillStyle = color;
    if (!r) c.fillRect(u,v,w,h);
    else { c.beginPath(); c.roundRect(u,v,w,h,r); c.fill(); }
  }
  function poly(color: string, ...points: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i=0; i<points.length; i+=2) c.lineTo(points[i],points[i+1]);
    c.closePath(); c.fill();
  }
  function stroke(color: string, weight: number) {
    c.strokeStyle = color; c.lineWidth = weight; c.stroke();
  }
  function line(color: string, weight: number, ...points: number[]) {
    c.beginPath();
    for (let i=0; i<points.length; i+=2) c.lineTo(points[i],points[i+1]);
    stroke(color,weight);
  }
  function glow(u: number, v: number, radius: number, color: string) {
    const g = c.createRadialGradient(u,v,0,u,v,radius);
    g.addColorStop(0, color); g.addColorStop(1,'#ffec9900');
    c.fillStyle = g; c.fillRect(u-radius,v-radius,radius*2,radius*2);
  }
  function spark(u: number, v: number, r: number, color: string) {
    poly(color,u,v-r,u+r*.25,v-r*.22,u+r*.8,v,u+r*.25,v+r*.22,u,v+r,u-r*.25,v+r*.22,u-r*.8,v,u-r*.25,v-r*.22);
  }

  // Rounded terraces, with the rim catching the sun on the right.
  function cloud(u: number, v: number, size: number, color: string) {
    group(u,v,() => {
      oval(-32,0,51,13,color); oval(27,-4,52,15,color);
      oval(-25,-11,28,21,color); oval(8,-18,30,27,color);
      oval(49,4,50,8,color);
    },size);
  }
  function spire(u: number, v: number, size: number, t: number) {
    group(u,v,() => {
      poly('#c47880',-27,0,0,9,0,95,-27,62);
      poly('#f5ae94',0,9,27,0,27,62,0,95);
      for (let j=0;j<3;j++) {
        const y = j*10;
        poly(['#dd8886','#f3ac91','#c07880'][j],-31,y,0,y+9,0,y+16,-31,y+7);
        poly(['#fff1c8','#ffceaa','#ffdfb1'][j],0,y+9,31,y,31,y+7,0,y+16);
      }
      poly(cream,-31,0,0,-10,31,0,0,10);
      rect(-17,-53,17,53,'#db9084'); rect(0,-53,17,53,'#ffddb1');
      rect(-12,-38,7,23,'#94596b',4); rect(6,-38,6,23,'#bc786c',4);
      poly('#3c5066',-24,-50,0,-102,0,-44);
      poly('#617387',0,-44,0,-102,24,-50);
      line('#a46255',1.8,0,-94,0,-123);
      poly('#df6355',0,-122,-17,-121+sin(t*3)*2,-32,-116,-17,-113+sin(t*3)*2,0,-114);
      oval(0,-124,2.6,2.6,brass);
    },size);
  }
  function scenery(at: number, t: number) {
    c.fillStyle = sky; c.fillRect(0,0,width,height);
    const sun = width*.765;
    glow(sun,203,219,'#fff6bc');
    oval(sun,203,54,54,'#fff9d8');
    for (const r of [65,90]) {
      c.beginPath(); c.arc(sun,203,r,0,PI*2); stroke('#fffbe68c',1);
    }
    const distance = reduced ? 0 : at*speed;
    // A distant aqueduct and towers emerge from the haze.
    group(-distance*.09%384,0,() => {
      c.globalAlpha = .33;
      for (let i=0;i<width+384;i+=128) {
        const h = 486 + 27*sin(i*PI/192);
        poly('#b97889',i-105,630,i+22,h-96,i+132,630);
        poly('#eaa397',i+22,h-96,i+40,630,i+132,630);
        if (i%384 === 128) spire(i,465,1.1,t);
        c.fillStyle = '#b57687';
        c.beginPath(); c.moveTo(i,640); c.lineTo(i,482); c.lineTo(i+129,482);
        c.lineTo(i+129,640); c.lineTo(i+113,640); c.lineTo(i+113,553);
        c.arc(i+64,553,49,0,PI,true); c.lineTo(i+15,640); c.fill();
        rect(i,478,129,6,'#ffe9c9');
      }
    });
    for (let i=-1; i<width/253+2; i++) {
      const u = i * 253 - distance*.15%253;
      cloud(u+40,534,2.25,'#f8c5b7');
      cloud(u+142,573,2.65,'#ffdbc4');
    }
    for (let i=0;i<5;i++) {
      const u = (width*.72 + i*30 - t*18 + width+220) % (width+220);
      const v = 245 + Math.abs(2-i)*13 + 6*sin(i+t);
      const wing = 4+4*sin(4*t+i);
      c.beginPath(); c.moveTo(u-10,v-wing); c.quadraticCurveTo(u-3,v-4,u,v);
      c.quadraticCurveTo(u+3,v-5,u+9,v-wing-1); stroke('#965e64',1.7);
    }
    for (let i=0;i<6;i++) {
      const u = ((i*279-distance*.22)%(width+280)+width+280)%(width+280)-140;
      const v = 148 + (i*93)%277;
      rect(u,v,38+i*12,2,'#fff9e579',1);
      rect(u-19,v+6,47,1.5,'#fff9e579',1);
    }
    for (let i=0;i<width/600+2;i++) {
      const u = 135+i*600-distance*.33%600;
      group(u,542,() => {
        c.globalAlpha = .83;
        spire(-58,10,.63,t); spire(0,0,1.16,t); spire(51,8,.47,t);
        cloud(-55,25,.89,'#ffded1');
      });
    }
    rect(0,707,width,height-707,'#fff5e6');
    for (let i=-1;i<width/231+2;i++) {
      const u = i*231-distance*.44%231;
      cloud(u,626,2.2,'#fce0d1');
      cloud(u+84,653,2.45,'#ffefdd');
      cloud(u+40,722,3.1,'#fff5e6');
    }
  }

  function lamp(u: number, v: number, lit: boolean) {
    if (lit) glow(u,v,66,'#ffdd59');
    rect(u-11,v-15,22,32,ink,4);
    rect(u-8,v-12,16,25,lit ? '#ffca38' : '#b6776d',3);
    if (lit) spark(u,v,10,cream);
    poly(ink,u-16,v-14,u,v-28,u+16,v-14);
    oval(u,v-28,3,3,brass);
  }

  function crate(asset: Asset) {
    const color = { USDC:'#207476', EURC:'#985065', AQUA:'#56568a' }[asset];
    rect(-29,-17,58,34,'#804948',5);
    rect(-28,-17,56,30,'#fdb575',4);
    rect(-28,-17,56,4,cream,2);
    rect(-25,-12,50,23,color,3);
    c.textAlign = 'center'; c.fillStyle = '#fff9e9'; c.font = '900 13px Nunito, sans-serif';
    c.fillText(asset,0,4);
    for (const u of [-21,21]) rect(u-2,11,4,5,'#b66b4b');
  }

  function gate(u: number, f: Flight) {
    if (u > width+170) return;
    group(u,505,() => {
      poly('#ce7777',-101,0,25,15,25,187,-101,106);
      poly('#f6a98a',25,15,135,-6,135,97,25,187);
      for (let i=0; i<4; i++) {
        const y = 12*i;
        poly(['#fbd0ad','#ec9986','#e28d80','#b86a73'][i],-103,y,25,y+15,25,y+26,-103,y+11);
        poly(['#fff1ce','#ffcb9e','#f9b293','#ee907b'][i],25,y+15,135,y-6,135,y+5,25,y+26);
      }
      poly(cream,-103,0,25,-20,135,-6,25,15);
      for (const [a,b] of [[86,88],[109,55]]) {
        rect(a-2,-30,4,28,'#865451');
        oval(a,-b*.61,10,b*.49,'#55847a');
        poly('#376568',a,-b,a,-b*.14,a-9,-b*.55);
      }
      rect(-42,-111,85,110,'#df8a77');
      rect(-30,-111,78,110,'#ffc997');
      rect(-20,-88,54,87,ink,[27,27,0,0]);
      rect(-51,-118,109,13,'#fff1c9',2);
      poly(ink,-65,-118,4,-164,4,-111);
      poly('#536779',4,-164,72,-118,4,-111);
      oval(4,-164,5,5,brass);
      lamp(7,-91,f.landing > .75);
      if (f.level === 2) group(4,-199,() => crate('USDC'));
    });
  }

  function wick(t: number, heat: number) {
    poly('#df6f43',-16,0,0,-36,16,0);
    poly('#f2a65a',-3,0,0,-36,16,0);
    oval(0,-35,11,11,'#ffefcc');
    oval(0,-42,18,4,ink);
    rect(-10,-52,20,10,ink,3); rect(-10,-47,20,4,brass);
    const wave = 4*sin(t*8) + heat*7;
    poly('#e44b38',-2,-28,-18,-25+wave*.5,-35,-28+wave,-28,-22+wave,-34,-19+wave,-18,-19+wave*.5,0,-22);
    rect(-9,-28,18,6,'#ff6441',3);
  }

  function balloon(f: Flight, t: number) {
    const heat = f.heat;
    const swing = reduced ? 0 : f.swing;
    group(0,-133,() => {
      for (const side of [-1,1]) {
        line('#99574c',1.6,side*46,30,side*25,135);
        line('#99574c',1.6,side*18,53,side*26,135);
      }
      // Alternating silk gores taper to the burner ring.
      for (const [r,color] of [[69,'#ba4c4a'],[57,'#ff9260'],[41,'#ffe3ad'],[23,'#ec5943']] as const) {
        c.fillStyle = color; c.beginPath(); c.moveTo(0,-67);
        c.bezierCurveTo(-r*.85,-67,-r*1.6,-14,-r*.30,55);
        c.lineTo(r*.30,55); c.bezierCurveTo(r*1.6,-14,r*.85,-67,0,-67); c.fill();
      }
      oval(0,-66,12,3,ink);
      oval(0,-70,4,4,brass);
      c.beginPath(); c.moveTo(-62,4);
      c.quadraticCurveTo(-42,29,-21,9); c.quadraticCurveTo(0,32,21,9);
      c.quadraticCurveTo(42,29,62,4); stroke('#a34c43',2);
      for (const i of [-1,1]) {
        oval(i*21,10,4,4,brass);
        poly('#354e5f',i*21,13,i*21-4,23,i*21+4,23);
      }
      spark(0,-16,19,cream); spark(0,-16,9,brass);
      if (heat > .01) {
        glow(0,52,55*heat,'#ffdb59');
        const h = (35+sin(t*38)*5)*heat;
        poly('#ff7736',-11,66,0,66-h,11,66);
        poly('#ffef81',-7,66,-2,66-h*.76,7,66);
      }
      rect(-21,51,42,7,ink,3); rect(-16,65,32,6,ink,3);
    },1,swing*.065);
    group(0,0,() => {
      const hop = clamp((f.landing-.08)/.82);
      group(8+73*hop,10+14*hop-58*sin(hop*PI),() => wick(t,heat));
      poly('#8d4e49',-31,0,31,0,24,26,-24,26);
      poly('#dc8755',-27,0,28,0,21,21,-21,21);
      for (const i of [-15,0,15]) line('#ae6648',3,i,1,i*.83,22);
      rect(-33,-3,66,7,ink,3);
      rect(-26,19,52,6,ink,3);
      for (const i of [-18,18]) oval(i,1,2,2,brass);
      line(ink,3,-24,-32,-45,-32,-45,-16);
      group(-46,24,() => {
        const h = 66/TANK;
        rect(-15,-70,30,74,ink,8);
        rect(-12,-66,24,66,'#fff3d4',5);
        rect(-12,-h*f.fuel,24,h*f.fuel,'#ffb524',4);
        const top = -h*reserve(f);
        rect(-12,top,24,-top,f.flash && sin(t*17)>0 ? '#db5543' : '#435c6e',3);
        for (let i=1;i<=5;i++) rect(6,-12*i,6,1.6,ink);
        rect(-10,top+2,2, -top-5,'#ffffff50',1);
        c.beginPath(); c.arc(0,top+10,4,PI,2*PI); stroke(cream,2);
        rect(-6,top+10,12,9,cream,1.5);
        oval(0,top+14,1.6,1.9,ink);
        if (f.flash) glow(0,top,34,'#ffab5d9c');
      });
      f.cargo.forEach((asset,i) => {
        const y = crateY(i);
        line(ink,2,-20,y-25,0,y-10,20,y-25);
        group(0,y,() => crate(asset));
      });
    },1,-swing*.095);
  }

  function draw(f: Flight) {
    const t = reduced ? 0 : f.time;
    const glide = clamp((f.at-f.end+3.5)/3.5);
    x = Math.max(91,width*.245) + Math.max(0,width*.255-102)*glide*glide*(3-2*glide);
    const pos = (at: number) => x + (at-f.at)*speed;
    scenery(f.at,t);
    gate(pos(f.end)+131,f);
    for (const b of f.banks) {
      const u = pos(b.at);
      if (u < -150 || u > width+150) continue;
      const split = b.hit ? 63*clamp((f.time-b.hit)*3) : 0;
      for (const side of [-1,1]) {
        const v = side < 0 ? b.top-split : b.bottom+split;
        group(u,v,() => {
          c.scale(.79,side*.85);
          cloud(-8,66,1.52,'#e69a94');
          cloud(0,55,1.28,'#ffd3b9');
          cloud(-1,85,1.4,'#ffecdb');
          cloud(3,43,1,'#fff8e9');
        });
      }
    }
    if (f.level === 1 && f.at > 15 && f.at < 21) {
      for (let i=0;i<8;i++) {
        const u = width-((t*270+i*93)%(width+100)), v = 163+i*52;
        line('#fff5dba8',2,u,v,u+64,v);
        line('#fff5dba8',1,u+32,v+5,u+90,v+5);
      }
    }
    if (f.level === 2) {
      for (const at of checkpoints) {
        const u = pos(at);
        if (u < -60 || u > width+60) continue;
        line(ink,4,u,548,u,627);
        cloud(u,626,.76,'#fff9e9');
        lamp(u,548,at<=f.checkpoint);
      }
      if (f.at < 3) group(x+122,f.y-125,() => crate('USDC'));
    }
    for (const l of f.lumens) {
      const u = pos(l.at);
      if (u < -60 || u > width+60) continue;
      const age = l.taken ? f.time-l.taken : 0;
      if (age > .45) continue;
      const v = l.y + sin(l.at+t*3)*3;
      if (l.taken) {
        const p = age/.45;
        for (let i=0;i<6;i++) spark(u+cos(i*PI/3)*p*40,v+sin(i*PI/3)*p*40,6*(1-p),cream);
        spark(u+(x-46-u)*p,v+(f.y-v)*p,14*(1-p),cream);
      } else {
        glow(u,v,42,'#ffe45a');
        oval(u,v,14,14,'#fffbe5'); oval(u,v,12,12,'#e48b22');
        oval(u,v-1,11,10,'#ffc035'); spark(u,v-1,10,'#fffde6');
        spark(u+14,v-13,4+sin(t*4+l.at)*2,cream);
      }
    }
    for (const p of f.parcels) {
      const u = pos(p.at);
      if (u < -50 || u > width+50) continue;
      group(u,p.y,() => {
        for (const i of [-1,1]) {
          line(ink,1.5,i*19,-15,i*38,-58);
          line(ink,1.5,i*19,-15,i*12,-58);
        }
        for (const r of [39,26,12]) {
          c.beginPath(); c.ellipse(0,-56,r,32,0,PI,2*PI);
          c.fillStyle = r === 26 ? cream : '#ed6950'; c.fill();
        }
        crate(p.asset);
      },1,.08*sin(t*3));
    }
    for (const item of f.falling) {
      const age = f.time-item.time;
      group(x+Math.min(70,age*180),item.y+410*age*age,() => crate(item.asset),1,reduced ? 0 : age*.56);
    }
    group(x,f.y,() => balloon(f,t));
    if (f.returning) {
      const fade = clamp((1.65-f.returning)*1.6);
      cloud(x,792-119*fade,3.8,'#fff5e6');
      rect(0,0,width,height,`rgba(255,244,227,${clamp((.55-f.returning)*2)})`);
    }
    if (f.relaunch) rect(0,0,width,height,`rgba(255,244,227,${f.relaunch/.3})`);
    return { left: (x+45)*scale, top: (f.y-25)*scale };
  }

  function hit(f: Flight, u: number, v: number) {
    if (Math.abs(u/scale-x) > 46 || !f.cargo.length) return -1;
    const dy = v/scale-f.y;
    const i = Math.max(0,Math.min(f.cargo.length-1,Math.round((dy-crateY(0))/40)));
    return Math.abs(dy-crateY(i)) <= 26 ? i : -1;
  }
  return { resize, draw, hit };
}
