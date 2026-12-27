{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const D = DATOS, fecha = new Date(document.body.dataset.ivFecha), RD = { timeZone: "America/Santo_Domingo" };
const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- textos ---------- */
$$("[data-novia]").forEach(e => e.textContent = D.novia);
$$("[data-novio]").forEach(e => e.textContent = D.novio);
$("[data-corta]").textContent = fecha.toLocaleDateString("es-DO", { ...RD, day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, " · ");
const larga = fecha.toLocaleDateString("es-DO", { ...RD, weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
$("[data-larga]").textContent = larga[0].toUpperCase() + larga.slice(1);
const dia = fecha.toLocaleDateString("es-DO", { ...RD, weekday: "long" }); $("[data-dia]").textContent = `${dia[0].toUpperCase() + dia.slice(1)}, ${D.lugares[0].inicio}`;
$("#lista-lugares").innerHTML = D.lugares.map(l => `
  <article class="evento">
    <div class="arco rv"><img src="${esc(l.img)}" alt="" loading="lazy"></div>
    <h2 class="script rv">${esc(l.titulo)}</h2>
    <p class="hora rv">${esc(l.hora)}</p>
  </article>`).join("");
$("#sitio").textContent = D.sitio;
if (D.direccion) { $("#direccion").textContent = D.direccion; $("#direccion").hidden = false; }
if (D.maps) { $("#btn-mapa").href = D.maps; $("#btn-mapa").hidden = false; }
$("#tonos").innerHTML = D.tonos.map(([k, n]) => `<li class="rv"><img src="img/tono-${k}.webp" alt="" loading="lazy">${esc(n)}</li>`).join("");
$("#rollo").innerHTML = D.galeria.map((f, i) => `<figure class="rv"><img src="${esc(f)}" alt="Foto ${i + 1} de los novios" ${i > 1 ? 'loading="lazy"' : ""} width="880" height="1100"></figure>`).join("");
const copia = n => `<p>${esc(n)}<button data-copy="${esc(n)}" aria-label="Copiar ${esc(n)}">Copiar</button></p>`;
$("#cuentas").innerHTML = `<div class="cta"><b>${esc(D.titular.nombre)}</b><span>Cédula</span>${copia(D.titular.cedula)}</div>` +
  D.cuentas.map(c => `<div class="cta"><b>${esc(c.banco)}</b><span>${esc(c.tipo)}</span>${copia(c.numero)}</div>`).join("");
const z = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
$("#btn-calendario").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(`Boda de ${D.novio} y ${D.novia}`) +
  `&dates=${z(fecha)}/${z(new Date(+fecha + 8 * 36e5))}&location=` + encodeURIComponent([D.sitio, D.direccion].filter(Boolean).join(", "));

/* ---------- cuenta regresiva ---------- */
function cuenta() {
  let s = Math.max(0, Math.floor((fecha - Date.now()) / 1000));
  const p = n => String(n).padStart(2, "0");
  $("#cd-d").textContent = Math.floor(s / 86400); $("#cd-h").textContent = p(Math.floor(s / 3600) % 24);
  $("#cd-m").textContent = p(Math.floor(s / 60) % 60); $("#cd-s").textContent = p(s % 60);
}
cuenta(); setInterval(cuenta, 1000);

/* ---------- ranura que imprime fotos ----------
   El papel baja recto y continuo, siempre en píxeles enteros para que la foto se vea nítida.
   Las fotos se van revelando al salir. */
function imprimir(tira, seg, fin) {
  const alto = tira.offsetHeight, figs = [...tira.querySelectorAll("figure")], dpr = window.devicePixelRatio || 1;
  const revela = fuera => figs.forEach(f => { const vis = (fuera - (alto - f.offsetTop - f.offsetHeight)) / f.offsetHeight; f.style.setProperty("--v", (1 - Math.max(0, Math.min(1, vis * .8 - .1))).toFixed(3)); });
  const listo = () => { tira.style.transform = "none"; tira.classList.add("fuera"); fin && fin(); };
  tira.style.visibility = "visible";
  if (calma) return listo();
  const t0 = performance.now(), r = .1; // arranca y frena suave; en el medio la velocidad es pareja
  (function paso(ahora) {
    const u = Math.min(1, Math.max(0, (ahora - t0) / 1000 / seg)), n = 1 - r;
    const v = u < r ? u * u / (2 * r * n) : u > n ? 1 - (1 - u) ** 2 / (2 * r * n) : (u - r / 2) / n;
    tira.style.transform = `translateY(${Math.round((v - 1) * alto * dpr) / dpr}px)`; revela(v * alto);
    if (u < 1) requestAnimationFrame(paso); else listo();
  })(t0);
}

/* ---------- entrada ---------- */
const body = document.body, caja = $("#sobre"), audio = $("#audio"), bm = $("#musica");
let quiere = false, abierta = false;
const suena = () => audio.play().then(() => bm.classList.add("on")).catch(() => bm.classList.remove("on"));
function portada() {
  // hasta aquí todo el fondo es papel, también detrás de la hora y la batería; ahora pasa a vino
  document.documentElement.classList.remove("con-sobre"); document.querySelector("meta[name=theme-color]").content = "#5b0c20";
  body.classList.add("lista");
  const ap = $$(".portada .ap"), t = calma ? [0, 0, 0] : [350, 850, 1600];
  ap.slice(0, 3).forEach((e, i) => setTimeout(() => e.classList.add("in"), t[i]));
  setTimeout(() => imprimir($("#tira"), 4.2, () => {
    ap[3].classList.add("in"); body.classList.remove("cerrada"); bm.classList.add("ver");
  }), calma ? 0 : 2250);
}
let S = calma ? null : Sobre({ lienzo: $("#lienzo"), alAbrir: () => { caja.classList.add("fuera"); portada(); }, alTerminar: () => caja.remove() });
if (S) S.listo.then(() => caja.classList.add("viva")).catch(() => { S = null; }); 
function abrir() {
  if (abierta) return; abierta = true; quiere = true; suena();
  caja.classList.add("abriendo");
  if (S) S.abrir(); else { caja.classList.add("sin3d"); setTimeout(portada, 500); setTimeout(() => caja.remove(), 1000); }
}
caja.addEventListener("click", abrir);
caja.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); } });
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
scrollTo(0, 0);
bm.addEventListener("click", () => { if (audio.paused) { quiere = true; suena(); } else { quiere = false; audio.pause(); bm.classList.remove("on"); } });
document.addEventListener("visibilitychange", () => { if (document.hidden) audio.pause(); else if (quiere) suena(); });
$("#otra").addEventListener("click", () => { scrollTo(0, 0); location.reload(); });

