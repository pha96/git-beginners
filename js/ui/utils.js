/* Shared helpers: element lookup, HTML escaping, string templates, copy buttons. */
function $(q, el) {
  return (el || document).querySelector(q);
}
function esc(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
/* fmt("Step {0}/{1}", 2, 5) → "Step 2/5" */
function fmt(s) {
  var a = arguments;
  return s.replace(/\{(\d)\}/g, function (_, i) {
    return a[+i + 1];
  });
}
function copyText(t, btn) {
  function done() {
    var o = btn.textContent;
    btn.textContent = T.copied;
    setTimeout(function () {
      btn.textContent = o;
    }, 1200);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {});
  else {
    var ta = document.createElement("textarea");
    ta.value = t;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {}
    ta.remove();
  }
}
/* A dark command box with a copy button. Lines starting with "(" are instructions, not commands. */
function cmdLine(c) {
  var copyable = c[0] !== "(";
  return (
    '<div class="cmdline"><span class="cmd">' +
    esc(c) +
    "</span>" +
    (copyable ? '<button type="button" data-copy="' + esc(c) + '">' + T.copy + "</button>" : "") +
    "</div>"
  );
}
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-copy]");
  if (b) copyText(b.getAttribute("data-copy"), b);
});
