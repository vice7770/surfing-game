// Lets the film's frame glide to its new place. `change` does whatever moves it: another page, the rest, another size of the words.
// The look needs none of this. Without it the frame is simply there at once, and that is right for "less motion".
function moveFilm(film, change, calm = matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const place = () => { const r = film.getBoundingClientRect(); return { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` }; };
  const from = place(); film.gliding?.cancel(); film.style.position = ''; change(); const to = place();
  if (calm || JSON.stringify(from) === JSON.stringify(to)) return;
  film.style.position = 'fixed';   // the grid keeps its place free meanwhile
  const glide = film.gliding = film.animate([{ inset: 'auto', minHeight: 0, ...from }, { inset: 'auto', minHeight: 0, ...to }], { duration: 700, easing: 'cubic-bezier(.3, .7, .1, 1)' });
  glide.onfinish = () => { if (film.gliding === glide) film.style.position = ''; };
}
