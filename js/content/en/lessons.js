/* English: lesson text. Each step is [task, explanation, hint command].
   Step count and file names must match LESSON_CHECKS in js/lessons.js. */
var LESSON_TEXT = {
  first: {
    title: "Your first commit",
    intro:
      "You have a project folder containing <code>index.html</code>. Turn it into a Git repository and create your first save point.",
    setup: ['echo "<h1>Hello</h1>" > index.html'],
    steps: [
      [
        "Tell Git your name",
        "Every commit records its author. You only do this once per computer.",
        'git config --global user.name "Your Name"',
      ],
      [
        "…and your email",
        "⚠️ This email is public in every commit. To keep your real address private, use the “noreply” address GitHub gives you (Settings → Emails).",
        'git config --global user.email "you@example.com"',
      ],
      [
        "Create a Git repository in this folder",
        "This creates the hidden <code>.git</code> folder. Run it once per project.",
        "git init",
      ],
      [
        "Ask Git: “what's going on?”",
        "<code>git status</code> is the command you will type most. Not sure what is happening? Type it.",
        "git status",
      ],
      [
        "Choose <code>index.html</code> for the next save",
        "<code>git add</code> puts the file in “staging” — like placing things in a box before taping it shut.",
        "git add index.html",
      ],
      [
        "Create the save point (commit) with a message",
        "A good message answers “what does this change do?”. For example: “Add home page”.",
        'git commit -m "Add home page"',
      ],
      [
        "Look at the history",
        "Each commit has an ID (a string of letters and digits) — its “address” for coming back later.",
        "git log",
      ],
    ],
  },
  edit: {
    title: "Edit and save again",
    intro: "Your daily loop: <b>edit → review → add → commit</b>. The project already has one commit.",
    setup: ["git init", 'echo "<h1>Hello</h1>" > index.html', "git add .", 'git commit -m "First commit"'],
    steps: [
      [
        "Add a line to <code>index.html</code>",
        'In real life you edit files in an editor. Here we use <code>echo "…" &gt;&gt; file</code> to append a line.',
        'echo "<p>My first page</p>" >> index.html',
      ],
      ["Check the status", "Git reports the file as “modified”.", "git status"],
      [
        "See exactly what changed",
        "Always read <code>git diff</code> before committing — it is safety habit number one.",
        "git diff",
      ],
      [
        "Stage every change",
        "The dot means “everything in this folder”. Convenient, but make sure you looked at <code>git status</code> first.",
        "git add .",
      ],
      ["Commit", "", 'git commit -m "Add intro paragraph"'],
      ["View the compact history", "", "git log --oneline"],
    ],
  },
  branch: {
    title: "Working with branches",
    intro: "A branch is a “parallel draft”: experiment freely without touching the main line, <code>main</code>.",
    setup: ["git init", 'echo "<h1>Hello</h1>" > index.html', "git add .", 'git commit -m "First commit"'],
    steps: [
      [
        "Create a new branch and switch to it",
        "<code>-c</code> = create. Name the branch after the work you are doing.",
        "git switch -c add-contact",
      ],
      ["Create <code>contact.html</code>", "", 'echo "<h1>Contact</h1>" > contact.html'],
      ["Add the new file", "", "git add contact.html"],
      ["Commit on this branch", "", 'git commit -m "Add contact page"'],
      [
        "Go back to <code>main</code>",
        "Watch the diagram: <code>contact.html</code> vanishes from the working directory! It is safe on the other branch.",
        "git switch main",
      ],
      [
        "Merge your branch into <code>main</code>",
        "Always stand on the <b>receiving</b> branch (main) and merge the <b>giving</b> branch in.",
        "git merge add-contact",
      ],
      [
        "Delete the merged branch",
        "<code>-d</code> only deletes branches that are already merged, so it is safe.",
        "git branch -d add-contact",
      ],
    ],
  },
  remote: {
    title: "Put your code on GitHub",
    intro:
      "A remote is a copy of the repository on a server (GitHub, GitLab…). Assume you already created an empty repository on GitHub and have its URL.",
    setup: ["git init", 'echo "<h1>Hello</h1>" > index.html', "git add .", 'git commit -m "First commit"'],
    steps: [
      [
        "Connect your local repository to the one on GitHub",
        "<code>origin</code> is the conventional name for the main remote.",
        "git remote add origin https://github.com/you/project.git",
      ],
      [
        "Double-check the remote address",
        "Before pushing, always know where your code is going — and whether that repository is <b>public</b> or <b>private</b>.",
        "git remote -v",
      ],
      [
        "Push <code>main</code> for the first time",
        "<code>-u</code> remembers the link main ↔ origin/main, so next time <code>git push</code> is enough.",
        "git push -u origin main",
      ],
      ["Make another small edit", "", 'echo "<p>New update</p>" >> index.html'],
      ["Stage the change", "", "git add ."],
      ["Commit", "", 'git commit -m "Update home page"'],
      [
        "Compare your status with the remote",
        "Git says you are “ahead by 1 commit”: the new commit exists only on your machine.",
        "git status",
      ],
      ["Push it", "", "git push"],
      [
        "Fetch the latest changes from the remote",
        "On a team: <b>pull before you start, pull before you push</b>.",
        "git pull",
      ],
    ],
  },
  secret: {
    title: "Keep secrets out with .gitignore",
    intro:
      "The project has a <code>.env</code> file with an API key and a very heavy <code>node_modules/</code> folder. Neither may go into Git.",
    setup: [
      "git init",
      'echo "console.log(process.env.API_KEY)" > app.js',
      "git add .",
      'git commit -m "Set up app"',
      'echo "API_KEY=sk-top-secret-123456" > .env',
      'echo "// downloaded library" > node_modules/lib.js',
    ],
    steps: [
      [
        "See what Git sees",
        "<code>.env</code> and <code>node_modules/</code> are “untracked”. If you typed <code>git add .</code> now, the secret would slip into a commit!",
        "git status",
      ],
      [
        "Create <code>.gitignore</code> to skip <code>.env</code>",
        "<code>.gitignore</code> lists things Git pretends not to see.",
        'echo ".env" > .gitignore',
      ],
      [
        "Ignore <code>node_modules/</code> too",
        "<code>&gt;&gt;</code> appends a line to the file (<code>&gt;</code> would overwrite it).",
        'echo "node_modules/" >> .gitignore',
      ],
      ["Check again", "Both have disappeared from the list; only <code>.gitignore</code> remains.", "git status"],
      ["Now <code>git add .</code> is safe", "", "git add ."],
      [
        "Commit <code>.gitignore</code>",
        "Commit <code>.gitignore</code> so the whole team is protected.",
        'git commit -m "Add .gitignore"',
      ],
    ],
  },
  undo: {
    title: "Undoing mistakes",
    intro:
      "You just wrecked <code>index.html</code> by accident, and the folder also holds a private file, <code>private-notes.txt</code>. Learn three safe ways to undo.",
    setup: [
      "git init",
      'echo "<h1>Home</h1>" > index.html',
      "git add .",
      'git commit -m "Home page"',
      'echo "aaaa oops deleted everything!!!" > index.html',
      'echo "Wifi password: 12345678" > private-notes.txt',
    ],
    steps: [
      ["Look at the situation", "", "git status"],
      [
        "Discard the changes in <code>index.html</code> and return to the committed version",
        "⚠️ Discarded changes are gone for good — only do this when you are sure you do not need them.",
        "git restore index.html",
      ],
      ["Suppose you hastily add everything…", "Oh no — the private notes are staged too!", "git add ."],
      [
        "Take the private file out of staging",
        "The file stays on your machine; it just will not be in the next commit.",
        "git restore --staged private-notes.txt",
      ],
      ["Add a footer", "", 'echo "<footer>2026</footer>" >> index.html'],
      [
        "Add exactly one file",
        "Adding files by name is a safer habit than <code>git add .</code>",
        "git add index.html",
      ],
      ["Commit — with a deliberate typo", "", 'git commit -m "Add fotter"'],
      [
        "Fix the message of the commit you just made",
        "Only <code>--amend</code> commits that are <b>not pushed</b>. Once pushed, leave history alone.",
        'git commit --amend -m "Add footer"',
      ],
    ],
  },
  conflict: {
    title: "Resolving a merge conflict",
    intro:
      "You and a teammate changed the same line of <code>greeting.txt</code> on two branches. When merging, Git cannot tell which version to keep — that is a conflict. Perfectly normal!",
    setup: [
      "git init",
      'echo "Hello" > greeting.txt',
      "git add .",
      'git commit -m "Greeting"',
      "git switch -c teammate",
      'echo "Hello everyone" > greeting.txt',
      'git commit -am "Greet everyone"',
      "git switch main",
      'echo "Hello world" > greeting.txt',
      'git commit -am "Greet the world"',
    ],
    steps: [
      ["Try to merge your teammate's branch", "", "git merge teammate"],
      [
        "Open the file",
        "The part between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> and <code>=======</code> is yours; from <code>=======</code> to <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> is the other branch's.",
        "cat greeting.txt",
      ],
      [
        "Rewrite the file as the final content you want (remove all markers)",
        "Keep yours, keep theirs, or combine both.",
        'echo "Hello world and everyone" > greeting.txt',
      ],
      ["Tell Git: “resolved”", "", "git add greeting.txt"],
      [
        "Commit to finish the merge",
        "If it gets confusing, <code>git merge --abort</code> always takes you back to before the merge.",
        'git commit -m "Merge greetings"',
      ],
    ],
  },
  free: {
    title: "Free playground",
    intro:
      "No tasks here — try any command you like. Type <code>help</code> to see the supported commands. If you get lost, press “Restart lesson”.",
    setup: [
      "git init",
      'echo "<h1>Hello</h1>" > index.html',
      "git add .",
      'git commit -m "First commit"',
      'echo "body { margin: 0 }" > style.css',
    ],
    steps: [],
  },
};

if (typeof module !== "undefined") module.exports = { LESSON_TEXT: LESSON_TEXT };
