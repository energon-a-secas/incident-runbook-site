import { renderDoc, renderToc } from './render.js';
import { initScrollSpy, initDrawer } from './nav.js';
import { initEvents } from './events.js';
import { initNow } from './now.js';

renderDoc();
renderToc();
initDrawer();
initEvents();
initNow();
initScrollSpy();

if (location.hash) {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) target.scrollIntoView();
}
