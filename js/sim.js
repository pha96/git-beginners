/* Git + shell simulator. No DOM access, so it also runs in Node (see tests/).
   User-facing explanations come from SIM_MSG (js/content/<lang>/ui.js). */
function createSim(messages) {
  var MSG = messages || (typeof SIM_MSG !== "undefined" ? SIM_MSG : {});
  function m(k) {
    var a = arguments;
    return k in MSG
      ? MSG[k].replace(/\{(\d)\}/g, function (_, i) {
          return a[+i + 1];
        })
      : k;
  }
  var s = {
    inited: false,
    files: {},
    index: {},
    commits: {},
    branches: {},
    head: "main",
    remote: null,
    upstream: {},
    stash: [],
    config: {},
    merging: null,
    seq: 0,
  };
  var out = [],
    ok = true;
  function p(t, c) {
    out.push([c || "", t]);
  }
  function err(t) {
    ok = false;
    out.push(["err", t]);
  }
  function tip(t) {
    out.push(["tip", "💡 " + t]);
  }
  function copy(o) {
    var r = {};
    for (var k in o) r[k] = o[k];
    return r;
  }
  function keys(o) {
    return Object.keys(o).sort();
  }
  function headId() {
    return s.branches[s.head] || null;
  }
  function treeOf(id) {
    return id && s.commits[id] ? s.commits[id].tree : {};
  }
  function headTree() {
    return treeOf(headId());
  }
  function ignored(name) {
    var gi = s.files[".gitignore"];
    if (gi == null || name === ".gitignore") return false;
    var base = name.split("/").pop();
    return gi.split("\n").some(function (l) {
      l = l.trim();
      if (!l || l[0] === "#") return false;
      if (l[0] === "/") l = l.slice(1);
      if (l.slice(-1) === "/") return name.indexOf(l) === 0 || name.indexOf("/" + l) >= 0;
      if (l[0] === "*") return name.slice(-(l.length - 1)) === l.slice(1);
      if (l.slice(-1) === "*") return base.indexOf(l.slice(0, -1)) === 0;
      return name === l || base === l || name.indexOf(l + "/") === 0;
    });
  }
  function untracked() {
    return keys(s.files).filter(function (n) {
      return !(n in s.index) && !ignored(n);
    });
  }
  function staged() {
    var h = headTree(),
      r = [],
      seen = {};
    keys(h)
      .concat(keys(s.index))
      .forEach(function (n) {
        if (seen[n]) return;
        seen[n] = 1;
        if (!(n in h)) r.push(["new file", n]);
        else if (!(n in s.index)) r.push(["deleted", n]);
        else if (h[n] !== s.index[n]) r.push(["modified", n]);
      });
    return r;
  }
  function unstaged() {
    var r = [],
      cf = s.merging ? s.merging.conflicts : [];
    keys(s.index).forEach(function (n) {
      if (cf.indexOf(n) >= 0) return;
      if (!(n in s.files)) r.push(["deleted", n]);
      else if (s.files[n] !== s.index[n]) r.push(["modified", n]);
    });
    return r;
  }
  function dirty() {
    return staged().length > 0 || unstaged().length > 0;
  }
  function anc(id) {
    var r = {},
      st = [id];
    while (st.length) {
      var x = st.pop();
      if (!x || r[x] || !s.commits[x]) continue;
      r[x] = 1;
      st.push(s.commits[x].parent, s.commits[x].parent2);
    }
    return r;
  }
  function newId() {
    var h = "";
    for (var i = 0; i < 7; i++) h += "0123456789abcdef"[Math.floor(Math.random() * 16)];
    return s.commits[h] ? newId() : h;
  }
  function mkCommit(msg, tree, parent, parent2) {
    var id = newId();
    s.commits[id] = {
      id: id,
      msg: msg,
      tree: copy(tree),
      parent: parent || null,
      parent2: parent2 || null,
      seq: ++s.seq,
      author: (s.config["user.name"] || m("you")) + " <" + (s.config["user.email"] || m("youEmail")) + ">",
      date: new Date().toString().slice(0, 24),
    };
    s.branches[s.head] = id;
    return id;
  }
  function checkoutTree(tree) {
    var un = {};
    for (var n in s.files) if (!(n in s.index)) un[n] = s.files[n];
    var f = copy(tree);
    for (var k in un) f[k] = un[k];
    s.files = f;
    s.index = copy(tree);
  }
  function resolve(r) {
    var m = /^(.*?)(~\d*|\^+)?$/.exec(r),
      base = m[1],
      suf = m[2] || "",
      id;
    if (base === "HEAD" || base === "@") id = headId();
    else if (base in s.branches) id = s.branches[base];
    else if (s.remote && base.indexOf("origin/") === 0 && s.remote.branches[base.slice(7)])
      id = s.remote.branches[base.slice(7)];
    else if (/^[0-9a-f]{4,7}$/.test(base)) {
      var c = keys(s.commits).filter(function (k) {
        return k.indexOf(base) === 0;
      });
      if (c.length === 1) id = c[0];
      else return undefined;
    } else return undefined;
    var n = suf ? (suf[0] === "~" ? parseInt(suf.slice(1), 10) || 1 : suf.length) : 0;
    while (n-- > 0 && id) id = s.commits[id].parent;
    return id || null;
  }
  function lineDiff(a, b) {
    var A = a === "" ? [] : a.split("\n"),
      B = b === "" ? [] : b.split("\n"),
      n = A.length,
      m = B.length,
      L = [],
      i,
      j;
    for (i = 0; i <= n; i++) {
      L[i] = [];
      for (j = 0; j <= m; j++) L[i][j] = 0;
    }
    for (i = n - 1; i >= 0; i--)
      for (j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var r = [];
    i = 0;
    j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) {
        r.push([" ", A[i]]);
        i++;
        j++;
      } else if (L[i + 1][j] >= L[i][j + 1]) {
        r.push(["-", A[i++]]);
      } else r.push(["+", B[j++]]);
    }
    while (i < n) r.push(["-", A[i++]]);
    while (j < m) r.push(["+", B[j++]]);
    return r;
  }
  function tokenize(line) {
    var o = [],
      cur = "",
      q = null,
      has = false;
    function fl() {
      if (cur || has) {
        o.push(cur);
        cur = "";
        has = false;
      }
    }
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (q) {
        if (c === q) q = null;
        else cur += c;
        continue;
      }
      if (c === '"' || c === "'") {
        q = c;
        has = true;
        continue;
      }
      if (c === " " || c === "\t") {
        fl();
        continue;
      }
      if (c === ">") {
        fl();
        if (line[i + 1] === ">") {
          o.push({ r: ">>" });
          i++;
        } else o.push({ r: ">" });
        continue;
      }
      cur += c;
    }
    fl();
    return o;
  }
  function notRepo() {
    err("fatal: not a git repository (or any of the parent directories): .git");
    tip(m("notRepo"));
  }

  function gStatus() {
    p("On branch " + s.head);
    var hid = headId();
    if (!hid) p("\nNo commits yet\n");
    var rid = s.remote && s.upstream[s.head] && s.remote.branches[s.head];
    if (rid && hid) {
      var ra = anc(rid),
        ah = keys(anc(hid)).filter(function (k) {
          return !ra[k];
        }).length;
      if (ah) {
        p("Your branch is ahead of 'origin/" + s.head + "' by " + ah + " commit" + (ah > 1 ? "s" : "") + ".");
        p('  (use "git push" to publish your local commits)\n');
        tip(m("ahead", ah));
      } else p("Your branch is up to date with 'origin/" + s.head + "'.\n");
    }
    var st = staged(),
      un = unstaged(),
      ut = untracked(),
      cf = s.merging ? s.merging.conflicts : [];
    if (s.merging) {
      if (cf.length) {
        p("You have unmerged paths.");
        p('  (fix conflicts and run "git commit")\n');
        p("Unmerged paths:");
        cf.forEach(function (n) {
          p("\tboth modified:   " + n, "del");
        });
        p("");
      } else p('All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n');
    }
    if (st.length) {
      p("Changes to be committed:");
      p('  (use "git restore --staged <file>..." to unstage)');
      st.forEach(function (x) {
        p("\t" + (x[0] + ":   ").slice(0, 12) + x[1], "add");
      });
      p("");
      tip(m("stGreen"));
    }
    if (un.length) {
      p("Changes not staged for commit:");
      p('  (use "git add <file>..." to update what will be committed)');
      un.forEach(function (x) {
        p("\t" + (x[0] + ":   ").slice(0, 12) + x[1], "del");
      });
      p("");
      tip(m("stRed"));
    }
    if (ut.length) {
      p("Untracked files:");
      p('  (use "git add <file>..." to include in what will be committed)');
      ut.forEach(function (n) {
        p("\t" + n, "del");
      });
      p("");
      tip(m("stUntracked"));
    }
    if (!st.length && !un.length && !ut.length && !s.merging) p("nothing to commit, working tree clean");
    else if (!st.length && !s.merging)
      p(
        un.length
          ? 'no changes added to commit (use "git add" and/or "git commit -a")'
          : 'nothing added to commit but untracked files present (use "git add" to track)',
      );
  }
  function gAdd(a) {
    var force = a.indexOf("-f") >= 0,
      targets = a.filter(function (x) {
        return x[0] !== "-" && x !== ".";
      });
    var all = a.indexOf(".") >= 0 || a.indexOf("-A") >= 0 || a.indexOf("--all") >= 0;
    if (!all && !targets.length) {
      p("Nothing specified, nothing added.");
      tip(m("addExample"));
      ok = false;
      return;
    }
    function mark(n) {
      if (s.merging) {
        var i = s.merging.conflicts.indexOf(n);
        if (i >= 0) {
          s.merging.conflicts.splice(i, 1);
          if (/^(<<<<<<<|=======|>>>>>>>)/m.test(s.files[n] || "")) out.push(["warn", "⚠️ " + m("markersLeft", n)]);
        }
      }
    }
    if (all) {
      keys(s.files).forEach(function (n) {
        if (!ignored(n) || n in s.index) {
          s.index[n] = s.files[n];
          mark(n);
        }
      });
      keys(s.index).forEach(function (n) {
        if (!(n in s.files)) delete s.index[n];
      });
      return;
    }
    targets.forEach(function (n) {
      if (n in s.files) {
        if (ignored(n) && !force && !(n in s.index)) {
          err(
            "The following paths are ignored by one of your .gitignore files:\n" +
              n +
              "\nhint: Use -f if you really want to add them.",
          );
          tip(m("ignoredGood"));
          return;
        }
        s.index[n] = s.files[n];
        mark(n);
      } else if (n in s.index) delete s.index[n];
      else {
        var pre = keys(s.files).filter(function (k) {
          return k.indexOf(n.replace(/\/$/, "") + "/") === 0;
        });
        if (pre.length)
          pre.forEach(function (k) {
            if (!ignored(k) || force) s.index[k] = s.files[k];
          });
        else err("fatal: pathspec '" + n + "' did not match any files");
      }
    });
  }
  function gCommit(a) {
    var msg = null,
      all = false,
      amend = false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] === "-m") msg = a[++i];
      else if (a[i] === "-am" || a[i] === "-ma") {
        all = true;
        msg = a[++i];
      } else if (a[i] === "-a" || a[i] === "--all") all = true;
      else if (a[i] === "--amend") amend = true;
    }
    if (all)
      keys(s.index).forEach(function (n) {
        if (n in s.files) s.index[n] = s.files[n];
        else delete s.index[n];
      });
    if (s.merging && s.merging.conflicts.length) {
      err("error: Committing is not possible because you have unmerged files.");
      tip(m("fixConflict"));
      return;
    }
    var hid = headId(),
      st = staged();
    if (amend) {
      if (!hid) {
        err("fatal: You have nothing to amend.");
        return;
      }
      var old = s.commits[hid];
      if (msg == null) msg = old.msg;
      var pushed =
        s.remote &&
        keys(s.remote.branches).some(function (b) {
          return anc(s.remote.branches[b])[hid];
        });
      var id = mkCommit(msg, s.index, old.parent, old.parent2);
      p("[" + s.head + " " + id + "] " + msg);
      tip(m("amended", hid, id));
      if (pushed) out.push(["warn", "⚠️ " + m("amendPushed")]);
      return;
    }
    if (!st.length && !s.merging) {
      p("On branch " + s.head);
      p(
        unstaged().length || untracked().length
          ? 'no changes added to commit (use "git add")'
          : "nothing to commit, working tree clean",
      );
      tip(m("nothingStaged"));
      ok = false;
      return;
    }
    if (msg == null) {
      if (s.merging) msg = "Merge branch '" + s.merging.name + "'";
      else {
        err(m("needM"));
        tip(m("vim"));
        return;
      }
    }
    if (!msg.trim()) {
      err("Aborting commit due to empty commit message.");
      return;
    }
    var id2 = mkCommit(msg, s.index, hid, s.merging ? s.merging.id : null);
    s.merging = null;
    p("[" + s.head + (hid ? "" : " (root-commit)") + " " + id2 + "] " + msg);
    p(" " + st.length + " file" + (st.length === 1 ? "" : "s") + " changed");
  }
  function deco(id) {
    var d = [];
    if (id === headId()) d.push("HEAD -> " + s.head);
    keys(s.branches).forEach(function (b) {
      if (s.branches[b] === id && b !== s.head) d.push(b);
    });
    if (s.remote)
      keys(s.remote.branches).forEach(function (b) {
        if (s.remote.branches[b] === id) d.push("origin/" + b);
      });
    return d.length ? " (" + d.join(", ") + ")" : "";
  }
  function gLog(a) {
    var hid = headId();
    if (!hid) {
      err("fatal: your current branch '" + s.head + "' does not have any commits yet");
      return;
    }
    var one = a.indexOf("--oneline") >= 0,
      A = anc(hid);
    keys(A)
      .map(function (k) {
        return s.commits[k];
      })
      .sort(function (x, y) {
        return y.seq - x.seq;
      })
      .forEach(function (c) {
        if (one) p(c.id + deco(c.id) + " " + c.msg, "");
        else {
          p("commit " + c.id + deco(c.id), "yel");
          if (c.parent2) p("Merge: " + c.parent + " " + c.parent2);
          p("Author: " + c.author);
          p("Date:   " + c.date);
          p("\n    " + c.msg + "\n");
        }
      });
  }
  function gDiff(a) {
    var stg = a.indexOf("--staged") >= 0 || a.indexOf("--cached") >= 0;
    var A = stg ? headTree() : s.index,
      B = stg ? s.index : s.files,
      any = false;
    keys(stg ? Object.assign({}, A, B) : A).forEach(function (n) {
      var x = A[n],
        y = B[n];
      if (x === y) return;
      any = true;
      p("diff --git a/" + n + " b/" + n, "yel");
      if (x === undefined) p("new file", "dim");
      if (y === undefined) p("deleted file", "dim");
      p("--- " + (x === undefined ? "/dev/null" : "a/" + n), "dim");
      p("+++ " + (y === undefined ? "/dev/null" : "b/" + n), "dim");
      lineDiff(x || "", y || "").forEach(function (l) {
        p(l[0] + l[1], l[0] === "+" ? "add" : l[0] === "-" ? "del" : "");
      });
    });
    if (any) tip(m("diffLegend"));
    else tip(stg ? m("diffNoStaged") : m("diffNone"));
  }
  function gBranch(a) {
    var f = a.filter(function (x) {
        return x[0] === "-";
      })[0],
      r = a.filter(function (x) {
        return x[0] !== "-";
      });
    if (f === "-d" || f === "-D" || f === "--delete") {
      var n = r[0];
      if (!n) {
        err("fatal: branch name required");
        return;
      }
      if (!(n in s.branches)) {
        err("error: branch '" + n + "' not found");
        return;
      }
      if (n === s.head) {
        err("error: cannot delete branch '" + n + "' used by worktree");
        tip(m("cantDeleteCurrent"));
        return;
      }
      if (f !== "-D" && !anc(headId())[s.branches[n]]) {
        err(
          "error: the branch '" +
            n +
            "' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D " +
            n +
            "'",
        );
        tip(m("notMerged"));
        return;
      }
      p("Deleted branch " + n + " (was " + s.branches[n] + ").");
      delete s.branches[n];
      return;
    }
    if (f === "-m" || f === "-M") {
      var nn = r[r.length - 1];
      if (!nn) {
        err("fatal: branch name required");
        return;
      }
      if (headId()) s.branches[nn] = headId();
      if (nn !== s.head) delete s.branches[s.head];
      if (s.upstream[s.head]) {
        delete s.upstream[s.head];
      }
      s.head = nn;
      return;
    }
    if (r.length) {
      if (r[0] in s.branches) {
        err("fatal: a branch named '" + r[0] + "' already exists");
        return;
      }
      if (!headId()) {
        err("fatal: not a valid object name: '" + s.head + "'");
        tip(m("needCommit"));
        return;
      }
      s.branches[r[0]] = headId();
      tip(m("branchCreated", r[0], s.head));
      return;
    }
    keys(s.branches).forEach(function (b) {
      p((b === s.head ? "* " : "  ") + b, b === s.head ? "add" : "");
    });
    if (f === "-a" && s.remote)
      keys(s.remote.branches).forEach(function (b) {
        p("  remotes/origin/" + b, "del");
      });
  }
  function switchTo(n, create) {
    if (!n) {
      err("fatal: missing branch name");
      return;
    }
    if (create) {
      if (n in s.branches) {
        err("fatal: a branch named '" + n + "' already exists");
        return;
      }
      if (headId()) s.branches[n] = headId();
      s.head = n;
      p("Switched to a new branch '" + n + "'");
      return;
    }
    if (n === s.head) {
      p("Already on '" + n + "'");
      return;
    }
    if (!(n in s.branches)) {
      err("fatal: invalid reference: " + n);
      tip(m("noBranch", n));
      return;
    }
    var t = treeOf(s.branches[n]);
    if (JSON.stringify(t) !== JSON.stringify(headTree())) {
      if (dirty()) {
        err(
          "error: Your local changes to the following files would be overwritten by checkout:\n\t" +
            staged()
              .concat(unstaged())
              .map(function (x) {
                return x[1];
              })
              .join("\n\t") +
            "\nPlease commit your changes or stash them before you switch branches.\nAborting",
        );
        tip(m("dirtySwitch"));
        return;
      }
      checkoutTree(t);
    }
    s.head = n;
    p("Switched to branch '" + n + "'");
  }
  function gRestore(a) {
    var stg = a.indexOf("--staged") >= 0,
      t = a.filter(function (x) {
        return x[0] !== "-";
      });
    if (
      a.some(function (x) {
        return x.indexOf("--source") === 0;
      })
    ) {
      tip(m("noSource"));
      ok = false;
      return;
    }
    if (!t.length) {
      err("fatal: you must specify path(s) to restore");
      return;
    }
    var h = headTree();
    t.forEach(function (n) {
      if (stg) {
        var list = n === "." ? keys(Object.assign({}, h, s.index)) : [n];
        list.forEach(function (k) {
          if (!(k in s.index) && !(k in h)) {
            err("error: pathspec '" + k + "' did not match any file(s) known to git");
            return;
          }
          if (k in h) s.index[k] = h[k];
          else delete s.index[k];
        });
      } else {
        var l2 = n === "." ? keys(s.index) : [n];
        l2.forEach(function (k) {
          if (!(k in s.index)) {
            err("error: pathspec '" + k + "' did not match any file(s) known to git");
            return;
          }
          s.files[k] = s.index[k];
        });
      }
    });
  }
  function gReset(a) {
    var mode = "mixed",
      r = [];
    a.forEach(function (x) {
      if (x === "--soft" || x === "--hard" || x === "--mixed") mode = x.slice(2);
      else r.push(x);
    });
    var h = headTree();
    if (r.length && resolve(r[0]) === undefined) {
      r.forEach(function (k) {
        if (k in h) s.index[k] = h[k];
        else if (k in s.index) delete s.index[k];
        else err("fatal: ambiguous argument '" + k + "': unknown revision or path not in the working tree.");
      });
      return;
    }
    var id = r.length ? resolve(r[0]) : headId();
    if (!id) {
      err("fatal: ambiguous argument '" + (r[0] || "HEAD") + "': unknown revision or path not in the working tree.");
      tip(m("noCommitThere"));
      return;
    }
    var un = {};
    for (var n in s.files) if (!(n in s.index)) un[n] = s.files[n];
    s.branches[s.head] = id;
    s.merging = null;
    if (mode !== "soft") s.index = copy(treeOf(id));
    if (mode === "hard") {
      var f = copy(treeOf(id));
      for (var k in un) f[k] = un[k];
      s.files = f;
      p("HEAD is now at " + id + " " + s.commits[id].msg);
      out.push(["warn", "⚠️ " + m("hardReset")]);
    } else if (mode === "soft") tip(m("softReset"));
    else {
      var u = unstaged();
      if (u.length) {
        p("Unstaged changes after reset:");
        u.forEach(function (x) {
          p("M\t" + x[1]);
        });
      }
    }
  }
  function gRevert(a) {
    var r = a.filter(function (x) {
        return x[0] !== "-";
      })[0],
      id = r && resolve(r);
    if (!id) {
      err("fatal: bad revision " + (r || ""));
      return;
    }
    if (dirty()) {
      err(
        "error: your local changes would be overwritten by revert.\nhint: commit your changes or stash them to proceed.",
      );
      return;
    }
    var c = s.commits[id],
      pt = treeOf(c.parent),
      cur = headTree(),
      nt = copy(cur),
      bad = false;
    keys(Object.assign({}, c.tree, pt)).forEach(function (n) {
      if (c.tree[n] === pt[n]) return;
      if (cur[n] !== c.tree[n]) bad = true;
      if (pt[n] === undefined) delete nt[n];
      else nt[n] = pt[n];
    });
    if (bad) {
      err("error: could not revert " + id + " (" + m("revertConflict") + ")");
      return;
    }
    var hid = headId();
    checkoutTree(nt);
    var nid = mkCommit('Revert "' + c.msg + '"', nt, hid);
    p("[" + s.head + " " + nid + '] Revert "' + c.msg + '"');
    tip(m("reverted"));
  }
  function gMerge(a) {
    if (a[0] === "--abort") {
      if (!s.merging) {
        err("fatal: There is no merge to abort (MERGE_HEAD missing).");
        return;
      }
      s.merging = null;
      checkoutTree(headTree());
      tip(m("mergeAborted"));
      return;
    }
    var name = a.filter(function (x) {
      return x[0] !== "-";
    })[0];
    if (!name) {
      err("fatal: No remote for the current branch.");
      return;
    }
    if (s.merging) {
      err("fatal: You have not concluded your merge (MERGE_HEAD exists).");
      return;
    }
    var other = resolve(name),
      cur = headId();
    if (!other) {
      err("merge: " + name + " - not something we can merge");
      return;
    }
    if (!cur) {
      err("fatal: " + m("noCommitsYet"));
      return;
    }
    if (anc(cur)[other]) {
      p("Already up to date.");
      return;
    }
    if (dirty()) {
      err(
        "error: Your local changes would be overwritten by merge.\nPlease commit your changes or stash them before you merge.\nAborting",
      );
      return;
    }
    if (anc(other)[cur]) {
      checkoutTree(treeOf(other));
      s.branches[s.head] = other;
      p("Updating " + cur + ".." + other);
      p("Fast-forward");
      tip(m("ff", s.head));
      return;
    }
    var A = anc(cur),
      base = keys(anc(other))
        .filter(function (k) {
          return A[k];
        })
        .sort(function (x, y) {
          return s.commits[y].seq - s.commits[x].seq;
        })[0];
    var bt = treeOf(base),
      ot = treeOf(cur),
      tt = treeOf(other),
      wf = {},
      idx = {},
      cf = [];
    keys(Object.assign({}, bt, ot, tt)).forEach(function (n) {
      var o = ot[n],
        t = tt[n],
        b = bt[n],
        v;
      if (o === t) v = o;
      else if (o === b) v = t;
      else if (t === b) v = o;
      else {
        cf.push(n);
        wf[n] = "<<<<<<< HEAD\n" + (o || "") + "\n=======\n" + (t || "") + "\n>>>>>>> " + name;
        if (o !== undefined) idx[n] = o;
        return;
      }
      if (v !== undefined) {
        wf[n] = v;
        idx[n] = v;
      }
    });
    if (cf.length) {
      var un = {};
      for (var n in s.files) if (!(n in s.index)) un[n] = s.files[n];
      for (var k in un) wf[k] = un[k];
      s.files = wf;
      s.index = idx;
      s.merging = { id: other, name: name, conflicts: cf };
      cf.forEach(function (n) {
        p("Auto-merging " + n);
        p("CONFLICT (content): Merge conflict in " + n, "err");
      });
      p("Automatic merge failed; fix conflicts and then commit the result.");
      tip(m("conflictTip", cf[0]));
      ok = false;
      return;
    }
    checkoutTree(idx);
    mkCommit("Merge branch '" + name + "'", idx, cur, other);
    p("Merge made by the 'ort' strategy.");
  }
  function gRemote(a) {
    if (!a.length) {
      if (s.remote) p("origin");
      return;
    }
    if (a[0] === "-v") {
      if (s.remote) {
        p("origin\t" + s.remote.url + " (fetch)");
        p("origin\t" + s.remote.url + " (push)");
      } else tip(m("noRemoteYet"));
      return;
    }
    if (a[0] === "add" || a[0] === "set-url") {
      if (a[1] !== "origin") {
        tip(m("originOnly"));
        ok = false;
        return;
      }
      if (!a[2]) {
        err("usage: git remote " + a[0] + " origin <url>");
        return;
      }
      if (a[0] === "add" && s.remote) {
        err("error: remote origin already exists.");
        return;
      }
      if (/\/\/[^\/@]*:[^\/@]*@/.test(a[2]) || /gh[pousr]_|github_pat_/.test(a[2]))
        out.push(["warn", "⚠️ " + m("tokenUrl")]);
      if (s.remote) s.remote.url = a[2];
      else s.remote = { url: a[2], branches: {} };
      return;
    }
    if (a[0] === "remove" || a[0] === "rm") {
      s.remote = null;
      s.upstream = {};
      return;
    }
    err("error: unknown subcommand: " + a[0]);
  }
  function gPush(a) {
    var force = false,
      up = false,
      r = [];
    a.forEach(function (x) {
      if (x === "-f" || x === "--force" || x === "--force-with-lease") force = true;
      else if (x === "-u" || x === "--set-upstream") up = true;
      else if (x[0] !== "-") r.push(x);
    });
    if (!s.remote) {
      err("fatal: No configured push destination.");
      tip(m("notConnected"));
      return;
    }
    if (r[0] && r[0] !== "origin") {
      err("fatal: '" + r[0] + "' does not appear to be a git repository");
      return;
    }
    var b = r[1] || s.head;
    if (!r.length && !s.upstream[s.head]) {
      err(
        "fatal: The current branch " +
          s.head +
          " has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin " +
          s.head,
      );
      tip(m("firstPush", s.head));
      return;
    }
    var id = s.branches[b];
    if (!id) {
      err("error: src refspec " + b + " does not match any\nerror: failed to push some refs to '" + s.remote.url + "'");
      tip(m("branchEmpty", b));
      return;
    }
    var rid = s.remote.branches[b];
    if (rid === id) {
      if (up) s.upstream[b] = true;
      p("Everything up-to-date");
      return;
    }
    if (rid && !anc(id)[rid] && !force) {
      err(
        "To " +
          s.remote.url +
          "\n ! [rejected]        " +
          b +
          " -> " +
          b +
          " (non-fast-forward)\nerror: failed to push some refs to '" +
          s.remote.url +
          "'",
      );
      tip(m("rejected"));
      return;
    }
    s.remote.branches[b] = id;
    p("To " + s.remote.url);
    p(rid ? "   " + rid + ".." + id + "  " + b + " -> " + b : " * [new branch]      " + b + " -> " + b);
    if (up) {
      s.upstream[b] = true;
      p("branch '" + b + "' set up to track 'origin/" + b + "'.");
    }
    if (force) out.push(["warn", "⚠️ " + m("forced")]);
  }
  function gStash(a) {
    var sub = a[0] && a[0][0] !== "-" ? a[0] : "push";
    if (sub === "push" || sub === "save") {
      if (!dirty()) {
        p("No local changes to save");
        return;
      }
      var tf = {};
      keys(s.index).forEach(function (n) {
        if (n in s.files) tf[n] = s.files[n];
      });
      var hid = headId();
      s.stash.unshift({
        index: copy(s.index),
        files: tf,
        branch: s.head,
        on: hid ? hid + " " + s.commits[hid].msg : "",
      });
      checkoutTree(headTree());
      p("Saved working directory and index state WIP on " + s.head + ": " + s.stash[0].on);
      tip(m("stashed"));
      return;
    }
    if (sub === "list") {
      s.stash.forEach(function (x, i) {
        p("stash@{" + i + "}: WIP on " + x.branch + ": " + x.on);
      });
      return;
    }
    if (sub === "pop" || sub === "apply") {
      if (!s.stash.length) {
        err("No stash entries found.");
        return;
      }
      var st = s.stash[0];
      Object.assign(s.files, st.files);
      Object.assign(s.index, st.index);
      if (sub === "pop") s.stash.shift();
      gStatus();
      if (sub === "pop") p("Dropped refs/stash@{0}");
      return;
    }
    if (sub === "drop") {
      if (!s.stash.length) {
        err("No stash entries found.");
        return;
      }
      s.stash.shift();
      p("Dropped refs/stash@{0}");
      return;
    }
    if (sub === "clear") {
      s.stash = [];
      return;
    }
    err(m("stashSub", sub));
  }
  function gRm(a) {
    var cached = a.indexOf("--cached") >= 0;
    a.filter(function (x) {
      return x[0] !== "-";
    }).forEach(function (n) {
      if (!(n in s.index)) {
        err("fatal: pathspec '" + n + "' did not match any files");
        return;
      }
      delete s.index[n];
      if (!cached) delete s.files[n];
      p("rm '" + n + "'");
      if (cached) tip(m("rmCached", n));
    });
  }
  function gConfig(a) {
    a = a.filter(function (x) {
      return x !== "--global" && x !== "--local";
    });
    if (a[0] === "--list" || a[0] === "-l") {
      keys(s.config).forEach(function (k) {
        p(k + "=" + s.config[k]);
      });
      return;
    }
    if (a.length >= 2) {
      s.config[a[0]] = a.slice(1).join(" ");
      return;
    }
    if (a.length === 1) {
      if (a[0] in s.config) p(s.config[a[0]]);
      else ok = false;
      return;
    }
    err(m("configUsage"));
  }
  function gClean(a) {
    var fl = a.join(""),
      ut = untracked();
    if (/n/.test(fl)) {
      ut.forEach(function (n) {
        p("Would remove " + n);
      });
      return;
    }
    if (!/f/.test(fl)) {
      err("fatal: clean.requireForce is true and -f not given: refusing to clean");
      return;
    }
    ut.forEach(function (n) {
      delete s.files[n];
      p("Removing " + n);
    });
    if (ut.length) out.push(["warn", "⚠️ " + m("cleaned")]);
  }
  var HELP = [
    m("helpTitle"),
    "  git init | status | add | commit | log | diff | branch | switch | checkout | merge",
    "  git remote | push | pull | fetch | restore | reset | revert | stash | rm | config | clean",
    m("helpShell"),
    m("helpTip"),
  ];
  var REAL = [
    "rebase",
    "cherry-pick",
    "tag",
    "blame",
    "show",
    "reflog",
    "mv",
    "bisect",
    "worktree",
    "submodule",
    "grep",
    "shortlog",
    "describe",
    "gc",
  ];
  function git(a) {
    var sub = a[0];
    a = a.slice(1);
    if (!sub || sub === "help" || sub === "--help") {
      HELP.forEach(function (l) {
        p(l);
      });
      return;
    }
    if (sub === "--version" || sub === "version") {
      p("git version 2.47.0 (" + m("simulated") + ")");
      return;
    }
    if (sub === "config") return gConfig(a);
    if (sub === "init") {
      if (s.inited) {
        p("Reinitialized existing Git repository in /home/ban/du-an/.git/");
        return;
      }
      s.inited = true;
      p("Initialized empty Git repository in /home/ban/du-an/.git/");
      tip(m("inited"));
      return;
    }
    if (sub === "clone") {
      tip(m("clone"));
      return;
    }
    if (!s.inited) return notRepo();
    switch (sub) {
      case "status":
        return gStatus();
      case "add":
        return gAdd(a);
      case "commit":
        return gCommit(a);
      case "log":
        return gLog(a);
      case "diff":
        return gDiff(a);
      case "branch":
        return gBranch(a);
      case "switch":
        return switchTo(
          a.filter(function (x) {
            return x[0] !== "-";
          })[0],
          a.indexOf("-c") >= 0 || a.indexOf("--create") >= 0,
        );
      case "checkout":
        if (a[0] === "-b") return switchTo(a[1], true);
        if (a[0] === "--") return gRestore(a.slice(1));
        if (a[0] in s.branches) return switchTo(a[0]);
        if (a[0] in s.index || a[0] === ".") return gRestore(a);
        err("error: pathspec '" + (a[0] || "") + "' did not match any file(s) known to git");
        return;
      case "merge":
        return gMerge(a);
      case "remote":
        return gRemote(a);
      case "push":
        return gPush(a);
      case "pull":
        if (!s.remote) {
          err("fatal: No remote repository specified.");
          tip(m("noRemotePull"));
          return;
        }
        p("Already up to date.");
        tip(m("pull"));
        return;
      case "fetch":
        if (!s.remote) {
          err("fatal: No remote repository specified.");
          return;
        }
        tip(m("fetch"));
        return;
      case "restore":
        return gRestore(a);
      case "reset":
        return gReset(a);
      case "revert":
        return gRevert(a);
      case "stash":
        return gStash(a);
      case "rm":
        return gRm(a);
      case "clean":
        return gClean(a);
    }
    if (REAL.indexOf(sub) >= 0) {
      tip(m("realNotSim", sub));
      ok = false;
      return;
    }
    err("git: '" + sub + "' is not a git command. See 'git --help'.");
  }
  function exec(line) {
    var t = tokenize(line);
    if (!t.length) return;
    var cmd = t[0],
      ri = -1;
    t.forEach(function (x, i) {
      if (typeof x !== "string" && ri < 0) ri = i;
    });
    var args = t.slice(1, ri < 0 ? t.length : ri).filter(function (x) {
      return typeof x === "string";
    });
    if (cmd === "git") return git(args);
    if (cmd === "echo") {
      var text = args.join(" ");
      if (ri < 0) {
        p(text);
        return;
      }
      var f = t[ri + 1];
      if (typeof f !== "string") {
        err("zsh: parse error near \\n");
        return;
      }
      if (t[ri].r === ">>" && s.files[f]) s.files[f] += "\n" + text;
      else s.files[f] = text;
      return;
    }
    if (cmd === "ls") {
      var fl = args
          .filter(function (x) {
            return x[0] === "-";
          })
          .join(""),
        n = keys(s.files).filter(function (k) {
          return k[0] !== "." || /a/.test(fl);
        });
      if (s.inited && /a/.test(fl)) n.unshift(".git/");
      if (n.length) p(n.join("   "));
      return;
    }
    if (cmd === "cat") {
      if (!args.length) {
        err("cat: " + m("catMissing"));
        return;
      }
      args.forEach(function (f) {
        if (f in s.files) p(s.files[f]);
        else err("cat: " + f + ": No such file or directory");
      });
      return;
    }
    if (cmd === "touch") {
      args.forEach(function (f) {
        if (!(f in s.files)) s.files[f] = "";
      });
      return;
    }
    if (cmd === "rm") {
      args
        .filter(function (x) {
          return x[0] !== "-";
        })
        .forEach(function (f) {
          if (f in s.files) delete s.files[f];
          else err("rm: " + f + ": No such file or directory");
        });
      return;
    }
    if (cmd === "pwd") {
      p("/home/ban/du-an");
      return;
    }
    if (cmd === "help") {
      HELP.forEach(function (l) {
        p(l);
      });
      return;
    }
    if (cmd === "cd" || cmd === "mkdir") {
      tip(m("oneDir"));
      return;
    }
    err("zsh: command not found: " + cmd);
  }
  function run(line) {
    out = [];
    ok = true;
    line = String(line).replace(/[“”]/g, '"').replace(/[‘’]/g, "'").trim();
    var parts = line.split(/\s*&&\s*/);
    for (var i = 0; i < parts.length && ok; i++) exec(parts[i]);
    return { out: out, ok: ok };
  }
  return {
    s: s,
    run: run,
    headId: headId,
    headTree: headTree,
    staged: staged,
    unstaged: unstaged,
    untracked: untracked,
    ignored: ignored,
    anc: anc,
    dirty: dirty,
  };
}

if (typeof module !== "undefined") module.exports = { createSim: createSim };
