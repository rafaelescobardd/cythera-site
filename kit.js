// AS PECAS DO SITE QUE SE MEXEM: o menu do telefone, as janelas, e a vela que anda pelos caminhos.
(function () {
  function todos(q, e) { return [].slice.call((e || document).querySelectorAll(q)); }
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // o menu do telefone
  var bm = document.querySelector(".abre-menu"), menu = document.getElementById("menu");
  function oMenu(abre) { menu.classList.toggle("aberto", abre); bm.setAttribute("aria-expanded", abre); bm.textContent = abre ? "Fechar" : "Menu"; }
  if (bm) bm.addEventListener("click", function () { oMenu(!menu.classList.contains("aberto")); });

  // um botao cheio por tela: o do alto so se enche quando nenhum dos grandes esta a vista
  var alto = document.querySelector(".baixa-do-alto"), grandes = todos("main .botao.cheio, main .baixar-sistema"), aVista = [];
  if (alto && "IntersectionObserver" in window) {
    var og = new IntersectionObserver(function (es) {
      es.forEach(function (x) { aVista = aVista.filter(function (b) { return b !== x.target; }); if (x.isIntersecting) aVista.push(x.target); });
      alto.classList.toggle("cheio", !aVista.length);
    });
    grandes.forEach(function (b) { og.observe(b); });
    if (!grandes.length) alto.classList.add("cheio");
  }

  // A VELA: so um video toca por vez, o do caminho aceso. Quando ele acaba, ela passa ao seguinte que esta na tela.
  var cs = todos(".caminho"), acesa = null, visiveis = [], aberta = null, deQuem = null;
  function acender(c) {
    if (c === acesa) return;
    if (acesa) { acesa.classList.remove("acesa"); acesa.querySelector("video").pause(); }
    acesa = c;
    if (!c) return;
    c.classList.add("acesa");
    tocar(c.querySelector("video"));
  }
  function tocar(v) { if (!calmo && !aberta) { if (v.ended) v.currentTime = 0; v.play().catch(function () {}); } }
  if (cs.length && "IntersectionObserver" in window) {
    var oc = new IntersectionObserver(function (es) {
      es.forEach(function (x) { x.target.aVista = x.isIntersecting; });
      visiveis = cs.filter(function (c) { return c.querySelector(".tela").aVista; });
      if (visiveis.indexOf(acesa) < 0) acender(visiveis[0] || null);
    }, { threshold: 0.6 });
    cs.forEach(function (c) {
      oc.observe(c.querySelector(".tela"));
      c.addEventListener("mouseenter", function () { acender(c); });
      c.addEventListener("focusin", function () { acender(c); });
      c.querySelector("video").addEventListener("ended", function () {
        var i = visiveis.indexOf(c), p = visiveis[(i + 1) % visiveis.length];
        if (p === c || !p || c.matches(":hover")) tocar(this); else acender(p);
      });
    });
  }

  // o Pix da pagina de apoio
  var bp = document.getElementById("botao-pix"), pix = document.getElementById("pix-aberto"), bc = document.getElementById("botao-copiar");
  if (bp) bp.addEventListener("click", function () { pix.hidden = !pix.hidden; bp.textContent = pix.hidden ? "Mostrar o Pix" : "Esconder o Pix"; bp.setAttribute("aria-expanded", !pix.hidden); });
  if (bc) bc.addEventListener("click", function () {
    var c = document.getElementById("codigo-pix");
    function ok() { bc.textContent = "Copiado"; setTimeout(function () { bc.textContent = "Copiar o código"; }, 2500); }
    function aMao() { var r = document.createRange(); r.selectNodeContents(c); var s = getSelection(); s.removeAllRanges(); s.addRange(r); if (document.execCommand("copy")) ok(); }
    if (navigator.clipboard) navigator.clipboard.writeText(c.textContent.trim()).then(ok, aMao); else aMao();
  });

  // as janelas
  function abrir(n, quem) {
    var m = document.querySelector('[data-modal="' + n + '"]'); if (!m) return;
    if (acesa) acesa.querySelector("video").pause();
    aberta = m; deQuem = quem; m.hidden = false; document.documentElement.style.overflow = "hidden";
    m.querySelector("button").focus();
    var v = m.querySelector("video"); v.currentTime = 0; if (calmo) v.controls = true; else v.play().catch(function () {});
  }
  function fechar() {
    if (!aberta) return;
    aberta.querySelector("video").pause(); aberta.hidden = true; aberta = null; document.documentElement.style.overflow = "";
    if (deQuem) deQuem.focus({ preventScroll: true });
    if (acesa) tocar(acesa.querySelector("video"));
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-fechar]")) return fechar();
    var a = e.target.closest("[data-abrir]"); if (a) abrir(a.getAttribute("data-abrir"), a.querySelector(".ver"));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (aberta) fechar(); else if (menu && menu.classList.contains("aberto")) { oMenu(false); bm.focus(); } return; }
    if (e.key !== "Tab" || !aberta) return;
    // o Tab nao sai da janela
    var f = todos("a[href],button,video[controls]", aberta), u = f[f.length - 1];
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); u.focus(); }
    else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); f[0].focus(); }
  });
})();
