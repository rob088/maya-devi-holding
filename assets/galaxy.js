/* Holding-Galaxie – Startbildschirm (Canvas-Sternenhimmel + DOM-Planeten) und Unterseiten. Keine externen Bibliotheken. */
(function(){
"use strict";
var H = window.HOLDING; if(!H) return;
var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var MOONS = H.moons || [];
var nodes = [H.hub].concat(H.nodes).concat(MOONS);

/* ---------- Sternenhimmel ---------- */
function stars(canvas, tint){
  var ctx = canvas.getContext("2d"), W=0, Hh=0, S=[], dpr=Math.min(window.devicePixelRatio||1,2);
  function resize(){
    var r = canvas.getBoundingClientRect(); W = r.width; Hh = r.height;
    canvas.width = Math.max(1, W*dpr); canvas.height = Math.max(1, Hh*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
    S = []; var n = Math.round(W*Hh/2600);
    for(var i=0;i<n;i++) S.push({x:Math.random()*W,y:Math.random()*Hh,r:Math.random()*1.3+.2,a:Math.random()*.7+.2,p:Math.random()*6.28,z:Math.random()});
  }
  function draw(t){
    ctx.clearRect(0,0,W,Hh);
    var g = ctx.createRadialGradient(W*.5,Hh*.5,10,W*.5,Hh*.5,Math.max(W,Hh)*.7);
    g.addColorStop(0, tint); g.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=g; ctx.fillRect(0,0,W,Hh);
    for(var i=0;i<S.length;i++){var s=S[i]; var tw = reduce? s.a : s.a*(.65+.35*Math.sin(t/900+s.p));
      ctx.globalAlpha=tw; ctx.fillStyle = s.z>.85 ? "#bfe9ff" : "#ffffff";
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.283); ctx.fill();}
    ctx.globalAlpha=1;
    if(!reduce) requestAnimationFrame(draw);
  }
  resize(); window.addEventListener("resize", resize); requestAnimationFrame(draw);
}

/* ---------- Suche (auf allen Seiten) ---------- */
function setupSearch(base, onPick){
  var inp = document.getElementById("q"), list = document.getElementById("qres");
  if(!inp || !list) return;
  function norm(s){return (s||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss");}
  function render(){
    var q = norm(inp.value.trim()); list.innerHTML="";
    if(!q){ list.classList.remove("open"); inp.setAttribute("aria-expanded","false"); return; }
    var hits = nodes.filter(function(n){ return norm(n.name+" "+(n.short||"")+" "+(n.keywords||"")+" "+(n.desc||"")).indexOf(q)>=0; });
    if(!hits.length){ var li=document.createElement("li"); li.innerHTML='<span style="display:block;padding:8px 10px;color:#a9b6cc">Nichts gefunden</span>'; list.appendChild(li); }
    hits.forEach(function(n){
      var li=document.createElement("li"), a=document.createElement("a");
      a.href = base + n.href;
      a.innerHTML = '<span class="sw" style="background:'+n.color+'"></span><span></span><small></small>';
      a.children[1].textContent = n.name; a.children[2].textContent = n.kind;
      a.addEventListener("click", function(e){ if(onPick){ e.preventDefault(); onPick(n); inp.value=""; list.classList.remove("open"); } });
      li.appendChild(a); list.appendChild(li);
    });
    list.classList.add("open"); inp.setAttribute("aria-expanded","true");
  }
  inp.addEventListener("input", render);
  inp.addEventListener("keydown", function(e){
    if(e.key==="Enter"){ var f=list.querySelector("a"); if(f) f.click(); }
    if(e.key==="Escape"){ inp.value=""; render(); inp.blur(); }
  });
  document.addEventListener("click", function(e){ if(!e.target.closest(".search")) list.classList.remove("open"); });
  document.addEventListener("keydown", function(e){ if(e.key==="/" && document.activeElement!==inp){ e.preventDefault(); inp.focus(); } });
}

/* ---------- Startseite ---------- */
function initGalaxy(){
  var stage = document.getElementById("galaxy"); if(!stage) return;
  var sky = document.getElementById("sky"); stars(sky, H.tint);
  var els = {}, info = document.getElementById("info");
  var view = {x:0,y:0,scale:1,ts:1,tx:0,ty:0};
  var selected = null, flying = null;

  nodes.forEach(function(n){
    var a = document.createElement("a");
    a.className = "planet" + (n.hub ? " hub" : "") + (n.coin ? " coin" : "");
    a.href = n.href; a.dataset.id = n.id; a.style.setProperty("--c", n.color);
    a.setAttribute("aria-label", n.name + " – " + n.kind);
    if(n.moon) a.className += " moonp";
    if(n.living) a.className += " living";
    a.innerHTML = '<span class="orb"></span><span class="lbl"><span class="nm"></span>' + (n.hub ? '<span class="tag">Zentrum</span>' : (n.coin ? '<span class="tag">Coin-Ebene</span>' : (n.living ? '<span class="tag">Untertochter · 3 Villages</span>' : (n.moon ? '<span class="tag">Teil von MyWorld</span>' : '')))) + '</span>';
    a.querySelector(".nm").textContent = n.name;
    a.addEventListener("click", function(e){
      if(moved) { e.preventDefault(); return; }
      if(selected !== n.id){ e.preventDefault(); select(n); }
      /* zweiter Klick auf denselben Planeten öffnet die Unterseite */
    });
    stage.appendChild(a); els[n.id] = a;
  });

  function layout(){
    var r = stage.getBoundingClientRect(), W = r.width, Hh = r.height;
    var small = W < 760;
    var orbit = H.nodes.filter(function(n){return !n.coin;});
    var coins = H.nodes.filter(function(n){return n.coin;});
    var many = orbit.length > 6;
    var sx = small ? (many ? .8 : .82) : 1.25;
    var R = Math.min(W / (2*sx) - (small ? 62 : 120), Hh * (small ? .33 : .36));
    R = Math.max(R, 90);
    H.hub.px = 0; H.hub.py = 0; H.hub.r = small ? 42 : 70;
    orbit.forEach(function(n,i){
      var ang = -Math.PI/2 + i * 2*Math.PI / orbit.length;
      var rr = R * (many && i % 2 ? (small ? .62 : .8) : 1.08);
      if(!many) rr = R * 1.08;
      n.ring = rr; n.sxr = sx;
      n.px = Math.cos(ang)*rr * sx; n.py = Math.sin(ang)*rr;
      n.r = small ? 20 : 32;
      if(n.living) n.r = small ? 26 : 40;
    });
    /* Monde (Teil von MyWorlde) um ihren Planeten */
    MOONS.forEach(function(m,i){
      var par = orbit.filter(function(n){return n.id===m.parent;})[0]; if(!par) return;
      var out = Math.atan2(par.py, par.px);
      var spread = small ? .8 : .62, mr = small ? 52 : 92;
      var a2 = out + (i - (MOONS.length-1)/2) * spread;
      m.px = par.px + Math.cos(a2)*mr; m.py = par.py + Math.sin(a2)*mr;
      m.r = small ? 8 : 12; m.par = par;
    });
    coins.forEach(function(n,i){
      var sg = coins.length === 1 ? 0 : (i === 0 ? -1 : 1);
      n.px = sg * (small ? 78 : 150); n.py = -(R*1.08 + (small ? 58 : 96));
      n.r = small ? 15 : 22;
    });
    stage.classList.toggle("many", many);
    return {W:W,Hh:Hh,sx:sx};
  }
  var size = layout();

  function place(){
    var cx = size.W/2 + view.x, cy = size.Hh/2 + view.y;
    nodes.forEach(function(n){
      var el = els[n.id], x = cx + n.px*view.scale, y = cy + n.py*view.scale, d = n.r*2*Math.max(.7, Math.min(view.scale,1.6));
      el.style.transform = "translate("+x+"px,"+y+"px)";
      var orb = el.querySelector(".orb");
      orb.style.width = d+"px"; orb.style.height = d+"px";
      orb.style.background = "radial-gradient(circle at 32% 28%, #ffffffcc 0%, "+n.color+" 28%, "+shade(n.color)+" 70%, #02040a 100%)";
      orb.style.boxShadow = "0 0 "+(d*.6)+"px "+(d*.12)+"px "+n.color+"66, inset -"+(d*.12)+"px -"+(d*.1)+"px "+(d*.25)+"px rgba(0,0,0,.45)";
      el.querySelector(".lbl").style.top = (d/2 + 6) + "px";
    });
  }
  function shade(hex){ var c = parseInt(hex.slice(1),16), r=(c>>16)&255,g=(c>>8)&255,b=c&255; return "rgb("+Math.round(r*.55)+","+Math.round(g*.55)+","+Math.round(b*.55)+")"; }

  function drawOrbits(){
    /* Umlaufbahnen + Verbindungen werden auf dem Sternen-Canvas als Overlay gezeichnet */
  }
  var octx = sky.getContext("2d");
  function overlay(){
    var dpr = Math.min(window.devicePixelRatio||1,2);
    octx.save();
    var cx = size.W/2 + view.x, cy = size.Hh/2 + view.y;
    H.nodes.forEach(function(n){
      octx.beginPath(); octx.moveTo(cx, cy);
      octx.lineTo(cx + n.px*view.scale, cy + n.py*view.scale);
      octx.strokeStyle = n.coin ? "rgba(243,201,105,.35)" : "rgba(255,255,255,.13)";
      octx.setLineDash(n.coin ? [4,6] : []); octx.lineWidth = 1; octx.stroke();
    });
    octx.setLineDash([]);
    /* Verbindungen Planet -> Monde */
    MOONS.forEach(function(m){ if(!m.par) return;
      octx.beginPath(); octx.moveTo(cx + m.par.px*view.scale, cy + m.par.py*view.scale);
      octx.lineTo(cx + m.px*view.scale, cy + m.py*view.scale);
      octx.strokeStyle = "rgba(160,240,190,.35)"; octx.lineWidth = 1; octx.stroke(); });
    /* Orbitringe (Ellipsen passend zur Planetenverteilung) */
    var orb = H.nodes.filter(function(n){return !n.coin;});
    var rings = {};
    orb.forEach(function(n){ rings[Math.round(n.ring)] = 1; });
    Object.keys(rings).forEach(function(rr){
      octx.beginPath();
      octx.ellipse(cx, cy, rr*size.sx*view.scale, rr*view.scale, 0, 0, 6.283);
      octx.strokeStyle = "rgba(255,255,255,.08)"; octx.stroke();
    });
    octx.restore();
    requestAnimationFrame(overlay);
  }

  function animate(){
    if(reduce){ view.scale=view.ts; view.x=view.tx; view.y=view.ty; place(); return; }
    view.scale += (view.ts - view.scale)*.12; view.x += (view.tx - view.x)*.12; view.y += (view.ty - view.y)*.12;
    place(); requestAnimationFrame(animate);
  }

  function select(n){
    selected = n.id;
    nodes.forEach(function(m){ els[m.id].classList.toggle("active", m.id===n.id); els[m.id].classList.toggle("dim", m.id!==n.id && !m.hub && n.id!==H.hub.id); });
    stage.classList.toggle("stage-moons", !!(n.living || n.moon) && size.W > 760);
    if(n.moon && n.par){ nodes.forEach(function(m){ if(m.id===n.par.id) els[m.id].classList.remove("dim"); }); }
    if(n.hub){ view.ts = 1; view.tx = 0; view.ty = 0; }
    else { view.ts = 1.7; view.tx = -n.px*1.7 - Math.min(size.W*.12, 120)*(size.W>760?1:0); view.ty = -n.py*1.7 + (size.W<=760? size.Hh*.18 : 0); }
    showInfo(n);
  }
  function reset(){
    selected = null; stage.classList.remove("stage-moons"); view.ts = 1; view.tx = 0; view.ty = 0;
    nodes.forEach(function(m){ m && els[m.id].classList.remove("active","dim"); });
    info.hidden = true;
  }
  function showInfo(n){
    info.hidden = false;
    info.querySelector(".kicker").textContent = n.kind;
    info.querySelector("h2").textContent = n.name;
    var d = info.querySelector(".desc"); d.textContent = n.desc || "";
    var f = info.querySelector(".facts"); f.innerHTML = "";
    (n.facts||[]).forEach(function(t){ var li=document.createElement("li"); li.textContent=t; f.appendChild(li); });
    f.hidden = !(n.facts && n.facts.length);
    var go = info.querySelector(".go"); go.href = n.href; go.textContent = n.hub ? "Holding-Seite öffnen" : "Universum öffnen";
    info.querySelector(".ph").hidden = !n.placeholder;
  }

  /* Ziehen / Zoom */
  var drag=null, moved=false, pinch=null;
  stage.addEventListener("pointerdown", function(e){ if(e.target.closest(".planet,.info,.zoomctl,.hintbox")) return; drag={x:e.clientX,y:e.clientY,ox:view.tx,oy:view.ty}; moved=false; sky.classList.add("drag"); });
  window.addEventListener("pointermove", function(e){ if(!drag) return; var dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.hypot(dx,dy)>5) moved=true; view.tx=drag.ox+dx; view.ty=drag.oy+dy; if(reduce){view.x=view.tx;view.y=view.ty;place();} });
  window.addEventListener("pointerup", function(e){ if(drag && !moved && !e.target.closest(".planet,.info,.zoomctl")) reset(); drag=null; sky.classList.remove("drag"); setTimeout(function(){moved=false;},0); });
  stage.addEventListener("wheel", function(e){ e.preventDefault(); view.ts = Math.max(.55, Math.min(3, view.ts * (e.deltaY<0?1.1:.9))); if(reduce){view.scale=view.ts;place();} }, {passive:false});
  document.getElementById("zin").onclick = function(){ view.ts=Math.min(3,view.ts*1.25); };
  document.getElementById("zout").onclick = function(){ view.ts=Math.max(.55,view.ts/1.25); };
  document.getElementById("zhome").onclick = reset;
  info.querySelector(".close").onclick = reset;
  document.addEventListener("keydown", function(e){ if(e.key==="Escape") reset(); });
  var lv = document.getElementById("listBtn");
  if(lv) lv.onclick = function(){ document.body.classList.toggle("list"); lv.textContent = document.body.classList.contains("list") ? "Galaxie-Ansicht" : "Listen-Ansicht"; };

  window.addEventListener("resize", function(){ size = layout(); place(); });
  place(); animate(); overlay();
  setupSearch("", function(n){ select(n); });

  /* Deep-Link ?fokus=<id> */
  var m = /[?&]fokus=([\w-]+)/.exec(location.search);
  if(m){ var t = nodes.filter(function(n){return n.id===m[1];})[0]; if(t) select(t); }
}

/* ---------- Unterseite: rotierender Planet ---------- */
function initSub(){
  var c = document.getElementById("heroCanvas");
  stars(document.getElementById("subbg"), H.tint);
  if(c){
    var col = c.dataset.color || H.hub.color, ctx = c.getContext("2d");
    var draw = function(t){
      var dpr = Math.min(window.devicePixelRatio||1,2), r = c.getBoundingClientRect(), W=r.width;
      if(c.width !== Math.round(W*dpr)){ c.width=Math.round(W*dpr); c.height=Math.round(W*dpr); }
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,W);
      var cx=W/2, cy=W/2, R=W*.3, ph = reduce?0:t/4000;
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(-.35);
      ctx.beginPath(); ctx.ellipse(0,0,R*1.55,R*.42,0,0,6.283); ctx.strokeStyle=col+"88"; ctx.lineWidth=Math.max(2,W*.012); ctx.stroke(); ctx.restore();
      var g = ctx.createRadialGradient(cx-R*.35, cy-R*.4, R*.1, cx, cy, R);
      g.addColorStop(0,"#ffffff"); g.addColorStop(.18,col); g.addColorStop(.75,col); g.addColorStop(1,"#02040a");
      ctx.beginPath(); ctx.arc(cx,cy,R,0,6.283); ctx.fillStyle=g; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,R,0,6.283); ctx.clip();
      for(var i=0;i<5;i++){ var y=cy - R*.6 + i*R*.3; var off = ((ph*R*1.2 + i*37) % (R*2.4)) - R*1.2;
        ctx.fillStyle="rgba(255,255,255,.10)"; ctx.beginPath(); ctx.ellipse(cx+off, y, R*.55, R*.07, -.1, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx+off - R*2.4, y, R*.55, R*.07, -.1, 0, 6.283); ctx.fill(); }
      var sh = ctx.createRadialGradient(cx-R*.3, cy-R*.3, R*.5, cx, cy, R*1.05);
      sh.addColorStop(0,"rgba(0,0,0,0)"); sh.addColorStop(1,"rgba(0,0,0,.6)");
      ctx.fillStyle=sh; ctx.fillRect(cx-R,cy-R,R*2,R*2); ctx.restore();
      ctx.beginPath(); ctx.arc(cx,cy,R*1.08,0,6.283); ctx.strokeStyle=col+"33"; ctx.lineWidth=W*.03; ctx.stroke();
      if(!reduce) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
  setupSearch("../", null);
}

if(document.body.dataset.page === "home") initGalaxy(); else initSub();
})();
