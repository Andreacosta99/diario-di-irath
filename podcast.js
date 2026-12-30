/* Podcast «Irath: i diari del drago nero» nel repository pubblico.
   L'audio (MP3 48 kbps mono, data URI) è diviso in podcast-1.js e
   podcast-2.js perché il file unico supera il limite di caricamento del
   connettore GitHub; questo loader li carica in sequenza solo quando il
   Diario lo richiede (premendo Ascolta) e ricompone window.PODCAST_IRATH. */
(function () {
  var current = document.currentScript;
  var base = current && current.src ? current.src.replace(/podcast\.js(?:[?#].*)?$/, "") : "";
  function load(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = function () { reject(new Error("Caricamento podcast fallito: " + src)); };
      document.head.appendChild(script);
    });
  }
  window.PODCAST_IRATH_READY = load(base + "podcast-1.js")
    .then(function () { return load(base + "podcast-2.js"); })
    .then(function () {
      window.PODCAST_IRATH = window.PODCAST_IRATH_PART_1 + window.PODCAST_IRATH_PART_2;
      return window.PODCAST_IRATH;
    });
})();
