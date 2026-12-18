/* Maya Devi Holding – Scroll-/Swipe-Steuerung (Snap-Sektionen, Fortschritt, Reveal, Tastatur, Touch). Keine externen Aufrufe. */
(function(){
"use strict";
var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var snap = document.getElementById("snap");
var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
var nav = document.getElementById("nav"), links = document.getElementById("links"), burger = document.getElementById("burger");
var prog = document.getElementById("navProgress"), dotsBox = document.getElementById("dots"), counter = document.getElementById("counter");
var navLinks = Array.prototype.slice.call(links.querySelectorAll("a[data-slide]"));
var current = 0;

/* Punkte-Navigation */
var dots = slides.map(function(s,i){
  var b = document.createElement("button"); b.type = "button";
  b.setAttribute("aria-label", (s.dataset.title || ("Abschnitt " + (i+1))));
  b.title = s.dataset.title || "";
  b.addEventListener("click", function(){ go(i); });
  dotsBox.appendChild(b); return b;
});

function go(i){
  i = Math.max(0, Math.min(slides.length - 1, i));
  slides[i].scrollIntoView({behavior: RM ? "auto" : "smooth", block: "start"});
}
function setActive(i){
  current = i;
  dots.forEach(function(d,k){ d.classList.toggle("active", k === i); });
  navLinks.forEach(function(a){ a.classList.toggle("active", a.dataset.slide === slides[i].id); });
  counter.innerHTML = "<b>" + String(i+1).padStart(2,"0") + "</b> / " + String(slides.length).padStart(2,"0");
}
function onScroll(){
  var max = snap.scrollHeight - snap.clientHeight;
  prog.style.transform = "scaleX(" + (max > 0 ? snap.scrollTop / max : 0) + ")";
  nav.classList.toggle("scrolled", snap.scrollTop > 20);
  var mid = snap.scrollTop + snap.clientHeight * 0.5, best = 0;
  slides.forEach(function(s,i){ if(s.offsetTop <= mid) best = i; });
  if(best !== current) setActive(best);
}
snap.addEventListener("scroll", onScroll, {passive:true});

/* Reveal */
var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
if("IntersectionObserver" in window && !RM){
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, {root: snap, threshold: .12});
  reveals.forEach(function(el){ io.observe(el); });
}else{ reveals.forEach(function(el){ el.classList.add("in"); }); }

/* Anker-Links */
document.addEventListener("click", function(e){
  var a = e.target.closest('a[href^="#"]'); if(!a) return;
  var t = document.getElementById(a.getAttribute("href").slice(1)); if(!t) return;
  e.preventDefault(); go(slides.indexOf(t.closest(".slide"))); closeMenu();
  history.replaceState(null, "", a.getAttribute("href"));
});

/* Tastatur: Pfeile, Bild auf/ab, Leertaste, Pos1/Ende */
document.addEventListener("keydown", function(e){
  if(e.target.closest("input,textarea,select")) return;
  if(e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)){ e.preventDefault(); go(current + 1); }
  else if(e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)){ e.preventDefault(); go(current - 1); }
  else if(e.key === "Home"){ e.preventDefault(); go(0); }
  else if(e.key === "End"){ e.preventDefault(); go(slides.length - 1); }
  else if(e.key === "Escape"){ closeMenu(); }
});

/* Swipe (Touch) – zusätzlich zum nativen Snap, für kurze Wischgesten auf Desktop-Touch & Mobil.
   Wenn eine Sektion höher als der Bildschirm ist (Mobil), wird zuerst innerhalb der Sektion gescrollt. */
var ty = null, tx = null;
snap.addEventListener("touchstart", function(e){ if(e.touches.length === 1){ ty = e.touches[0].clientY; tx = e.touches[0].clientX; } }, {passive:true});
snap.addEventListener("touchend", function(e){
  if(ty === null) return;
  var t = e.changedTouches[0], dy = t.clientY - ty, dx = t.clientX - tx; ty = null;
  if(Math.abs(dy) < 50 || Math.abs(dx) > Math.abs(dy)) return;
  var s = slides[current], top = s.offsetTop, bottom = top + s.offsetHeight;
  if(dy < 0 && snap.scrollTop + snap.clientHeight < bottom - 8) return;
  if(dy > 0 && snap.scrollTop > top + 8) return;
  go(current + (dy < 0 ? 1 : -1));
}, {passive:true});

/* Mausrad auf Desktop: ein Tick = eine Sektion (nur wenn Sektion in den Bildschirm passt) */
var lock = false;
snap.addEventListener("wheel", function(e){
  if(window.innerWidth <= 860 || Math.abs(e.deltaY) < 8) return;
  var s = slides[current];
  if(s.offsetHeight > snap.clientHeight + 4) return;
  e.preventDefault();
  if(lock) return;
  lock = true; go(current + (e.deltaY > 0 ? 1 : -1));
  setTimeout(function(){ lock = false; }, RM ? 50 : 850);
}, {passive:false});

/* Burger */
function closeMenu(){ links.classList.remove("open"); burger.setAttribute("aria-expanded","false"); }
burger.addEventListener("click", function(){ var o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o ? "true" : "false"); });

/* Deep-Link */
var h = location.hash && document.getElementById(location.hash.slice(1));
if(h){ var sl = h.closest(".slide"); if(sl) snap.scrollTop = sl.offsetTop; }
setActive(0); onScroll();
})();
