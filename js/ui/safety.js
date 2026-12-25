/* "Publishing safely" tab: checklist, file-picking game, .gitignore template, risky commands, account tips. */
var gameSel = {};
function card(title, inner) {
  return '<div class="card"><h3>' + title + "</h3>" + inner + "</div>";
}
function list(items) {
  return (
    '<ol class="tight">' +
    items
      .map(function (x) {
        return "<li>" + x + "</li>";
      })
      .join("") +
    "</ol>"
  );
}
function renderSafe() {
  var S = T.safe,
    h = "";
  h += card(
    S.checkTitle,
    '<div class="chk">' +
      CHECK.map(function (c, i) {
        return (
          '<label><input type="checkbox" data-c="' +
          i +
          '"' +
          (store.chk[i] ? " checked" : "") +
          "><span>" +
          c +
          "</span></label>"
        );
      }).join("") +
      '</div><button type="button" class="btn" id="chkReset">' +
      S.checkReset +
      "</button>",
  );
  h += card(
    S.gameTitle,
    '<p class="note">' +
      S.gameIntro +
      '</p><div class="files" id="game"></div>' +
      '<button type="button" class="btn pri" id="gameCheck">' +
      S.gameCheck +
      '</button> <button type="button" class="btn" id="gameReset">' +
      S.gameReset +
      '</button> <span id="gameMsg" role="status"></span>',
  );
  h += card(
    S.giTitle,
    '<p class="note">' +
      S.giIntro +
      '</p><pre class="gi" id="giText">' +
      esc(S.giText) +
      '</pre><button type="button" class="btn" id="giCopy">' +
      S.giCopy +
      '</button> <span class="note">' +
      S.giMore +
      "</span>",
  );
  h += card(S.leakTitle, '<div class="alert bad">' + S.leakAlert + "</div>" + list(S.leakSteps));
  h += card(
    S.dangerTitle,
    '<div class="scroll"><table><tr>' +
      S.dangerHead
        .map(function (x) {
          return "<th>" + x + "</th>";
        })
        .join("") +
      "</tr>" +
      DANGER.map(function (d) {
        return "<tr><td><code>" + esc(d[0]) + "</code></td><td>" + esc(d[1]) + "</td><td>" + esc(d[2]) + "</td></tr>";
      }).join("") +
      "</table></div>",
  );
  h += card(S.accountTitle, list(S.account));
  $("#safeBody").innerHTML = h;
  renderGame(false);
}
function renderGame(reveal) {
  $("#game").innerHTML = GAME.map(function (g, i) {
    var cls = gameSel[i] ? "sel" : "";
    if (reveal) cls = !!gameSel[i] === !!g[1] ? (g[1] ? "right" : "") : "wrong";
    return (
      '<button type="button" data-g="' +
      i +
      '" class="' +
      cls +
      '">' +
      (reveal ? (g[1] ? "🚫 " : "✅ ") : "") +
      esc(g[0]) +
      (reveal ? "<small>" + esc(g[2]) + "</small>" : "") +
      "</button>"
    );
  }).join("");
}
$("#safeBody").addEventListener("click", function (e) {
  var t = e.target,
    g = t.closest("[data-g]");
  if (g) {
    var i = +g.dataset.g;
    gameSel[i] = !gameSel[i];
    renderGame(false);
    $("#gameMsg").textContent = "";
  }
  if (t.id === "gameCheck") {
    var wrong = GAME.filter(function (x, i) {
      return !!gameSel[i] !== !!x[1];
    }).length;
    renderGame(true);
    $("#gameMsg").textContent = wrong ? fmt(T.safe.gameWrong, wrong) : T.safe.gamePerfect;
  }
  if (t.id === "gameReset") {
    gameSel = {};
    renderGame(false);
    $("#gameMsg").textContent = "";
  }
  if (t.id === "giCopy") copyText(T.safe.giText, t);
  if (t.id === "chkReset") {
    store.chk = {};
    save();
    renderSafe();
  }
});
$("#safeBody").addEventListener("change", function (e) {
  var c = e.target.dataset.c;
  if (c == null) return;
  if (e.target.checked) store.chk[c] = true;
  else delete store.chk[c];
  save();
});
renderSafe();
