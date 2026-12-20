// Page d'audit « Boutique en règle ». Aucun cookie, aucun traceur.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var lastAudit = null;

  function show(id, on) { $(id).hidden = !on; }

  $("audit-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var url = $("url").value.trim();
    if (!url) return;
    show("error", false); show("result", false); show("loading", true);
    $("go").disabled = true;
    fetch("/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: url })
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.d.error || "L'analyse a échoué.");
        render(res.d);
      })
      .catch(function (err) {
        $("error").textContent = err.message || "L'analyse a échoué. Réessaie.";
        show("error", true);
      })
      .finally(function () { show("loading", false); $("go").disabled = false; });
  });

  function render(d) {
    lastAudit = d;
    $("score").textContent = d.score;
    $("total").textContent = d.total;
    var missing = d.total - d.score;
    $("score-text").textContent = missing === 0
      ? "Bravo : on a trouvé les 11 informations."
      : missing + (missing > 1 ? " informations introuvables" : " information introuvable") + " sur ta boutique.";
    $("audited-url").textContent = "Boutique analysée : " + d.url + " (" + d.pages_read + " pages lues)";
    var ul = $("checks");
    ul.textContent = "";
    // Les points introuvables d'abord.
    d.checks.slice().sort(function (a, b) { return a.found - b.found; }).forEach(function (c) {
      var li = document.createElement("li");
      li.className = c.found ? "found" : "missing";
      var title = document.createElement("p");
      title.className = "check-title";
      title.textContent = (c.found ? "✓ " : "✗ ") + c.label + (c.found ? " : trouvé" : " : introuvable");
      li.appendChild(title);
      if (!c.found) {
        var fix = document.createElement("p");
        fix.className = "fix";
        fix.textContent = "À faire : " + c.fix;
        li.appendChild(fix);
      }
      ul.appendChild(li);
    });
    $("disclaimer").textContent = d.disclaimer;
    show("cta", missing > 0);
    show("result", true);
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  var packClicked = false;
  document.querySelectorAll("#lead-form button").forEach(function (b) {
    b.addEventListener("click", function () { packClicked = b.dataset.pack === "1"; });
  });

  $("lead-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var body = {
      email: $("email").value.trim(),
      url: lastAudit ? lastAudit.url : "",
      score: lastAudit ? lastAudit.score : null,
      wants_pack: packClicked
    };
    fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.d.error || "Erreur.");
        if (res.d.pack_url && /^https:\/\//.test(res.d.pack_url)) {
          window.location.href = res.d.pack_url;
          return;
        }
        $("lead-ok").textContent = packClicked
          ? "Merci ! Ta demande de pack est enregistrée, on t'écrit très vite."
          : "Merci ! Tu recevras le rapport par e-mail.";
        show("lead-ok", true);
        $("lead-form").hidden = true;
      })
      .catch(function (err) {
        $("lead-ok").textContent = err.message;
        show("lead-ok", true);
      });
  });
})();
