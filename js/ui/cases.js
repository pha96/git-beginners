/* "Common situations" tab: built from CASES. */
$("#caseList").innerHTML = CASES.map(function (c) {
  return (
    '<details class="card"><summary><span>' +
    esc(c.t) +
    '</span><span class="badge b' +
    c.r +
    '">' +
    T.risk[c.r] +
    "</span></summary>" +
    '<div class="body"><p class="note">' +
    esc(c.d) +
    "</p>" +
    c.s
      .map(function (x) {
        return cmdLine(x[0]) + (x[1] ? '<p class="note">' + esc(x[1]) + "</p>" : "");
      })
      .join("") +
    (c.w ? '<div class="alert' + (c.r === 2 ? " bad" : "") + '">⚠️ ' + esc(c.w) + "</div>" : "") +
    "</div></details>"
  );
}).join("");
