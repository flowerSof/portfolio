"use strict";

(() => {
  const arcade = $("#juegos");
  const bar = $(".arcade-bar");
  const intro = $(".dialog");
  const comment = $("#comment");
  const covers = new Image();
  covers.src = "imagenes/juegos.png";
  drawPixelImage(covers, $(".bouquet-cover canvas"), 224, 0, 2);
  drawPixelImage(covers, $(".pairs-cover canvas"), 224, 1, 2);
  let tips, current = 0;
  function say(...lines) {
    tips = lines;
    current = 0;
    comment.textContent = lines[0];
  }
  $(".cat-tip").onclick = () => {
    current = (current+1)%tips.length;
    comment.textContent = tips[current];
    chime([784]);
  };
  function showBar() {
    bar.classList.toggle("visible",intro.getBoundingClientRect().bottom <= 1);
  }
  new IntersectionObserver(showBar).observe(intro);
  window.addEventListener("resize", showBar);

  const views = {juegos:$(".lobby"), flowerme:$(".florist"), pares:$(".memory")};
  function showGame() {
    const hash = location.hash.slice(1);
    const target = Object.hasOwn(views,hash) ? hash : "juegos";
    for(const [name,view] of Object.entries(views)) view.hidden = name !== target;
    if (target==="flowerme") {
      if (!state.paper) example();
      else render();
      if ($("#finish").hidden) {
        say("¡Miau! Añade flores o arrástralas por la mesa.", "Toca una flor del ramo para cambiarle el color.", "Toca la tarjeta si ya tienes una dedicatoria.");
      } else noteTip();
    } else if (target==="pares") {
      if (!$(".deck").children.length) deal();
      else memoryTip();
    } else {
      say("¡Hora de jugar! ¿Armamos un ramo o buscamos parejas?", "En FlowerMe, cada flor tiene algo que decir.", "¿Recuerdas dónde está cada concha? ¡Probemos tu memoria!");
    }
    if (hash===target) {
      const heading = views[target].querySelector("h2");
      document.title = heading.textContent.trim()+" · Sofia Flores";
      arcade.scrollIntoView({block:"start"});
      heading.focus({preventScroll:true});
    } else if (hash==="mapa") window.scrollTo(0,0);
    showBar();
  }
  window.addEventListener("hashchange",showGame);
  window.addEventListener("pageshow",showBar);
  document.addEventListener("keydown", event => {
    if (event.key!=="Escape" || viewer.open || !bar.classList.contains("visible") || !panel.hidden) return;
    if (!$("#finish").hidden && !views.flowerme.hidden) edit(false);
    else if (views.juegos.hidden) location.hash="juegos";
    else location.hash="mapa";
  });

  // Los significados son interpretaciones de Capuchino para las dedicatorias.
  const parts = {
    flower: ["Flores", [
      ["rose","Rosa","Rosa","Amor y cariño"],
      ["sun","Girasol","Miel","Alegría y admiración"],
      ["tulip","Tulipán","Carmín","Amor sincero"],
      ["daisy","Margarita","Blanco","Inocencia y nuevos comienzos"],
      ["lily","Lirio","Crema","Esperanza y renovación"],
      ["peony","Peonía","Rosa","Buena fortuna"],
      ["poppy","Amapola","Carmín","Recuerdo y consuelo"],
      ["gerbera","Gerbera","Mandarina","Entusiasmo"],
      ["cosmos","Cosmos","Rosa","Armonía"],
      ["dahlia","Dalia","Lila","Fortaleza interior"],
      ["anemone","Anémona","Cielo","Ilusión por lo que viene"],
      ["daffodil","Narciso","Crema","Un nuevo comienzo"],
      ["hydrangea","Hortensia","Cielo","Gratitud"],
      ["orchid","Orquídea","Lila","Belleza y admiración"],
      ["chrysanthemum","Crisantemo","Miel","Amistad duradera"],
      ["sakura","Flor de cerezo","Rosa","Disfrutar el presente"]
    ]],
    filler: ["Complementos", [
      ["lavender","Lavanda","Lila","Calma y serenidad"],
      ["gypsophila","Velo de novia","Blanco","Amor duradero"],
      ["mimosa","Mimosa","Miel","Sensibilidad y afecto"],
      ["berries","Bayas","Carmín","Abundancia"],
      ["fern","Helecho","Oliva","Sinceridad"],
      ["eucalyptus","Eucalipto","Menta","Protección y bienestar"]
    ]],
    decor: ["Adornos", [
      ["butterfly","Mariposa","Lila"],["stars","Destellos","Miel"],
      ["heart","Corazón","Carmín"],["pearls","Perlas","Blanco"]
    ]],
    paper: ["Papel",["Kraft","Rosa","Lila","Cielo","Menta","Blanco","Crema","Miel"].map(c=>["paper",c,c]).concat([["none","Sin papel","Kraft"]])],
    ribbon: ["Lazos",[
      ["bow","Clásico","Carmín"],["silk","Cinta larga","Rosa"],["knot","Lazo corto","Lila"],["none","Sin lazo","Rosa"]
    ]]
  };
  const palettes = Object.keys(floralArt.colors);
  const catalog = {};
  const flowers = $("#bouquet");
  const shelves = $(".shelves");
  const options = $(".options");
  const [previousPieces,morePieces] = document.querySelectorAll(".page-pieces");
  function pageButtons() {
    previousPieces.disabled=options.scrollLeft<1;
    morePieces.disabled=options.scrollLeft+options.clientWidth>=options.scrollWidth-1;
  }
  previousPieces.onclick=()=>options.scrollBy(-options.clientWidth,0);
  morePieces.onclick=()=>options.scrollBy(options.clientWidth,0);
  options.addEventListener("scroll",pageButtons);
  new ResizeObserver(pageButtons).observe(options);
  const swatches = $(".colors");
  const message = $("#message");
  const recipient = $("#recipient");
  let shelf="flower";
  let state={items:[], selected:"ribbon"};
  const undo=[];
  function thumbnail(item) {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=60;
    canvas.setAttribute("aria-hidden","true");
    canvas.getContext("2d").drawImage(floralArt.sprite(item.shape,item.color),0,0);
    return canvas;
  }
  function button(label,handler) {
    const btn=textElement("button",label);
    btn.type="button";
    btn.onclick=handler;
    return btn;
  }
  for (const [kind,[label,rows]] of Object.entries(parts)) {
    catalog[kind]=rows.map(([shape,name,color,meaning])=>({shape,name,color,meaning,kind}));
    const btn=button(label,()=>displayShelf(kind));
    if (kind==="flower") btn.title="Flores centrales";
    btn.dataset.kind=kind;
    shelves.append(btn);
  }

  function displayShelf(kind) {
    shelf=kind;
    for (const btn of shelves.children) btn.setAttribute("aria-pressed",String(btn.dataset.kind===kind));
    options.replaceChildren();
    for(const item of catalog[kind]) {
      const btn=button(item.name,()=>choose(item));
      btn.className="piece";
      btn.title=item.meaning ? item.name+" · "+item.meaning : item.name;
      btn.prepend(thumbnail(item));
      const count=textElement("span","");
      count.className="qty";
      count.setAttribute("aria-hidden","true");
      btn.append(count);
      options.append(btn);
    }
    options.scrollTo(0,0);
    pageButtons();
    if(kind==="paper" || kind==="ribbon") state.selected=kind;
    render();
  }

  function selected() {
    return typeof state.selected==="string" ? state[state.selected] : state.items[state.selected];
  }
  function noteList() {
    const seen=new Set();
    return state.items.filter(item=>{
      if(!item.meaning || seen.has(item.shape)) return false;
      seen.add(item.shape);
      return true;
    });
  }
  function repaint() {
    floralArt.paint(flowers,state,message.value,recipient.value);
  }
  function sizeTable() {
    const bounds=flowers.parentElement.getBoundingClientRect();
    if (!bounds.width || !state.paper) return;
    fitPixelGrid(flowers,bounds,480);
    repaint();
  }
  new ResizeObserver(sizeTable).observe(flowers.parentElement);
  window.addEventListener("resize",sizeTable);
  function explain(item) {
    const tip=item.meaning ? item.name+" · "+item.meaning+"." : "¡Qué bonito queda! Puedes probar otros colores.";
    say(tip, "Elige un color para la pieza seleccionada.", "Arrastra las flores para acomodar el ramo a tu gusto.");
  }
  function render() {
    repaint();
    const piece=selected();
    const hasFlowers=state.items.some(item=>item.meaning);
    $("#undo").disabled=!undo.length;
    $("#remove").disabled=typeof state.selected!=="number";
    $("#clear").disabled=!state.items.length;
    $("#write-note").disabled=$("#download").disabled=!hasFlowers;
    $("#meaning").replaceChildren();
    if(piece) {
      $("#meaning").append(textElement("strong",piece.name),piece.meaning?" · "+piece.meaning:"");
    } else $("#meaning").textContent="Elige una flor para empezar.";
    for(const [i,btn] of [...options.children].entries()) {
      const item=catalog[shelf][i];
      const same=o=>o?.kind===shelf && o.shape===item.shape && (shelf!=="paper" || item.color===o.color);
      const n=state.items.filter(same).length;
      btn.setAttribute("aria-pressed",String(same(piece)));
      btn.querySelector(".qty").hidden=n===0;
      btn.querySelector(".qty").textContent=n;
    }
    swatches.hidden=!piece || piece.shape==="none" || piece.kind==="paper";
    for(const btn of swatches.children) btn.setAttribute("aria-pressed",String(btn.title===piece?.color));
    if (!$("#finish").hidden) {
      const list=$(".meanings");
      list.replaceChildren();
      for (const item of noteList()) {
        const li=textElement("li","");
        li.append(thumbnail(item),textElement("span",item.name+" · "+item.meaning));
        list.append(li);
      }
    }
  }
  for(const color of palettes) {
    const btn=button("",()=>{
      if(!selected() || selected().color===color) return;
      save();
      selected().color=color;
      render(); chime([660]);
    });
    btn.className="swatch";
    btn.title=color;
    btn.setAttribute("aria-label","Color "+color);
    btn.style.setProperty("--shade",floralArt.colors[color][2]);
    swatches.append(btn);
  }

  function save() {
    undo.push(structuredClone(state));
    if (undo.length>60) undo.shift();
  }
  function add(item,x,y) {
    const size={flower:60, filler:54, decor:40}[item.kind];
    state.items.push({...item,x,y,size});
    state.selected=state.items.length-1;
  }
  const slots={
    flower:[[97,77],[64,58],[130,53],[52,91],[142,88],[95,39],[81,101],[116,100],[42,64],[159,66],[76,36],[116,38],[84,66],[116,72],[103,97]],
    filler:[[42,52],[149,49],[93,31],[33,83],[169,72],[69,36],[136,84]],
    decor:[[193,68],[35,124],[157,118],[50,32],[172,29],[108,114]]
  };
  function choose(item) {
    if (slots[item.kind]) {
      if(state.items.length>=40) {
        say("¡La mesa está llena! Quita una pieza para añadir otra.", "Selecciona una pieza y pulsa Quitar pieza.");
        return;
      }
      save();
      const places=slots[item.kind];
      const occupied=([x,y])=>state.items.some(other=>Math.hypot(other.x-x,other.y-y)<19);
      const place=places.find(pos=>!occupied(pos)) || places[state.items.length%places.length];
      add(item,...place);
    } else {
      save();
      state[item.kind]={...item};
      state.selected=item.kind;
    }
    render(); explain(item); chime([523,659]);
  }
  function example() {
    state.paper={...catalog.paper[0]};
    state.ribbon={...catalog.ribbon[0]};
    for(const [shape,x,y] of [["lavender",42,56],["eucalyptus",148,46],["gypsophila",94,35],["tulip",118,45],
      ["sun",69,56],["rose",50,90],["daisy",145,74],["rose",102,77],["gypsophila",76,104],["sun",125,105],["daisy",81,87]]) {
      add([...catalog.flower,...catalog.filler].find(item=>item.shape===shape),x,y);
    }
    displayShelf("flower");
  }
  $("#undo").onclick=()=>{
    if (!undo.length) return;
    state=undo.pop();
    if(!state.items.some(item=>item.meaning)) edit(false);
    else render();
  };
  function remove(clear) {
    if(!clear && typeof state.selected!=="number") return;
    save();
    if(clear) state.items=[];
    else state.items.splice(state.selected,1);
    state.selected=state.items.length ? state.items.length-1 : null;
    if (!state.items.some(item=>item.meaning)) edit(false);
    else render();
    say(clear?"¡Mesa lista! Empieza con tu flor favorita.":"Puedes recuperar la pieza con Deshacer.", "¡Prueba distintas combinaciones!");
  }
  $("#remove").onclick=()=>remove(false);
  $("#clear").onclick=()=>remove(true);

  // Los controles, el dibujo y el PNG comparten las coordenadas de 240 × 232.
  let drag;
  function coords(event) {
    const rect=flowers.getBoundingClientRect();
    return [(event.clientX-rect.left)*240/rect.width,(event.clientY-rect.top)*232/rect.height];
  }
  function move(piece,x,y) {
    piece.x=Math.round(Math.max(28,Math.min(209,x)));
    piece.y=Math.round(Math.max(27,Math.min(piece.kind==="decor"?127:113,y)));
    repaint();
  }
  flowers.onpointerdown=event=>{
    if(!event.isPrimary || event.button!==0) return;
    const [x,y]=coords(event);
    if (y>139 && x>125 && !$("#write-note").disabled) {edit(true); return;}
    if (Math.hypot(x-92,y-157)<26) {edit(false);displayShelf("ribbon");return;}
    const index=state.items.findLastIndex(p=>Math.hypot(p.x-x,p.y-y)<p.size*.39);
    if(index<0) return;
    state.selected=index;
    const piece=selected();
    drag={id:event.pointerId,x:x-piece.x,y:y-piece.y,moved:false};
    flowers.setPointerCapture(event.pointerId);
    if (shelf!==piece.kind && $("#finish").hidden) displayShelf(piece.kind);
    else render();
    explain(piece);
  };
  flowers.onpointermove=event=>{
    if(!drag || event.pointerId!==drag.id) return;
    const [x,y]=coords(event);
    const piece=selected();
    if(!drag.moved) {
      if(Math.hypot(piece.x+drag.x-x,piece.y+drag.y-y)<2) return;
      save();
      state.items.push(...state.items.splice(state.selected,1));
      state.selected=state.items.length-1;
      drag.moved=true;
    }
    move(piece,x-drag.x,y-drag.y);
  };
  flowers.onlostpointercapture=()=>{drag=null;};
  flowers.onkeydown=event=>{
    if (drag || typeof state.selected!=="number") return;
    if(event.key==="Delete") {remove(false);return;}
    const delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[event.key];
    if(!delta) return;
    event.preventDefault();
    if (!event.repeat) save();
    const p=selected();
    move(p,p.x+delta[0],p.y+delta[1]);
    $("#undo").disabled=false;
  };

  function noteTip() {
    say("Tu nota irá en la tarjeta. ¡No olvides para quién es!", "Si quieres, incluye lo que significa cada flor en tu PNG.");
  }
  function edit(finish) {
    $("#finish").hidden=!finish;
    $("#arrange").hidden=finish;
    render();
    if(finish) {
      noteTip();
      message.focus({preventScroll:true});
      if (message.getBoundingClientRect().bottom>innerHeight) message.scrollIntoView({block:"center"});
    } else if (!views.flowerme.hidden) {
      say("Puedes seguir combinando flores. Guardé tu nota aquí.", "Toca una flor para cambiarle el color.");
    }
  }
  $("#write-note").onclick=()=>edit(true);
  $(".edit-back").onclick=()=>edit(false);
  message.oninput=recipient.oninput=()=>{
    $("#characters").textContent=message.value.length+" / 100";
    repaint();
  };
  async function postcard() {
    await document.fonts.ready;
    const png=document.createElement("canvas");
    png.width=1440;
    floralArt.paint(png,state,message.value,recipient.value,$("#include").checked?noteList():[],false);
    return png;
  }
  $("#preview").onclick=async()=>{
    const png=await postcard();
    const img=new Image();
    img.alt="Vista previa del ramo y la dedicatoria";
    img.src=png.toDataURL();
    await img.decode();
    showPhoto(img);
  };
  $("#download").onclick=async()=>{
    const png=await postcard();
    png.toBlob(blob=>{
      if(!blob) {say("No pude crear la imagen. Inténtalo otra vez.","Tu ramo sigue aquí.");return;}
      const link=document.createElement("a");
      link.href=URL.createObjectURL(blob);
      link.download="FlowerMe.png";
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      say("¡Tu ramo está listo para regalar!", "Puedes volver a editarlo y descargar otra versión.");
      chime([523,659,784]);
    });
  };

  // Las cartas se dibujan con una pequeña paleta compartida con la bahía.
  const faces=[
    ["Estrella de mar",["......##......",".....#rr#.....",".....#wr#.....",".....#rr#.....","#####rwr#####.","#orrrrrrrrrro#",".#orwrrrwrrr#.","..#orrrwrrr#..","...#rrrwrr#...","...#rwrorr#...","..#rrro#rrw#..","..#ro##.#orr#.","..#o#....##o#.","..##.......##."]],
    ["Concha",[".....####.....","...##wppp##...","..#wp#pp#wp#..",".#wwp#pp#pww#.","#wpwp#pp#pwpw#","#pp#p#pp#p#pp#","#pp#p#pp#p#pp#",".#rp#p##p#pr#.","..#rp#pp#pr#..","...#rp##pr#...","....#rppp#....","...#pppppp#...","...########..."]],
    ["Velero",["......#.......",".....##r#.....",".....####.....","....#w##w#....","...#ww##ww#...","..#www##www#..",".#wwwy##wwyy#.","#######.#####.","......#.......","##############",".#rrrroooooo#.","..#ooooooo##..",".bb########bb.","..accaacacca.."]],
    ["Pez",["..............","......###.....",".....#yyy#....","...##yrrry##..","..#ywwrrrww#.#",".#yywwrrrw###y#","#y#ywwrrrww#ry#","#yyywwrrrww#ry#",".#rywwrrrw###y#","..#rrwrrrwr#.#","...##rrrr##...",".....####....."]],
    ["Cangrejo",[".#..#....#..#.","#r##r#..#r##r#","#rrro#..#orro#",".#ro#....#or#.","..##.#..#.##..","..#w#wwww#w#..",".#rr#rrrr#rr#.","#o#rrrrrrrr#o#",".#rrr####rrr#.","#o#orrrrrro#o#",".#o########o#.","#o#........#o#"]],
    ["Ballena",["....a.a.......",".....a........","...#####......","..#acccc##....",".#accccccb#...","#accccccccb#.#","#cc#ccccccb##a#","#ccccccccccbb#","#wwwccbbcccbb#",".#wwwwwwccbb#.","..##wwwwww##..","....######...."]]
  ];
  const deck=$(".deck");
  const score=$("#score");
  const victory=$("#victory");
  let first,wait,attempts,pairs;
  function memoryTip() {
    say("Destapa dos cartas. ¡Hay seis parejas por encontrar!","Si las cartas son distintas, recuerda dónde estaban.");
  }
  function cardArt(pattern) {
    const c=document.createElement("canvas");
    c.className="face";
    c.setAttribute("aria-hidden","true");
    c.width=c.height=16;
    const ctx=c.getContext("2d");
    const ink={"#":"#462138",r:"#f55a58",o:"#b93442",w:"#fffdf1",p:"#ff92a1",y:"#ffad32",b:"#22558f",c:"#3396d0",a:"#78e5e2"};
    pattern.forEach((row,y)=>[...row].forEach((px,x)=>{
      if(ink[px]) {ctx.fillStyle=ink[px];ctx.fillRect(x+1,y+1,1,1);}
    }));
    return c;
  }
  // Rombos y estrella se trazan por celdas, sin aristas oblicuas suavizadas.
  function drawBack(canvas) {
    const ctx=canvas.getContext("2d");
    const w=canvas.width, h=canvas.height;
    const cx=Math.floor(w/2), cy=Math.floor(h/2);
    function block(x,y,color) {
      ctx.fillStyle=color;
      ctx.fillRect(x+cx,y+cy,1,1);
    }
    for (let row=0;row<h;row++) {
      for (let col=0;col<w;col++) {
        const x=col-cx, y=row-cy;
        const tile=Math.floor((x+y)/6)+Math.floor((x-y)/6);
        block(x,y,tile%2 ? "#1b477e" : "#28659b");
      }
    }
    const length=Math.floor(Math.min(w,h)*.34);
    for(let y=-length;y<=length;y++) {
      for(let x=-length;x<=length;x++) {
        const d=Math.max(Math.abs(x),Math.abs(y))+3*Math.min(Math.abs(x),Math.abs(y));
        if(d>length) continue;
        block(x,y+1,"#372844");
        block(x,y,d>length-3 ? "#db732c" : x+y>0 ? "#ffb22e" : "#ffdf5d");
      }
    }
    for(const sign of [-1,1]) {
      for(let i=0;i<length-3;i++) block(0,i*sign,"#fff5a8");
      for(let i=0;i<length-4;i++) block(i*sign,0,"#fff5a8");
      const x=sign*Math.floor(w*.3), y=sign*Math.floor(h*.28);
      for(let i=-2;i<=2;i++) block(x,y+i,"#ffe481");
      for(let i=-1;i<=1;i++) block(x+i,y,"#fff5a8");
    }
  }
  function sizeCards() {
    if (!deck.clientWidth) return;
    for (const card of deck.children) {
      const bounds=card.getBoundingClientRect();
      const back=card.lastElementChild;
      fitPixelGrid(back,bounds,42);
      drawBack(back);
      const step=Math.max(1,Math.round(bounds.width*devicePixelRatio/22));
      card.firstElementChild.style.transform=`translate(-50%, -50%) scale(${step/devicePixelRatio})`;
    }
  }
  new ResizeObserver(sizeCards).observe(deck);
  window.addEventListener("resize",sizeCards);
  function updateScore() {
    score.textContent="Parejas "+pairs+"/6   ·   Intentos "+attempts;
  }
  function deal() {
    clearTimeout(wait);
    first=wait=null;
    attempts=pairs=0;
    victory.hidden=true;
    $("#restart").textContent="Reiniciar";
    updateScore();
    memoryTip();
    const cards=[...faces,...faces];
    for(let n=cards.length-1;n>0;n--) {
      const j=Math.floor(Math.random()*(n+1));
      [cards[n],cards[j]]=[cards[j],cards[n]];
    }
    deck.replaceChildren();
    cards.forEach(([name,pattern],i)=>{
      const btn=button("",()=>turn(btn,name));
      btn.className="card";
      btn.setAttribute("aria-label","Carta "+(i+1));
      const back=document.createElement("canvas");
      back.className="card-back";
      back.setAttribute("aria-hidden","true");
      btn.append(cardArt(pattern),back);
      deck.append(btn);
    });
    sizeCards();
  }
  function turn(btn,name) {
    if (wait || btn.classList.contains("shown")) return;
    btn.classList.add("shown");
    btn.setAttribute("aria-label",name);
    btn.setAttribute("aria-disabled","true");
    if(!first) {first=btn; chime([523]);return;}
    attempts++;
    const prev=first;
    first=null;
    if (prev.getAttribute("aria-label")===name) {
      pairs++;
      for(const card of [btn,prev]) card.classList.add("matched");
      say("¡Encontraste una pareja! "+name+".", "¡Vamos por otra!");
      chime([659,784]);
      if(pairs===faces.length) {
        victory.textContent="¡Las seis parejas en "+attempts+" intentos!";
        victory.hidden=false;
        $("#restart").textContent="Jugar de nuevo";
        say("¡Lo lograste en "+attempts+" intentos!", "¿Otra ronda? Voy a mezclar las cartas.");
      }
    } else {
      chime([392]);
      say("Estas dos no coinciden. ¡Recuerda dónde están!", "Busca dos dibujos iguales.");
      wait=setTimeout(()=>{
        for(const card of [btn,prev]) {
          card.classList.remove("shown");
          card.removeAttribute("aria-disabled");
          card.setAttribute("aria-label","Carta "+([...deck.children].indexOf(card)+1));
        }
        wait=null;
      },850);
    }
    updateScore();
  }
  $("#restart").onclick=deal;

  showGame();
  document.fonts.ready.then(()=>{if (state.paper) repaint();});
})();
