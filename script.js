// Si una imagen todavía no existe, muestra un espacio vacío en su lugar.
document.querySelectorAll(".marco img, .marco-banner img").forEach(function (img) {
  function marcarVacio() {
    img.parentElement.classList.add("sin-imagen");
  }

  if (img.complete && img.naturalWidth === 0) {
    marcarVacio();
  } else {
    img.addEventListener("error", marcarVacio);
  }
});

/* ==========================================================
   COLOR DE FONDO: izquierda = blanco · derecha = negro
   ========================================================== */
(function () {
  var barra = document.createElement("div");
  barra.id = "controles-superiores";
  document.body.appendChild(barra);

  var estilo = document.createElement("style");
  estilo.textContent =
    "#controles-superiores{position:absolute;top:12px;right:12px;z-index:1000;" +
    "display:flex;align-items:center;gap:8px;}" +

    ".selector-tema{display:flex;padding:3px;gap:2px;" +
    "background:rgba(15,20,32,.9);border:1px solid var(--acento,#4da3ff);border-radius:999px;}" +
    ".selector-tema button{width:30px;height:26px;display:flex;align-items:center;justify-content:center;" +
    "background:none;border:none;border-radius:999px;cursor:pointer;padding:0;}" +
    ".selector-tema button:focus-visible{outline:2px solid var(--acento,#4da3ff);outline-offset:1px;}" +
    ".selector-tema .punto{width:16px;height:16px;border-radius:50%;border:1px solid #8a93a8;box-sizing:border-box;}" +
    ".selector-tema .punto-blanco{background:#ffffff;}" +
    ".selector-tema .punto-negro{background:#0f1420;}" +
    ".selector-tema button.activo{box-shadow:inset 0 0 0 2px var(--acento,#4da3ff);}" +

    /* ===== TEMA BLANCO ===== */
    "html[data-tema='light']{color-scheme:light;--fondo:#f4f6fb;--fondo-tarjeta:#e3e8f2;" +
    "--texto:#1a2133;--texto-suave:#5b6680;}" +
    "html[data-tema='light'] .selector-tema{background:rgba(255,255,255,.95);}" +
    "html[data-tema='light'] .selector-idioma{background:rgba(255,255,255,.95);color:#1a2133;}" +
    "html[data-tema='light'] .selector-idioma option{background:#ffffff;color:#1a2133;}" +
    "html[data-tema='light'] .sin-imagen{background:linear-gradient(160deg,rgba(0,0,0,.06),rgba(0,0,0,.02));}";
  document.head.appendChild(estilo);

  var tema = "dark";
  try {
    tema = localStorage.getItem("hv-tema") || "dark";
  } catch (e) {}
  if (tema !== "light" && tema !== "dark") tema = "dark";

  var caja = document.createElement("div");
  caja.className = "selector-tema";
  caja.setAttribute("role", "group");
  caja.setAttribute("aria-label", "Fondo / Background / Tausta");

  var botonBlanco = document.createElement("button");
  botonBlanco.type = "button";
  botonBlanco.setAttribute("aria-label", "Blanco / White / Valkoinen");
  botonBlanco.innerHTML = '<span class="punto punto-blanco"></span>';

  var botonNegro = document.createElement("button");
  botonNegro.type = "button";
  botonNegro.setAttribute("aria-label", "Negro / Black / Musta");
  botonNegro.innerHTML = '<span class="punto punto-negro"></span>';

  caja.appendChild(botonBlanco);
  caja.appendChild(botonNegro);
  barra.appendChild(caja);

  function aplicarTema(nuevo) {
    tema = nuevo;
    document.documentElement.setAttribute("data-tema", nuevo);
    botonBlanco.classList.toggle("activo", nuevo === "light");
    botonNegro.classList.toggle("activo", nuevo === "dark");
    try {
      localStorage.setItem("hv-tema", nuevo);
    } catch (e) {}
  }

  botonBlanco.addEventListener("click", function () {
    aplicarTema("light");
  });
  botonNegro.addEventListener("click", function () {
    aplicarTema("dark");
  });

  aplicarTema(tema);
})();

