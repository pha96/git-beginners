/* Lesson logic shared by every language: order, and one check function per step.
   Text (title, intro, setup commands, steps) lives in js/content/<lang>/lessons.js as LESSON_TEXT.
   Checks rely on these file names, so keep them identical across languages:
   index.html, contact.html, greeting.txt, private-notes.txt, .env, node_modules/lib.js */
var LESSON_ORDER = ["first", "edit", "branch", "remote", "secret", "undo", "conflict", "free"];

function nCommits(c) {
  return Object.keys(c.s.commits).length;
}
function ran(re) {
  return function (c) {
    return c.ok && re.test(c.cmd);
  };
}
function changed(f) {
  return function (c) {
    return c.s.files[f] !== c.sim.headTree()[f];
  };
}
function hasStaged(c) {
  return c.sim.staged().length > 0;
}

var LESSON_CHECKS = {
  first: [
    (c) => !!c.s.config["user.name"],
    (c) => !!c.s.config["user.email"],
    (c) => c.s.inited,
    ran(/^git status/),
    (c) => "index.html" in c.s.index,
    (c) => nCommits(c) >= 1,
    ran(/^git log/),
  ],
  edit: [
    changed("index.html"),
    ran(/^git status/),
    ran(/^git diff/),
    hasStaged,
    (c) => nCommits(c) >= 2,
    ran(/^git log --oneline/),
  ],
  branch: [
    (c) => c.s.head !== "main",
    (c) => c.s.files["contact.html"] != null,
    (c) => "contact.html" in c.s.index,
    (c) => c.sim.headTree()["contact.html"] != null,
    (c) => c.s.head === "main",
    (c) => c.s.head === "main" && c.sim.headTree()["contact.html"] != null,
    (c) => Object.keys(c.s.branches).length === 1,
  ],
  remote: [
    (c) => !!c.s.remote,
    ran(/^git remote -v/),
    (c) => !!c.s.remote && !!c.s.remote.branches.main,
    changed("index.html"),
    hasStaged,
    (c) => !!c.s.remote && c.sim.headId() !== c.s.remote.branches.main && !c.sim.dirty(),
    ran(/^git status/),
    (c) => !!c.s.remote && c.s.remote.branches.main === c.sim.headId(),
    ran(/^git pull/),
  ],
  secret: [
    ran(/^git status/),
    (c) => c.sim.ignored(".env"),
    (c) => c.sim.ignored("node_modules/lib.js"),
    ran(/^git status/),
    (c) => ".gitignore" in c.s.index && !(".env" in c.s.index),
    (c) => ".gitignore" in c.sim.headTree() && !(".env" in c.sim.headTree()),
  ],
  undo: [
    ran(/^git status/),
    (c) => c.s.files["index.html"] === c.sim.headTree()["index.html"],
    (c) => "private-notes.txt" in c.s.index,
    (c) => !("private-notes.txt" in c.s.index),
    changed("index.html"),
    (c) => c.s.index["index.html"] !== c.sim.headTree()["index.html"],
    (c) => nCommits(c) >= 2,
    ran(/--amend/),
  ],
  conflict: [
    (c) => !!c.s.merging,
    ran(/^cat /),
    (c) => !!c.s.merging && !/<<<<<<<|=======|>>>>>>>/.test(c.s.files["greeting.txt"] || ""),
    (c) => !!c.s.merging && c.s.merging.conflicts.length === 0,
    (c) => !c.s.merging && !!(c.s.commits[c.sim.headId()] || {}).parent2,
  ],
  free: [],
};

/* Joins the text of one language with the shared checks. */
function buildLessons(text) {
  return LESSON_ORDER.map(function (id) {
    var t = text[id];
    return {
      id: id,
      title: t.title,
      intro: t.intro,
      setup: t.setup,
      steps: t.steps.map(function (x, i) {
        return { t: x[0], why: x[1], hint: x[2], check: LESSON_CHECKS[id][i] };
      }),
    };
  });
}

if (typeof module !== "undefined")
  module.exports = { LESSON_ORDER: LESSON_ORDER, LESSON_CHECKS: LESSON_CHECKS, buildLessons: buildLessons };
