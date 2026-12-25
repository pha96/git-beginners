/* Tests for the simulator and every lesson in every language. Run: node tests/sim.test.js */
var assert = require("assert");
var createSim = require("../js/sim.js").createSim;
var logic = require("../js/lessons.js");
var LANGS = ["vi", "en"];

var count = 0;
function test(name, fn) {
  fn();
  count++;
  console.log("ok - " + name);
}
function runAll(sim, cmds) {
  var last;
  cmds.forEach(function (c) {
    last = sim.run(c);
  });
  return last;
}

LANGS.forEach(function (lang) {
  var msg = require("../js/content/" + lang + "/ui.js").SIM_MSG;
  var text = require("../js/content/" + lang + "/lessons.js").LESSON_TEXT;

  test("[" + lang + "] every lesson has text and the right number of steps", function () {
    logic.LESSON_ORDER.forEach(function (id) {
      assert.ok(text[id], "missing lesson text: " + id);
      assert.strictEqual(text[id].steps.length, logic.LESSON_CHECKS[id].length, "step count mismatch: " + id);
    });
  });

  logic.buildLessons(text).forEach(function (lesson) {
    test("[" + lang + '] lesson "' + lesson.id + '" can be completed with its hints', function () {
      var sim = createSim(msg);
      lesson.setup.forEach(function (c) {
        assert.ok(sim.run(c).ok, "setup failed: " + c);
      });
      lesson.steps.forEach(function (step, i) {
        assert.ok(
          !step.check({ cmd: "", ok: true, s: sim.s, sim: sim }),
          "step " + (i + 1) + " passes before the command",
        );
        var r = sim.run(step.hint);
        assert.ok(
          step.check({ cmd: step.hint, ok: r.ok, s: sim.s, sim: sim }),
          "step " + (i + 1) + " fails: " + step.hint,
        );
      });
    });
  });
});

test("both languages define the same simulator messages and UI keys", function () {
  function keys(o, p) {
    return Object.keys(o)
      .reduce(function (a, k) {
        var v = o[k];
        return a.concat(v && typeof v === "object" && !Array.isArray(v) ? keys(v, p + k + ".") : [p + k]);
      }, [])
      .sort();
  }
  var vi = require("../js/content/vi/ui.js");
  var en = require("../js/content/en/ui.js");
  assert.deepStrictEqual(keys(vi.SIM_MSG, ""), keys(en.SIM_MSG, ""));
  assert.deepStrictEqual(keys(vi.T, ""), keys(en.T, ""));
});

test("every message key used by the simulator exists", function () {
  var src = require("fs").readFileSync(require("path").join(__dirname, "../js/sim.js"), "utf8");
  var msg = require("../js/content/en/ui.js").SIM_MSG;
  var used = src.match(/\bm\("(\w+)"/g).map(function (x) {
    return x.slice(3, -1);
  });
  assert.ok(used.length > 50);
  used.forEach(function (k) {
    assert.ok(k in msg, "missing message: " + k);
  });
});

test(".gitignore blocks git add .", function () {
  var sim = createSim({});
  runAll(sim, ["git init", "echo x > .env", "echo y > app.js", 'echo ".env" > .gitignore', "git add ."]);
  assert.ok(!(".env" in sim.s.index));
  assert.ok("app.js" in sim.s.index);
});

test("push after amend is rejected, force succeeds", function () {
  var sim = createSim({});
  runAll(sim, [
    "git init",
    "echo a > f",
    "git add .",
    "git commit -m one",
    "git remote add origin https://x/y.git",
    "git push -u origin main",
    "git commit --amend -m two",
  ]);
  assert.ok(!sim.run("git push").ok);
  assert.ok(sim.run("git push --force-with-lease").ok);
  assert.strictEqual(sim.s.remote.branches.main, sim.headId());
});

test("stash sets changes aside and brings them back", function () {
  var sim = createSim({});
  runAll(sim, ["git init", "echo a > f", "git add .", "git commit -m one", "echo b >> f", "git stash"]);
  assert.strictEqual(sim.s.files.f, "a");
  sim.run("git stash pop");
  assert.strictEqual(sim.s.files.f, "a\nb");
});

test("reset --soft keeps changes, --hard removes them", function () {
  var sim = createSim({});
  runAll(sim, [
    "git init",
    "echo a > f",
    "git add .",
    "git commit -m one",
    "echo b >> f",
    "git commit -am two",
    "git reset --soft HEAD~1",
  ]);
  assert.strictEqual(sim.staged().length, 1);
  runAll(sim, ["git commit -m two", "git reset --hard HEAD~1"]);
  assert.strictEqual(sim.s.files.f, "a");
});

test("revert adds a new commit that undoes the last one", function () {
  var sim = createSim({});
  runAll(sim, [
    "git init",
    "echo a > f",
    "git add .",
    "git commit -m one",
    "echo b >> f",
    "git commit -am two",
    "git revert HEAD",
  ]);
  assert.strictEqual(sim.s.files.f, "a");
  assert.strictEqual(Object.keys(sim.s.commits).length, 3);
});

test("merging branches that touch different files does not conflict", function () {
  var sim = createSim({});
  runAll(sim, [
    "git init",
    "echo a > f",
    "git add .",
    "git commit -m one",
    "git switch -c x",
    "echo c > g",
    "git add .",
    "git commit -m g",
    "git switch main",
    "echo d > h",
    "git add .",
    "git commit -m h",
  ]);
  assert.ok(sim.run("git merge x").ok);
  assert.deepStrictEqual(Object.keys(sim.headTree()).sort(), ["f", "g", "h"]);
});

console.log("\n" + count + " tests passed");
