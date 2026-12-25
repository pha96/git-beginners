/* "Say it → Git command" tab: keyword search (accents removed, so Vietnamese works with or without them) and a quiz. */
function norm(t) {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9.\-]+/g, " ")
    .trim();
}
var STOP = {};
STOP_WORDS.split(" ").forEach(function (w) {
  STOP[w] = 1;
});
var NLX = NL.map(function (e) {
  var words = {};
  norm(e[0] + " " + e[1].join(" "))
    .split(" ")
    .forEach(function (w) {
      if (!STOP[w]) words[w] = 1;
    });
  return { q: e[0], kw: e[1].map(norm), cmd: e[2], note: e[3], risk: e[4], words: words };
});
function search(text) {
  var raw = text.trim().toLowerCase(),
    n = norm(text);
  if (!n) return [];
  /* Typing a command ("git reset") looks it up the other way round. */
  if (/^git\b/.test(raw)) {
    var pre = raw.replace(/\s+/g, " ");
    var m = NLX.filter(function (e) {
      return e.cmd.toLowerCase().indexOf(pre) === 0;
    });
    if (!m.length) {
      var two = pre.split(" ").slice(0, 2).join(" ");
      m = NLX.filter(function (e) {
        return e.cmd.toLowerCase().indexOf(two) === 0;
      });
    }
    if (m.length) return m.slice(0, 5);
  }
  var toks = n.split(" ").filter(function (w) {
    return !STOP[w];
  });
  return NLX.map(function (e) {
    var sc = 0;
    e.kw.forEach(function (k) {
      if ((" " + n + " ").indexOf(" " + k + " ") >= 0) sc += 2 + 3 * k.split(" ").length;
    });
    toks.forEach(function (w) {
      if (e.words[w]) sc += 1;
    });
    return [sc, e];
  })
    .filter(function (x) {
      return x[0] >= 2;
    })
    .sort(function (a, b) {
      return b[0] - a[0];
    })
    .slice(0, 4)
    .map(function (x) {
      return x[1];
    });
}
function renderResults() {
  var v = $("#q").value,
    r = search(v),
    h = "";
  if (!v.trim()) h = '<p class="note">' + T.tr.empty + "</p>";
  else if (!r.length)
    h = '<div class="card"><b>' + T.tr.noMatch + '</b><p class="note mt4">' + T.tr.noMatchHint + "</p></div>";
  else
    r.forEach(function (e, i) {
      h +=
        '<div class="card res' +
        (i === 0 ? " top" : "") +
        '"><div class="row"><b>' +
        esc(e.q) +
        '</b><span class="badge b' +
        e.risk +
        '">' +
        T.risk[e.risk] +
        "</span></div>" +
        cmdLine(e.cmd) +
        (e.note ? '<p class="note mt4">' + esc(e.note) + "</p>" : "") +
        "</div>";
    });
  $("#results").innerHTML = h;
}
$("#q").addEventListener("input", renderResults);
$("#chips").innerHTML = CHIPS.map(function (c) {
  return '<button type="button">' + esc(c) + "</button>";
}).join("");
$("#chips").addEventListener("click", function (e) {
  if (e.target.tagName === "BUTTON") {
    $("#q").value = e.target.textContent;
    renderResults();
  }
});
renderResults();

var quiz = { right: 0, total: 0, cur: null, answered: false };
function shuffle(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)),
      t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
function newQuiz() {
  var pool = shuffle(NLX.slice()),
    c = pool[0],
    opts = [c.cmd];
  for (var i = 1; i < pool.length && opts.length < 4; i++) if (opts.indexOf(pool[i].cmd) < 0) opts.push(pool[i].cmd);
  quiz.cur = c;
  quiz.opts = shuffle(opts);
  quiz.answered = false;
  quiz.pick = null;
  renderQuiz();
}
function renderQuiz() {
  var c = quiz.cur;
  var h =
    "<h3>" +
    T.tr.quiz +
    '</h3><p class="note">' +
    fmt(T.tr.score, quiz.right, quiz.total) +
    '</p><p class="qtext"><b>“' +
    esc(c.q) +
    "”</b></p>";
  quiz.opts.forEach(function (o, i) {
    var cls = quiz.answered ? (o === c.cmd ? " right" : i === quiz.pick ? " wrong" : "") : "";
    h +=
      '<button type="button" class="opt' +
      cls +
      '" data-o="' +
      i +
      '"' +
      (quiz.answered ? " disabled" : "") +
      ">" +
      esc(o) +
      "</button>";
  });
  if (quiz.answered) {
    var good = quiz.opts[quiz.pick] === c.cmd;
    h +=
      '<div class="alert ' +
      (good ? "good" : "bad") +
      '">' +
      (good ? T.tr.right : T.tr.wrong) +
      esc(c.note) +
      '</div><button type="button" class="btn pri" id="qnext">' +
      T.tr.nextQ +
      "</button>";
  }
  $("#quiz").innerHTML = h;
}
$("#quiz").addEventListener("click", function (e) {
  if (e.target.id === "qnext") return newQuiz();
  var b = e.target.closest(".opt");
  if (!b || quiz.answered) return;
  quiz.pick = +b.dataset.o;
  quiz.answered = true;
  quiz.total++;
  if (quiz.opts[quiz.pick] === quiz.cur.cmd) quiz.right++;
  renderQuiz();
});
newQuiz();
