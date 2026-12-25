/* Tabs are plain links (#learn, #cases, #translate, #safety), so each one has its own shareable URL
   and the browser's back button works. */
var TABS = ["learn", "cases", "translate", "safety"];
function showTab(id) {
  if (TABS.indexOf(id) < 0) id = TABS[0];
  document.querySelectorAll("#nav a").forEach(function (a) {
    var on = a.getAttribute("href") === "#" + id;
    a.classList.toggle("on", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.querySelectorAll("main > section").forEach(function (x) {
    x.classList.toggle("on", x.id === id);
  });
}
window.addEventListener("hashchange", function () {
  showTab(location.hash.slice(1));
  window.scrollTo(0, 0);
});
showTab(location.hash.slice(1));
