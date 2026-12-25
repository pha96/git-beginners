/* "Interactive lessons" tab: lesson list, steps, terminal and the live state diagram. */
var LESSONS = buildLessons(LESSON_TEXT);
var sim,
  cur = 0,
  stepIdx = 0,
  hist = [],
  hp = 0,
  outEl = $("#out"),
  inEl = $("#in");
/* File names that look like secrets: warn when one of them gets staged. */
var SECRET =
  /(^|\/)\.env($|\.(?!example|sample|template))|id_rsa|id_ed25519|\.pem$|\.key$|secret|credential|private-notes/i;

function print(cls, text) {
  var d = document.createElement("div");
  d.className = "ln " + cls;
  d.textContent = text;
  outEl.appendChild(d);
  outEl.scrollTop = outEl.scrollHeight;
}
function lessonLabel(i) {
  var l = LESSONS[i];
  return (l.steps.length ? fmt(T.lessonN, i + 1) : "") + l.title;
}
function renderLessons() {
  var h = "<h3>" + T.lessons + "</h3>";
  LESSONS.forEach(function (l, i) {
    var done = store.done[l.id];
    h +=
      '<button type="button" data-i="' +
      i +
      '" class="' +
      (i === cur ? "on " : "") +
      (done ? "done" : "") +
      '"><span class="n">' +
      (done ? "✓" : l.steps.length ? i + 1 : "∞") +
      "</span><span>" +
      l.title +
      "</span></button>";
  });
  $("#lessons").innerHTML = h;
  var real = LESSONS.filter(function (l) {
    return l.steps.length;
  });
  var d = real.filter(function (l) {
    return store.done[l.id];
  }).length;
  $("#prog").textContent = fmt(T.progress, d, real.length);
}
function renderLesson() {
  var l = LESSONS[cur];
  var h =
    '<div class="row"><h3>' +
    lessonLabel(cur) +
    '</h3><button type="button" class="btn" id="reset">' +
    T.redo +
    "</button></div>" +
    '<p class="note lg">' +
    l.intro +
    "</p>";
  if (l.steps.length) {
    h += '<ol class="steps">';
    l.steps.forEach(function (st, i) {
      h += '<li class="' + (i < stepIdx ? "ok" : i === stepIdx ? "cur" : "") + '">' + st.t;
      if (i <= stepIdx && st.why) h += '<div class="why">' + st.why + "</div>";
      if (i === stepIdx)
        h += '<div class="hint"><button type="button" class="btn" id="hint">' + T.hint + "</button></div>";
      h += "</li>";
    });
    h += "</ol>";
    if (stepIdx >= l.steps.length)
      h +=
        '<div class="alert good"><b>' +
        T.done +
        "</b> " +
        (cur < LESSONS.length - 1
          ? '<button type="button" class="btn pri ml8" id="next">' + T.next + "</button>"
          : "") +
        "</div>";
  }
  $("#lesson").innerHTML = h;
}
function renderViz() {
  var s = sim.s,
    V = T.viz,
    h = "";
  function box(t, inner) {
    return '<div class="box"><b>' + t + "</b>" + inner + "</div>";
  }
  function tag(cls, t) {
    return '<span class="tg ' + cls + '">' + t + "</span>";
  }
  function muted(t) {
    return '<span class="mutd">' + t + "</span>";
  }
  var wf = Object.keys(s.files)
    .sort()
    .map(function (n) {
      var tg = "";
      if (s.inited) {
        if (!(n in s.index)) tg = sim.ignored(n) ? tag("t-ig", V.ignored) : tag("t-new", V.untracked);
        else if (s.merging && s.merging.conflicts.indexOf(n) >= 0) tg = tag("t-new", V.conflict);
        else if (s.index[n] !== s.files[n]) tg = tag("t-mod", V.modified);
      }
      return '<div class="it">' + esc(n) + tg + "</div>";
    })
    .join("");
  h += box(V.work, wf || muted(V.empty));
  if (!s.inited) {
    h += box(V.staging, muted(V.noRepo)) + box(V.repo, muted("—")) + box(V.remote, muted("—"));
  } else {
    var names = { "new file": V.stNew, modified: V.stMod, deleted: V.stDel };
    var st = sim
      .staged()
      .map(function (x) {
        return '<div class="it">' + esc(x[1]) + tag("t-st", names[x[0]]) + "</div>";
      })
      .join("");
    h += box(V.staging, st || muted(V.stagingEmpty));
    var reach = {};
    Object.keys(s.branches).forEach(function (b) {
      Object.assign(reach, sim.anc(s.branches[b]));
    });
    var cs = Object.keys(reach)
      .map(function (k) {
        return s.commits[k];
      })
      .sort(function (a, b) {
        return b.seq - a.seq;
      })
      .slice(0, 7)
      .map(function (c) {
        var lb = Object.keys(s.branches)
          .filter(function (b) {
            return s.branches[b] === c.id;
          })
          .map(function (b) {
            return tag("t-br", (b === s.head ? "➜ " : "") + esc(b));
          })
          .join("");
        return '<div class="it">● ' + c.id + lb + '<span class="msg">' + esc(c.msg) + "</span></div>";
      })
      .join("");
    h += box(V.repo, cs || muted(fmt(V.noCommit, esc(s.head))));
    var rm = muted(V.notConnected);
    if (s.remote) {
      var rb = Object.keys(s.remote.branches)
        .map(function (b) {
          var same = s.remote.branches[b] === s.branches[b];
          return (
            '<div class="it">origin/' +
            esc(b) +
            " → " +
            s.remote.branches[b] +
            (same ? tag("t-st", V.synced) : tag("t-mod", V.differs)) +
            "</div>"
          );
        })
        .join("");
      rm = '<div class="it">' + esc(s.remote.url) + "</div>" + (rb || muted(V.notPushed));
    }
    h += box(V.remote, rm);
  }
  $("#viz").innerHTML = h;
}
function loadLesson(i) {
  cur = i;
  stepIdx = 0;
  sim = createSim(SIM_MSG);
  LESSONS[i].setup.forEach(function (c) {
    sim.run(c);
  });
  outEl.innerHTML = "";
  print("dim", fmt(T.termIntro, lessonLabel(i)));
  renderLessons();
  renderLesson();
  renderViz();
}
/* Called after progress is imported or cleared. */
function refreshProgress() {
  renderLessons();
  if (typeof renderSafe === "function") renderSafe();
}
function runCmd(line) {
  line = line.trim();
  if (!line) return;
  hist.push(line);
  hp = hist.length;
  print("cmd", "$ " + line);
  if (line === "clear") {
    outEl.innerHTML = "";
    return;
  }
  var r = sim.run(line);
  r.out.forEach(function (o) {
    print(o[0], o[1]);
  });
  var bad = Object.keys(sim.s.index).filter(function (n) {
    return SECRET.test(n) && sim.s.index[n] !== sim.headTree()[n];
  });
  if (bad.length && /^git (add|commit)/.test(line)) print("warn", fmt(T.sensitive, bad.join(", "), bad[0]));
  var l = LESSONS[cur];
  if (stepIdx < l.steps.length) {
    var pass = false;
    try {
      pass = l.steps[stepIdx].check({ cmd: line.replace(/\s+/g, " "), ok: r.ok, s: sim.s, sim: sim });
    } catch (e) {}
    if (pass) {
      stepIdx++;
      print("add", fmt(T.stepDone, stepIdx, l.steps.length));
      if (stepIdx === l.steps.length) {
        store.done[l.id] = true;
        save();
        print("add", fmt(T.lessonDone, l.title));
        renderLessons();
      }
    }
  }
  renderLesson();
  renderViz();
}
inEl.addEventListener("keydown", function (e) {
  if (e.isComposing) return;
  if (e.key === "Enter") {
    var v = inEl.value;
    inEl.value = "";
    runCmd(v);
  } else if (e.key === "ArrowUp") {
    if (hp > 0) inEl.value = hist[--hp];
    e.preventDefault();
  } else if (e.key === "ArrowDown") {
    if (hp < hist.length) inEl.value = hist[++hp] || "";
    e.preventDefault();
  }
});
$(".term").addEventListener("click", function (e) {
  if (!window.getSelection().toString() && e.target.tagName !== "BUTTON") inEl.focus();
});
$("#btnClear").addEventListener("click", function () {
  outEl.innerHTML = "";
});
$("#btnHelp").addEventListener("click", function () {
  runCmd("help");
});
$("#lessons").addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (b) loadLesson(+b.dataset.i);
});
$("#lesson").addEventListener("click", function (e) {
  if (e.target.id === "reset") loadLesson(cur);
  if (e.target.id === "next") loadLesson(cur + 1);
  if (e.target.id === "hint") {
    inEl.value = LESSONS[cur].steps[stepIdx].hint;
    inEl.focus();
  }
});