/* ---------- al bajar ---------- */
const ve = new IntersectionObserver(l => {
  let n = 0; // los que entran juntos aparecen uno detrás del otro
  l.forEach(e => { if (!e.isIntersecting || !abierta) return; e.target.style.setProperty("--d", Math.min(n++, 6) * .11 + "s"); e.target.classList.add("in"); ve.unobserve(e.target); });
}, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
$$(".rv, .curva").forEach(e => ve.observe(e));

/* ---------- galería ---------- */
const rollo = $("#rollo"), fs = [...rollo.children];
const actual = () => fs.reduce((m, f, i) => Math.abs(f.offsetLeft + f.offsetWidth / 2 - rollo.scrollLeft - rollo.clientWidth / 2) < m[0] ? [Math.abs(f.offsetLeft + f.offsetWidth / 2 - rollo.scrollLeft - rollo.clientWidth / 2), i] : m, [1e9, 0])[1];
const ir = d => { const f = fs[(actual() + d + fs.length) % fs.length]; rollo.scrollTo({ left: f.offsetLeft + f.offsetWidth / 2 - rollo.clientWidth / 2, behavior: calma ? "auto" : "smooth" }); };
const pos = () => $("#pos").textContent = `${actual() + 1} de ${fs.length}`;
$("#ant").onclick = () => ir(-1); $("#sig").onclick = () => ir(1); rollo.addEventListener("scroll", pos, { passive: true }); pos();
rollo.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); ir(1); } if (e.key === "ArrowLeft") { e.preventDefault(); ir(-1); } });

/* ---------- ventanas y copiar ---------- */
let volver = null;
const cerrar = m => { m.classList.remove("open"); body.classList.remove("fija"); volver && volver.focus(); };
$$("[data-open]").forEach(b => b.addEventListener("click", () => { volver = b; const m = $("#" + b.dataset.open); m.classList.add("open"); body.classList.add("fija"); m.querySelector(".x").focus(); }));
$$(".modal").forEach(m => m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-close]")) cerrar(m); }));
addEventListener("keydown", e => { if (e.key === "Escape") $$(".modal.open").forEach(cerrar); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-copy]"); if (!b) return;
  const viejo = () => { const t = document.createElement("textarea"); t.value = b.dataset.copy; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); };
  (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy).catch(viejo) : Promise.resolve(viejo())).then(() => { b.textContent = "Copiado"; setTimeout(() => b.textContent = "Copiar", 1800); });
});
}
