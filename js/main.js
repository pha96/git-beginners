/* Start-up: open the first lesson that is not finished yet. */
var first = 0;
for (var i = 0; i < LESSONS.length; i++) {
  if (LESSONS[i].steps.length && !store.done[LESSONS[i].id]) {
    first = i;
    break;
  }
}
loadLesson(first);
