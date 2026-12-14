/*
 * Időpontfoglaló űrlap küldése a Web3Forms szolgáltatáson keresztül.
 *
 * Miért kell: az exportált Webflow-oldal az űrlapot a webflow.com-ra küldené,
 * ami nem Webflow-tárhelyen nem gyűjti be a kéréseket.
 *
 * Beállítás: a web3forms.com oldalon add meg azt az e-mail-címet, ahová a kéréseket
 * várjátok; a kapott "Access Key"-t írd az ACCESS_KEY értékébe. A kulcs nyilvános
 * (a böngészőben látszik), ez a Web3Forms rendes működése.
 * Üres kulcsnál az űrlap a hibaüzenetet mutatja (telefonszámmal), nem küld semmit.
 */
(function () {
  var ACCESS_KEY = "f7fd660b-0b1b-4785-a5aa-e1562dc2da06";
  var ENDPOINT = "https://api.web3forms.com/submit";

  function show(el, on) {
    if (el) el.style.display = on ? "block" : "none";
  }

  function collect(form) {
    var data = {
      access_key: ACCESS_KEY,
      subject: "Új időpontkérés a dentalconsult.hu oldalról",
      from_name: "DentalConsult weboldal",
      "Oldal": window.location.href
    };
    var fields = form.querySelectorAll("input, select, textarea");
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === "submit" || !el.name) continue;
      if (el.name === "botcheck") { data.botcheck = el.checked; continue; }
      var key = el.getAttribute("data-name") || el.name;
      if (el.type === "radio") { if (el.checked) data[key] = el.value; continue; }
      if (el.type === "checkbox") { if (el.checked) data[key] = "igen"; continue; }
      data[key] = el.value;
    }
    if (data["Email cím"]) data.replyto = data["Email cím"];
    return data;
  }

  function setup(form) {
    // Rögzítő fázis: előbb fut, mint a webflow.js dokumentumszintű kezelője, és meg is állítja azt.
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var block = form.closest(".w-form") || form.parentNode;
      var done = block.querySelector(".w-form-done");
      var fail = block.querySelector(".w-form-fail");
      var btn = form.querySelector('[type="submit"]');
      var label = btn ? btn.value : "";
      show(fail, false);
      if (!ACCESS_KEY) { show(fail, true); return; }
      if (btn) { btn.disabled = true; btn.value = btn.getAttribute("data-wait") || label; }
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(collect(form))
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res || !res.success) throw new Error(res && res.message);
          form.reset();
          show(form, false);
          show(done, true);
        })
        .catch(function () { show(fail, true); })
        .then(function () { if (btn) { btn.disabled = false; btn.value = label; } });
    }, true);
  }

  var forms = document.querySelectorAll("form#wf-form-Kapcsolatfelv-tel");
  for (var i = 0; i < forms.length; i++) setup(forms[i]);
})();
