// Shows the work board (the presentation mode was removed 29.11.26; this stays the board's entry point).
function setMode(){
  document.body.classList.remove('deck-mode', 'film-mode');
  try { localStorage.removeItem('penguin-mode'); localStorage.removeItem('penguin-slide'); } catch(e){}
  window.scrollTo({ top: 0 });
  if (window.FilmMode) FilmMode.enter();
  if (window.BoardMotion) BoardMotion.enter();
}