/* ==========================================================
   IDIOMAS: Español (es) · English (en) · Suomi (fi)
   ========================================================== */
(function () {
  var IDIOMAS = [
    { codigo: "es", nombre: "Español" },
    { codigo: "en", nombre: "English" },
    { codigo: "fi", nombre: "Suomi" }
  ];

  // TRADUCCIONES DE LA INTERFAZ
  // La clave es el texto en español tal cual está escrito en el HTML.
  var TRAD = {
    "← Volver al catálogo": { en: "← Back to catalog", fi: "← Takaisin katalogiin" },
    "Ver personaje": { en: "View character", fi: "Näytä hahmo" },
    "Descripción": { en: "Description", fi: "Kuvaus" },
    "Escribí acá la descripción de tu personaje.": { en: "Write your character's description here.", fi: "Kirjoita hahmosi kuvaus tähän." },
    "Escribí acá la descripción del lugar.": { en: "Write the place description here.", fi: "Kirjoita paikan kuvaus tähän." }
  };

  var estilo = document.createElement("style");
  estilo.textContent =
    ".selector-idioma{" +
    "padding:6px 10px;font:inherit;font-size:.85rem;font-weight:600;" +
    "color:var(--texto,#eef2fa);background:rgba(15,20,32,.9);" +
    "border:1px solid var(--acento,#4da3ff);border-radius:999px;cursor:pointer;}" +
    ".selector-idioma:focus-visible{outline:2px solid var(--acento,#4da3ff);outline-offset:2px;}" +
    ".selector-idioma option{background:#1a2133;color:#eef2fa;}";
  document.head.appendChild(estilo);

  var actual = "es";
  try {
    actual = localStorage.getItem("hv-idioma") || "es";
  } catch (e) {}
  if (actual !== "es" && actual !== "en" && actual !== "fi") actual = "es";

  /* Textos de la interfaz que están en TRAD */
  var nodos = [];
  var recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var nodo;
  while ((nodo = recorrido.nextNode())) {
    var padre = nodo.parentNode.nodeName;
    if (padre === "SCRIPT" || padre === "STYLE" || padre === "OPTION" || padre === "SELECT") continue;
    var original = nodo.nodeValue;
    var clave = original.trim().replace(/\s+/g, " ");
    if (clave && Object.prototype.hasOwnProperty.call(TRAD, clave)) {
      nodos.push({ nodo: nodo, original: original, clave: clave });
    }
  }

  /* Tus textos con data-es / data-en / data-fi */
  var propios = [];
  document.querySelectorAll("[data-es],[data-en],[data-fi]").forEach(function (el) {
    propios.push({ el: el, original: el.innerHTML });
  });

  function aplicar(idioma) {
    document.documentElement.lang = idioma;

    nodos.forEach(function (item) {
      if (idioma === "es") {
        item.nodo.nodeValue = item.original;
        return;
      }
      var traduccion = TRAD[item.clave][idioma];
      if (traduccion) {
        var inicio = item.original.match(/^\s*/)[0];
        var fin = item.original.match(/\s*$/)[0];
        item.nodo.nodeValue = inicio + traduccion + fin;
      }
    });

    propios.forEach(function (item) {
      var texto = item.el.getAttribute("data-" + idioma);
      if (texto === null) texto = item.el.getAttribute("data-es");
      item.el.innerHTML = texto !== null ? texto : item.original;
    });
  }

  var selector = document.createElement("select");
  selector.className = "selector-idioma";
  selector.setAttribute("aria-label", "Idioma / Language / Kieli");
  IDIOMAS.forEach(function (idioma) {
    var opcion = document.createElement("option");
    opcion.value = idioma.codigo;
    opcion.textContent = idioma.nombre;
    selector.appendChild(opcion);
  });
  selector.value = actual;
  selector.addEventListener("change", function () {
    actual = selector.value;
    try {
      localStorage.setItem("hv-idioma", actual);
    } catch (e) {}
    aplicar(actual);
  });
  (document.getElementById("controles-superiores") || document.body).appendChild(selector);

  aplicar(actual);
})();
