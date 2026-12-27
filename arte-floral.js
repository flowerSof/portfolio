"use strict";

// Todas las piezas se trazan en una cuadrícula local. Así se puede exportar el
// lienzo incluso desde file://, sin cargar imágenes externas en el canvas.
const floralArt = (() => {
  const colors = {
    Rosa: ["#6a2446", "#b83159", "#ed597b", "#ff879c", "#ffd1bd"],
    Carmín: ["#521933", "#9b1b42", "#da2d4c", "#ff5c5d", "#ffad8d"],
    Mandarina: ["#843242", "#cb4936", "#f67a32", "#ffa64d", "#ffe39c"],
    Miel: ["#753433", "#c85d20", "#ffac17", "#ffdb36", "#fff795"],
    Crema: ["#763e50", "#cc8676", "#ffd7a3", "#ffefc6", "#fffde5"],
    Blanco: ["#624460", "#ae91a4", "#e4ccce", "#fff4e7", "#ffffff"],
    Lila: ["#452051", "#784490", "#a167c7", "#d79df4", "#ffd8ff"],
    Cielo: ["#26305c", "#3364ab", "#529cec", "#85d6ff", "#d1ffff"],
    Menta: ["#173d45", "#267568", "#49aa85", "#85dcad", "#d4f6be"],
    Oliva: ["#283034", "#345136", "#558334", "#9cbc43", "#e6e577"],
    Kraft: ["#603339", "#af6640", "#da9555", "#f8c47d", "#ffecae"]
  };
  const leaf = colors.Oliva;
  const dark = "#452139";
  function surface(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext("2d");
  }

  // Rasterización por filas para obtener bordes escalonados sin suavizado.
  function pixels(ctx) {
    function box(c, x, y, w = 1, h = 1) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function line(c, x, y, u, v, n = 1) {
      const steps = Math.ceil(Math.max(Math.abs(x-u), Math.abs(y-v))) || 1;
      for (let i = 0; i <= steps; i++) box(c, x+(u-x)*i/steps, y+(v-y)*i/steps, n, n);
    }
    function oval(c, x, y, a, b = a, angle = 0) {
      const co = Math.cos(angle), si = Math.sin(angle);
      const h = Math.hypot(a*si, b*co);
      const shear = (a*a-b*b)*co*si/(h*h);
      for (let j = Math.ceil(y-h); j <= y+h; j++) {
        const mid = x + (j-y)*shear;
        const d = a*b/h * Math.sqrt(Math.max(0, 1-((j-y)/h)**2));
        box(c, Math.ceil(mid-d), j, Math.floor(mid+d)-Math.ceil(mid-d)+1);
      }
    }
    function poly(c, ...points) {
      const ys = points.filter((_,i) => i%2);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const hits = [];
        for (let i = 0; i < points.length; i+=2) {
          const j = (i+2)%points.length;
          const y1 = points[i+1], y2 = points[j+1];
          if ((y1 <= y) !== (y2 <= y)) hits.push(points[i] + (points[j]-points[i])*(y-y1)/(y2-y1));
        }
        hits.sort((a,b)=>a-b);
        for (let j = 0; j < hits.length; j+=2) box(c, Math.round(hits[j]), y, Math.round(hits[j+1])-Math.round(hits[j]));
      }
    }
    function gem(c, x, y, size) {
      line(c,x-size,y,x+size,y);
      line(c,x,y-size-1,x,y+size+1);
      box(c,x-1,y-1,3,3);
      box("#fffdd8",x,y);
    }
    return {box, line, oval, poly, gem};
  }

  const cache = new Map();
  function sprite(shape, color) {
    const key = shape+color;
    if (cache.has(key)) return cache.get(key);
    const ctx = surface(60,60);
    ctx.translate(30,30);
    const {box,line,oval,poly,gem} = pixels(ctx);
    const p = colors[color], gold = colors.Miel;
    const circle = Math.PI*2;
    function bud(x, y, r, shades = p) {
      oval(shades[0], x,y,r);
      oval(shades[1], x,y,r-1);
      oval(shades[3], x,y-1,r-1,r-1);
      box(shades[4],x-1,y-2,2,2);
    }
    function center(r, shades = gold) {
      bud(0,0,r,shades);
      for (let i=0; i<r*2; i++) {
        const a=i*2.4, d=Math.sqrt(i/(r*2))*(r-1);
        box(shades[i%2 ? 1 : 2],Math.cos(a)*d,Math.sin(a)*d);
      }
    }
    function ring(n, radius, length, width, phase = 0, shades = p) {
      for (let pass = 0; pass < 2; pass++) {
        for (let i=0; i<n; i++) {
          const a=i*circle/n+phase, co=Math.cos(a), si=Math.sin(a);
          const x=co*radius, y=si*radius;
          if (!pass) { oval(shades[0],x,y,length+1,width+1,a); continue; }
          oval(shades[1],x,y,length,width,a);
          oval(shades[2],x+co,y+si,length-1,width-.4,a);
          oval(shades[3],x+co*2,y+si*2-1,length*.76,width*.8,a);
          oval(shades[4],x+co*(length-2)-1,y+si*(length-2)-1,2,Math.max(1,width*.56),a);
          line(shades[1],x-co*length*.7,y-si*length*.7,x,y);
        }
      }
    }
    function rose(x, y, r) {
      oval(p[0],x,y,r);
      oval(p[1],x,y,r-1);
      for (let i=0; i<11; i++) {
        const a=i*2.36, d=r*(.7-i*.058);
        const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;
        oval(p[0],u,v,d*.65+2,d*.38+1,a+1.57);
        oval(p[2],u,v,d*.65+1,d*.38,a+1.57);
        oval(p[3],u,v-1,d*.54+1,d*.28,a+1.57);
        oval(p[4],u-1,v-2,d*.37+1,1,a+1.57);
      }
      oval(p[1],x,y,4,3);
      box(p[3],x-2,y-2,4,2);
      box(p[0],x,y,2,2);
    }
    switch (shape) {
      case "rose": rose(0,0,21); break;
      case "sun":
        ring(16,15,11,3.5);
        ring(13,12,10,4,.2);
        center(11,["#441f2d","#6d3020","#ba6228","#8a4123","#ffc248"]); break;
      case "tulip":
        poly(p[0],-19,-16,-9,-12,0,-22,8,-13,17,-19,19,0,15,13,6,20,-5,20,-15,12,-19,1);
        oval(p[1],0,1,16,17);
        poly(p[2],-9,-9,0,-19,10,-8,1,9);
        poly(p[3],-17,-13,-8,-9,9,11,4,17,-9,14,-16,4);
        poly(p[4],-15,-10,-10,-7,-9,6,-13,3);
        poly(p[1],-6,17,1,-1,16,-16,17,4,10,15);
        poly(p[2],-5,15,2,-1,16,-16,14,4,8,13);
        poly(p[3],-4,12,3,-3,15,-15,9,0);
        line(p[4],4,-3,13,-12,2);
        break;
      case "daisy": ring(12,13,10,3.5,.13); center(7); break;
      case "lily":
        ring(6,13,13,6,-.45);
        for (let i=0;i<6;i++) {
          const a=i*circle/6, x=Math.cos(a)*8, y=Math.sin(a)*8;
          line(gold[3],0,0,x,y);
          oval(gold[0],x,y,2,1,a);
          box(p[1],x*1.7+3,y*1.5);
        }
        center(3); break;
      case "peony": ring(9,14,9,9); ring(8,10,8,7,.34); rose(0,0,10); break;
      case "poppy": ring(5,11,11,12,-.35); center(6,[dark,"#511d45","#965266","#39203f","#ffd565"]); break;
      case "gerbera": ring(20,14,11,2.7); ring(16,10,8,2.4,.21); ring(12,6,5,2); center(6); break;
      case "cosmos": ring(8,13,10,7,.2); center(5); break;
      case "dahlia": for (let j=0;j<4;j++) ring(14-j*2,16-j*4,9-j,5-j*.5,j*.23); center(4); break;
      case "anemone": ring(8,11,11,9,.16); ring(15,7,3,1,0,colors.Blanco); center(7,[dark,"#362034","#754252","#46213f","#ef9f75"]); break;
      case "daffodil": ring(6,12,12,6,.44); ring(8,6,5,4,0,gold); center(6,colors.Mandarina); break;
      case "hydrangea":
        for (let i=0;i<17;i++) {
          const x=Math.cos(i*2.4)*Math.sqrt(17-i)*4.3, y=Math.sin(i*2.4)*Math.sqrt(17-i)*4.3;
          for (let j=0;j<4;j++) bud(x+3*Math.cos(j*1.57),y+3*Math.sin(j*1.57),4);
          box(gold[4],x-1,y-1,3,3);
        } break;
      case "orchid": ring(5,12,11,7,1.56); ring(3,7,8,6,1.57,colors.Rosa); center(4); break;
      case "chrysanthemum": for(let i=0;i<4;i++) ring(22-i*3,14-i*3,9-i,2,.15*i); center(4); break;
      case "sakura": ring(5,10,10,10,-1.57); ring(9,5,4,1,.1,colors.Rosa); center(3); break;
      case "lavender": case "eucalyptus": case "gypsophila": case "fern": case "berries": case "mimosa":
        for (let j=-1;j<=1;j++) {
          const x=j*17, y=j===0?-23:-12;
          line(leaf[0],0,26,x,y,2); line(leaf[2],0,26,x,y);
          for (let i=0;i<8;i++) {
            const u=x*(1-i*.1), v=y+i*4, s=i%2?1:-1;
            if (shape==="lavender") {
              oval(p[0],u+s*2,v,3,5,s*.5);
              oval(p[i%3+2],u+s*2,v-1,2,3,s*.5);
            }
            else if (shape==="fern" || shape==="eucalyptus") {
              const width=shape==="fern"?2:5;
              oval(p[0],u+s*4,v,7,width+1,-s*.65);
              oval(p[2],u+s*4,v,6,width,-s*.65);
              line(p[3],u,v+2,u+7*s,v-3);
            } else if (i%2===0 || shape==="mimosa") {
              line(leaf[1],u,v+3,u+s*5,v-3);
              bud(u+s*5,v-3,shape==="berries"?5:3);
              if (shape==="gypsophila") { bud(u-2,v,3); bud(u+4,v+2,3); }
            }
          }
        } break;
      case "butterfly":
        for (const s of [-1,1]) {
          oval(dark,10*s,8,9,10,s*.55); oval(p[2],10*s,8,7,8,s*.55);
          oval(dark,12*s,-7,16,9,-s*.7); oval(p[3],12*s,-7,14,7,-s*.7);
          oval(p[1],10*s,-5,9,3,-s*.7); oval(p[4],18*s,-13,3);
          oval(p[4],13*s,10,3);
          line(dark,0,-6,6*s,-15);
        } oval(dark,0,1,3,11); break;
      case "heart":
        oval(p[0],-10,-6,12); oval(p[0],10,-6,12);
        poly(p[0],-21,-1,0,22,22,-1); oval(p[3],-10,-6,10); oval(p[3],10,-6,10);
        poly(p[2],-19,-1,0,19,19,-1); poly(p[3],-17,-3,-1,14,14,-3);
        box(p[4],-15,-12,7,4); break;
      case "stars": gem(p[3],-7,-7,12); gem(p[4],11,9,7); gem(p[3],16,-13,4); gem(p[4],-16,12,3); break;
      case "pearls": for (let i=-3;i<=3;i++) bud(i*8,8-i*i*1.5,4); break;
      case "paper":
        poly(p[0],-23,-12,-7,-23,24,-8,8,23,-12,23);
        poly(p[3],-21,-11,-7,-21,21,-7,7,21,-11,21);
        poly(p[2],-21,-11,7,21,-10,21);
        poly(p[4],-17,0,20,-8,14,0,-13,9); break;
      case "bow": case "silk": case "knot":
        bow(pixels(ctx),p,shape,0,-5,.72); break;
      case "none": line("#a26160",-11,11,11,-11,3); break;
    }
    cache.set(key,ctx.canvas);
    return ctx.canvas;
  }

  function bow(pen,p,shape,x,y,k) {
    for (const s of [-1,1]) {
      function part(shade,...pts) {
        pen.poly(p[shade],...pts.map((v,i)=>Math.round(i%2 ? y+v*k : x+v*k*s)));
      }
      const d = shape==="silk" ? 1.32 : 1;
      part(0,0,0,13,3,17,17,30,31*d,19,30*d,12,39*d,7,19);
      part(2,2,3,11,5,15,17,26,29*d,18,27*d,13,34*d,9,18);
      part(3,5,3,9,5,13,18,21,28*d,17,26*d,13,29*d);
      if (shape==="knot") {
        part(0,0,-6,15,-13,20,7,0,5);
        part(3,2,-4,14,-10,17,5,2,3);
        continue;
      }
      const w = shape==="silk" ? 31 : 37;
      part(0,1,-5,18,-18,w-6,-19,w,-12,w,5,w-5,12,22,13,2,5);
      part(1,4,-5,18,-16,w-7,-17,w-2,-11,w-2,4,w-6,10,22,11,4,3);
      part(2,4,-5,18,-16,w-7,-17,w-3,-11,w-3,1,w-10,-4,20,-3,4,2);
      part(3,8,-7,21,-16,w-8,-16,23,-7,12,-5);
      part(4,17,-12,24,-16,27,-16,20,-12);
      part(0,9,3,24,-2,w-6,1,w-6,5,23,8);
      part(2,14,4,27,2,w-7,5,24,8);
    }
    pen.oval(p[0],x,y,8*k,9*k);
    pen.oval(p[2],x,y,6*k,7*k);
    pen.oval(p[3],x-1,y-2,5*k,4*k);
    pen.box(p[4],x-3,y-5,4,2);
  }

  // Mesa de arce, veta y tela a cuadros. La semilla fija evita que el dibujo
  // cambie al mover las flores o al volver a generar la imagen descargable.
  function table() {
    const ctx=surface(240,232);
    const {box,line,oval,gem}=pixels(ctx);
    let seed=7;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let j=0;j<7;j++) {
      const y=j*37-9;
      box(["#db8856","#eb9b60","#e79053"][j%3],0,y,240,37);
      box("#a45140",0,y,240,2);
      box("#ffbf77",0,y+2,240);
      box("#be6749",0,y+36,240);
      for(let i=0;i<58;i++) {
        const u=rand()*255-20,v=y+4+rand()*29;
        const c=i%3 ? "#ffca793d":"#99433240";
        const w=3+rand()*28;
        box(c,u,v,w);
        if(i%4===0) box(c,u+w,v-1,w*.4);
      }
      const x=j%2 ? 220-j*6 : j*5+14;
      for(let i=4;i>0;i--) oval(i%2?"#b560414d":"#ffbc73a3",x,y+18,i*i+2,i);
    }
    for (let j=0;j<232;j++) {
      const x=145-j*.62;
      box("#ffdf9140",x,j,68); box("#ffdf9140",x+82,j,37);
    }
    for(let y=0;y<232;y++) {
      for(let x=0;x<240;x++) {
        const dist=Math.min(46-x-y*.68, x+y*.83-378);
        if (dist<0) continue;
        const checks=(x+Math.floor(y/3)+600)%14<7;
        const cross=(y-Math.floor(x/3)+600)%14<7;
        box(dist<2?"#824138":dist<5?"#fff3d0":["#fff3cf","#ffa283","#d95b58"][Number(checks)+Number(cross)],x,y);
      }
    }
    for (const [x,y,a] of [[24,172,.6],[17,181,-.5],[196,48,-.6],[216,42,.5],[48,205,1],[57,28,-.2],[204,94,-1]]) {
      oval("#ad5544",x,y+2,5,3,a);
      oval("#e4546b",x,y,5,3,a);
      oval("#ff9a96",x-1,y-1,4,2,a);
      box("#ffcfaf",x-2,y-2,3);
    }
    for(const [x,y,r] of [[180,19,3],[22,117,3],[211,71,4],[36,36,2],[45,152,2],[224,102,2],[52,214,3]]) gem("#fff7b6",x,y,r);
    return ctx.canvas;
  }

  const desk=table();
  const sheet=surface(240,232);
  function arrange({items,paper,ribbon}) {
    const {poly,line,oval}=pixels(sheet);
    sheet.imageSmoothingEnabled=false;
    sheet.drawImage(desk,0,0);
    const p=colors[paper.color];
    const wrapped=paper.shape!=="none";
    if (wrapped) {
      poly("#73313759",16,74,92,17,195,69,115,172,130,218,76,222,85,174);
      poly(p[0],12,66,76,10,98,23,139,14,191,63,103,172,76,161);
      poly(p[1],15,67,76,13,98,26,139,17,188,63,103,167,77,159);
      poly(p[3],15,67,76,13,150,86,80,156);
      poly(p[2],38,82,139,17,188,63,103,165);
      poly(p[4],27,55,47,29,134,56,77,128);
      poly(p[4],65,62,157,32,174,65,98,129);
    }
    for(const {x,y,kind} of items) {
      if (kind==="decor") continue;
      const end=93+(91-x)*.16;
      line(leaf[0],x-2,y,91,157,5);
      line(leaf[2],x-1,y,92,157,3);
      line(leaf[0],91,157,end,204+(x%11),5);
      line(leaf[3],92,157,end+1,204+(x%11),2);
      const a=Math.atan2(156-y,93-x);
      for(const s of [-1,1]) {
        const u=x*.78+93*.22+11*s,v=y*.78+156*.22;
        oval(leaf[0],u,v,20,8,a+s*.87);
        oval(leaf[2],u,v,19,6.8,a+s*.87);
        oval(leaf[3],u-1,v-2,15,3,a+s*.87);
        line(leaf[1],u-12*Math.cos(a+s*.87),v-12*Math.sin(a+s*.87),u+12*Math.cos(a+s*.87),v+12*Math.sin(a+s*.87));
      }
    }
    if(wrapped) {
      poly(p[0],75,151,107,155,123,214,85,221,58,210);
      poly(p[2],77,155,105,157,120,212,85,218,61,209);
      poly(p[3],85,158,99,158,98,214,77,217);
      poly(p[1],92,165,97,179,105,214,94,215);
      poly(p[0],12,66,138,123,100,173,75,163);
      poly(p[2],16,70,135,125,100,170,76,161);
      poly(p[3],16,70,133,123,81,143);
      poly(p[4],16,70,136,124,132,128,21,78);
      poly(p[1],29,93,91,139,83,156);
      poly(p[0],65,145,191,63,110,167,88,171);
      poly(p[3],68,145,183,71,109,165,89,168);
      poly(p[4],68,145,187,67,177,82,76,149);
      poly(p[2],76,149,135,112,86,159);
      poly(p[1],90,162,154,103,110,164);
    }
    for(const item of items) {
      const {x,y,shape,color,size}=item;
      const r=size/2;
      sheet.globalAlpha=.23;
      sheet.drawImage(sprite(shape,color),x-r+1,y-r+3,size,size);
      sheet.globalAlpha=1;
      sheet.drawImage(sprite(shape,color),x-r,y-r,size,size);
    }
    if (ribbon.shape!=="none") bow(pixels(sheet),colors[ribbon.color],ribbon.shape,92,157,.91);
  }

  const font = size => size+'px Sierra, "Segoe UI", sans-serif';
  // Se ajusta el texto completo, incluso con saltos de línea o palabras largas.
  function linesFor(ctx,text,width) {
    const lines=[];
    for(const para of text.trim().replace(/\n{3,}/g,"\n\n").split("\n")) {
      let line="";
      for (const word of para.split(/\s+/)) {
        if (line && ctx.measureText(line+" "+word).width>width) {
          lines.push(line); line="";
        }
        if (line) line+=" ";
        for (const char of word) {
          if(ctx.measureText(line+char).width>width) {lines.push(line);line="";}
          line+=char;
        }
      }
      lines.push(line);
    }
    return lines;
  }
  // La tarjeta se inclina sobre la misma cuadrícula de 240 × 232 que las flores.
  // El margen transparente permite girarla sin suavizar el contorno de papel.
  function stationery() {
    const note=surface(116,92);
    note.translate(58,46);
    note.imageSmoothingEnabled=false;
    const {box}=pixels(note);
    box("#692d3680",-49,-36,103,79);
    box("#803445",-52,-39,104,78);
    box("#fff5d4",-51,-38,102,75);
    box("#eab472",-51,35,102,3);
    box("#f3bb8cdd",-17,-43,34,11);
    for(let x=-15;x<17;x+=5) box("#fff6c3b0",x,-42,2,9);
    for(let x=-43;x<43;x+=4) box("#d89c75",x,17,2,1);
    note.drawImage(sprite("heart","Rosa"),31,-35,14,14);
    return note.canvas;
  }
  const paperNote=stationery();
  const angle=.114;
  function drawNoteText(ctx,message,name,preview) {
    ctx.save();
    ctx.translate(1062,1068);
    ctx.rotate(angle);
    let size=43, lines;
    const text=message.trim() || (preview?"Tu mensaje…":"");
    do {
      ctx.font=font(size);
      lines=linesFor(ctx,text,524);
      if (lines.length*size*1.26<=248) break;
      if (size===21) { lines=linesFor(ctx,text.replace(/\s+/g," "),524); break; }
      size--;
    } while(size>=21);
    ctx.fillStyle=message.trim()?"#553147":"#ad7062";
    ctx.textBaseline="middle";
    lines.forEach((line,i)=>ctx.fillText(line,-260,-47+(i-(lines.length-1)/2)*size*1.26,524));
    ctx.fillStyle="#973d56";
    ctx.font=font(34);
    ctx.fillText("Para:",-258,153);
    ctx.fillStyle="#553147";
    ctx.fillText(name.trim() || (preview?"…":""),-118,153,375);
    ctx.restore();
  }

  function drawLegend(ctx,legend,h) {
    ctx.fillStyle="#fff3d3";
    ctx.fillRect(0,1392,1440,h-1392);
    ctx.font=font(42); ctx.fillStyle="#923652";
    ctx.fillText("Lo que dice tu ramo",60,1460);
    ctx.font=font(34); ctx.fillStyle=dark;
    legend.forEach(({shape,color,name,meaning},i)=>{
      const y=1480+i*84;
      ctx.drawImage(sprite(shape,color),50,y,78,78);
      ctx.fillText(name+" · "+meaning,150,y+52,1228);
    });
  }
  // Las flores y el papel comparten celdas enteras. Las letras se trazan en
  // una cuadrícula más fina para que se lean incluso en pantallas pequeñas.
  const scaled=surface(240,232);
  function drawTable(ctx,tableHeight) {
    const unit=Math.max(1,Math.round(ctx.canvas.width/240));
    const w=Math.ceil(ctx.canvas.width/unit), h=Math.ceil(tableHeight/unit);
    if (scaled.canvas.width!==w) scaled.canvas.width=w;
    if (scaled.canvas.height!==h) scaled.canvas.height=h;
    scaled.imageSmoothingEnabled=false;
    scaled.drawImage(sheet.canvas,0,0,w,h);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(scaled.canvas,0,0,w*unit,h*unit);
  }
  function paint(canvas,state,message,name,legend=[],preview=true) {
    const h=1392+(legend.length?114+legend.length*84:0);
    const ctx=preview ? canvas.getContext("2d") : surface(480,h/3);
    const hasNote=state.items.length || !preview;
    arrange(state);
    if(hasNote) {
      sheet.save();
      sheet.translate(177,178);
      sheet.rotate(angle);
      sheet.drawImage(paperNote,-58,-46);
      sheet.restore();
    }
    drawTable(ctx,preview ? canvas.height : 464);
    ctx.save();
    ctx.scale(ctx.canvas.width/1440,ctx.canvas.height/h);
    if (hasNote) drawNoteText(ctx,message,name,preview);
    else {
      ctx.fillStyle="#fff4d8";
      ctx.fillRect(279,356,882,140);
      ctx.font=font(48);ctx.textAlign="center";ctx.fillStyle=dark;
      ctx.fillText("Elige tu primera flor",720,445);
    }
    if (legend.length) drawLegend(ctx,legend,h);
    ctx.restore();
    if(preview) return;
    canvas.height=h;
    const output=canvas.getContext("2d");
    output.imageSmoothingEnabled=false;
    output.drawImage(ctx.canvas,0,0,canvas.width,canvas.height);
  }
  return {sprite,colors,paint};
})();

