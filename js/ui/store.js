/* Learning progress. Privacy by design:
   - kept only in this browser's localStorage, under one key; nothing is sent anywhere
   - holds only which lessons are finished and which checklist boxes are ticked
     (never the commands typed in the terminal, never anything personal)
   - everything read back (from storage or an imported file) goes through cleanStore(),
     which keeps known lesson ids / checklist indexes with the value true and drops the rest */
var STORE_KEY = "gitlearn";
var STORE_MAX_BYTES = 20000;

function cleanStore(raw) {
  var out = { done: {}, chk: {} };
  if (!raw || typeof raw !== "object") return out;
  var done = raw.done && typeof raw.done === "object" ? raw.done : {};
  var chk = raw.chk && typeof raw.chk === "object" ? raw.chk : {};
  LESSON_ORDER.forEach(function (id) {
    if (done[id] === true) out.done[id] = true;
  });
  for (var i = 0; i < CHECK.length; i++) if (chk[i] === true) out.chk[i] = true;
  return out;
}
function loadStore() {
  try {
    return cleanStore(JSON.parse(localStorage.getItem(STORE_KEY) || "{}"));
  } catch (e) {
    return cleanStore(null);
  }
}
var storageOk = true;
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (e) {
    storageOk = false;
  }
}
var store = loadStore();

(function () {
  var msg = $("#dataMsg");
  function say(t) {
    if (msg) msg.textContent = t;
  }
  try {
    localStorage.setItem(STORE_KEY + ":test", "1");
    localStorage.removeItem(STORE_KEY + ":test");
  } catch (e) {
    storageOk = false;
    say(T.data.unavailable);
  }
  var exportBtn = $("#exportBtn"),
    importFile = $("#importFile"),
    clearBtn = $("#clearBtn");
  if (exportBtn)
    exportBtn.addEventListener("click", function () {
      var data = JSON.stringify({ app: "git-learner", version: 1, done: store.done, chk: store.chk }, null, 2);
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      a.download = "git-learner-progress.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
      }, 1000);
      say(T.data.exported);
    });
  if (importFile)
    importFile.addEventListener("change", function () {
      var f = importFile.files[0];
      importFile.value = "";
      if (!f) return;
      if (f.size > STORE_MAX_BYTES) return say(T.data.importBad);
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var raw = JSON.parse(String(reader.result));
          if (!raw || raw.app !== "git-learner") throw new Error("wrong file");
          store = cleanStore(raw);
          save();
          say(T.data.imported);
          if (typeof refreshProgress === "function") refreshProgress();
        } catch (e) {
          say(T.data.importBad);
        }
      };
      reader.readAsText(f);
    });
  if (clearBtn)
    clearBtn.addEventListener("click", function () {
      if (!confirm(T.data.clearConfirm)) return;
      try {
        localStorage.removeItem(STORE_KEY);
      } catch (e) {}
      store = cleanStore(null);
      say(T.data.cleared);
      if (typeof refreshProgress === "function") refreshProgress();
    });
})();
