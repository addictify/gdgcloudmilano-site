// Loaded by the "Check the form" page that /api/apply/ returns (src/pages/api/apply.ts).
// A file, not inline code: the Content Security Policy in vercel.json refuses inline scripts.
// "Go back to the form" returns through the history, so the form still holds what the person typed.
document.querySelector('[data-back]').addEventListener('click', function (e) {
  if (history.length > 1) {
    e.preventDefault();
    history.back();
  }
});
