/* English: "Publishing safely" tab. CHECK (checklist), GAME ([file, 1 = must not be committed, why]), DANGER (risky commands). */
var CHECK = [
  "I ran <code>git status</code> and read the list of files to be committed",
  "I read <code>git diff --staged</code> — no passwords, API keys, tokens or database connection strings in the code",
  "<code>.env</code>, key files (<code>.pem</code>, <code>id_rsa</code>) and config files with secrets are all in <code>.gitignore</code>",
  "No personal or customer data (.sql, .csv, scans of documents…) in the commit",
  "No generated folders or heavy files (<code>node_modules/</code>, <code>dist/</code>, videos, archives)",
  "I know whether the repository is <b>public</b> or <b>private</b> (<code>git remote -v</code> shows where it goes)",
  "I am on the right branch (not pushing straight to the team's <code>main</code> if the process requires a pull request)",
  "I am not using <code>--force</code> unless I fully understand the consequences",
];
var GAME = [
  ["src/app.js", 0, "Source code — exactly what should be committed"],
  [".env", 1, "Holds API keys and database passwords"],
  ["README.md", 0, "Project documentation — good to have"],
  ["node_modules/", 1, "Dependencies can be re-downloaded with npm install, and are huge"],
  [".env.example", 0, "A template without real values — DO commit it so others know which variables are needed"],
  ["id_rsa", 1, "SSH private key — leaking it gives away access to your servers"],
  ["package.json", 0, "The dependency list — must be committed"],
  [".DS_Store", 1, "macOS clutter"],
  ["config/database.yml (with password)", 1, "A password written straight into a config file"],
  ["customer-backup.sql", 1, "Customers' personal data"],
  [".gitignore", 0, "Commit it so the whole team is protected"],
  ["dist/", 1, "Build output — can be regenerated, no need to store it"],
  ["firebase-adminsdk-key.json", 1, "Service account key — admin rights over the whole cloud project"],
];
var DANGER = [
  [
    "git push --force",
    "Overwrites remote history and can delete teammates' commits",
    "git push --force-with-lease, and only on your own branch",
  ],
  [
    "git reset --hard",
    "Permanently deletes every uncommitted change",
    "git stash (set aside instead of deleting) or git reset --soft",
  ],
  ["git clean -fd", "Permanently deletes untracked files", "git clean -n to preview what would be deleted"],
  ["git add . / git add -A", "Easily sweeps in secrets and junk files", "git status first; or git add <each-file>"],
  [
    "git commit --amend / rebase (after pushing)",
    "Rewrites history others have already pulled",
    "git revert to create a correcting commit",
  ],
  [
    "git checkout -- . / git restore .",
    "Discards all unstaged changes",
    "git diff first to see what you are about to lose",
  ],
];
