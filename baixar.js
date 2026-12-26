// OS BOTOES DE BAIXAR DO SITE. Todo "Baixar" leva a instalar.html?baixar=1, e la o download do sistema da pessoa comeca sozinho.
// Os enderecos escritos na pagina sao os da versao do dia em que ela foi montada; este arquivo pergunta ao GitHub qual e a mais nova
// e os troca. Se a pergunta falhar, vale o que esta escrito.
(function () {
  var NOMES = { windows: "Windows", mac: "Mac", linux: "Linux" };
  var FIM = { windows: /x64-setup\.exe$/, mac: /universal\.dmg$/, linux: /amd64\.AppImage$/ };
  var LISTA = "https://api.github.com/repos/rafaelescobardd/cythera-atualizacoes/releases?per_page=15";

  function sistema() {
    var u = navigator.userAgent;
    // o iPad se apresenta como Mac: o toque e que o entrega
    if (/Android|iPhone|iPad|iPod/i.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return "celular";
    if (/Windows/.test(u)) return "windows";
    if (/Macintosh/.test(u)) return "mac";
    if (/CrOS/.test(u)) return "";
    return /Linux|X11/.test(u) ? "linux" : "";
  }
  function todos(q) { return [].slice.call(document.querySelectorAll(q)); }

  function maisNovas() {
    try { var g = JSON.parse(sessionStorage.getItem("cythera-versoes")); if (g) return Promise.resolve(g); } catch (e) {}
    var pressa = new Promise(function (r) { setTimeout(function () { r(null); }, 2500); });
    var pergunta = fetch(LISTA).then(function (r) { return r.ok ? r.json() : null; }).then(function (vs) {
      if (!vs) return null;
      var d = {};
      // o Mac sai com menos frequencia: cada sistema fica com a versao mais nova que tem o arquivo dele
      vs.forEach(function (v) {
        if (v.draft || v.prerelease) return;
        Object.keys(FIM).forEach(function (s) {
          if (d[s]) return;
          var a = v.assets.filter(function (x) { return FIM[s].test(x.name); })[0];
          if (a) d[s] = { url: a.browser_download_url, versao: v.tag_name.replace(/^v/, ""), mb: Math.round(a.size / 1048576) };
        });
      });
      try { sessionStorage.setItem("cythera-versoes", JSON.stringify(d)); } catch (e) {}
      return d;
    }).catch(function () { return null; });
    return Promise.race([pergunta, pressa]);
  }

  var eu = sistema();
  // o botao grande diz o sistema da pessoa, e fica so com o desenho dele
  todos("[data-baixar-grande]").forEach(function (b) {
    var t = b.querySelector("[data-nome]");
    if (eu === "celular") t.textContent = "Para computador, grátis";
    if (NOMES[eu]) {
      t.textContent = "Baixar para " + NOMES[eu];
      [].slice.call(b.querySelectorAll("svg")).forEach(function (d, i) { if (["windows", "linux", "mac"][i] !== eu) d.style.display = "none"; });
    }
  });

  var topo = document.getElementById("baixando");
  if (!topo) return;
  var pedido = new URLSearchParams(location.search).get("baixar");
  var qual = NOMES[pedido] ? pedido : eu;
  if (NOMES[qual]) {
    var c = document.querySelector('[data-sistema="' + qual + '"]');
    c.classList.add("seu-sistema");
  }
  if (eu === "celular" && !NOMES[pedido]) { topo.setAttribute("data-estado", "celular"); }

  function vestir(d) {
    if (!d) return;
    Object.keys(d).forEach(function (s) {
      todos('[data-arquivo="' + s + '"]').forEach(function (a) { a.href = d[s].url; });
      todos('[data-versao="' + s + '"]').forEach(function (a) { a.textContent = "versão " + d[s].versao + ", " + d[s].mb + " MB"; });
    });
  }
  var espera = maisNovas().then(vestir);
  if (pedido && NOMES[qual]) {
    // some do endereco, para recarregar a pagina nao baixar de novo
    history.replaceState(null, "", location.pathname);
    topo.setAttribute("data-estado", "baixando");
    todos("[data-nome-do-sistema]").forEach(function (x) { x.textContent = NOMES[qual]; });
    var outra = document.getElementById("de-novo");
    espera.then(function () {
      var a = document.querySelector('[data-sistema="' + qual + '"] [data-arquivo]');
      outra.href = a.href;
      location.href = a.href;
    });
  }
})();
