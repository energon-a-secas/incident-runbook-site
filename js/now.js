// The first screen. Someone arrives here mid-incident as often as they come
// to read, so the way into a live problem comes before the manual itself:
// a search that lists places to go, the ten minute pass, and each alert.

import { chapters, sectionIndex } from './content/index.js';
import { sectionText, escHtml } from './utils.js';

const alerts = chapters.find(c => c.id === 'failure-modes').sections.filter(s => s.id !== 'fm-how-to-read');

const FIRST_MOVES = [
  { id: 'ten-minute-pass', title: 'Ten minute pass', text: 'The checks that find most causes, in order.' },
  { id: 'three-questions', title: 'Three questions first', text: 'Sixty seconds before you touch anything.' },
  { id: 'rollback', title: 'Roll back', text: 'Restore service now, understand it later.' },
  { id: 'how-to-use', title: 'Escalate', text: 'What to have ready before you call someone.' }
];

// Words people type under pressure, and the sections that answer them.
const ALIASES = {
  'fm-5xx': '500 502 503 504 down outage crash error errors site website',
  'fm-latency': 'slow timeout timeouts lag hanging p99',
  'fm-cpu': 'cpu load throttled',
  'fm-oom': 'oom memory restart restarting crashloop crashloopbackoff killed',
  'fm-disk': 'disk space full storage enospc',
  'fm-db': 'db sql query queries locks postgres mysql',
  'fm-network': 'dns connection refused unreachable vpn packet',
  'fm-tls': 'ssl cert certificate expired https',
  'fm-pipeline': 'ci build deploy failing jenkins actions',
  'fm-secrets': 'leak leaked token key password credentials',
  'fm-login': 'hacked breach phishing account',
  'fm-vuln': 'cve patch log4j',
  'rollback': 'revert undo deploy',
  'how-to-use': 'escalate escalation who call'
};

const index = sectionIndex.map(s => ({
  id: s.id,
  number: s.number,
  title: s.title,
  chapter: s.chapterTitle,
  head: `${s.title} ${ALIASES[s.id] || ''}`.toLowerCase().split(/[^a-z0-9]+/),
  body: sectionText(s)
}));

/** Sections for a query, best first. A word in a title or alias outranks one
 *  in the text. When no section has every word, sections with some are shown. */
export function findSections(query, limit = 6) {
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length > 1);
  if (!terms.length) return [];
  const scored = index.map(s => {
    let score = 0, hits = 0;
    for (const t of terms) {
      const inHead = s.head.includes(t) ? 10 : s.head.some(w => w.startsWith(t)) ? 6 : 0;
      const points = inHead || (s.body.includes(t) ? 1 : 0);
      if (points) { score += points; hits++; }
    }
    return { ...s, score, hits };
  }).filter(s => s.hits);
  const all = scored.filter(s => s.hits === terms.length);
  return (all.length ? all : scored).sort((a, b) => b.score - a.score).slice(0, limit);
}

export function renderNow() {
  return `<section class="now" id="now" aria-labelledby="nowTitle">
    <h2 class="now-title" id="nowTitle">Is something broken right now?</h2>
    <label class="now-label" for="nowSearch">Describe what you see</label>
    <input class="now-search" type="search" id="nowSearch" placeholder="502 errors, disk full, certificate expired" autocomplete="off" spellcheck="false" aria-describedby="nowCount">
    <p class="now-count" id="nowCount" role="status"></p>
    <ul class="now-results" id="nowResults" hidden></ul>
    <div class="now-start" id="nowStart">
      <ul class="now-moves">${FIRST_MOVES.map(m => `
        <li><a class="now-move" href="#${m.id}"><strong>${escHtml(m.title)}</strong><span>${escHtml(m.text)}</span></a></li>`).join('')}
      </ul>
      <h3 class="now-sub">Or start from the alert</h3>
      <ul class="now-alerts">${alerts.map(s => `
        <li><a href="#${s.id}">${escHtml(s.title)}</a></li>`).join('')}
      </ul>
    </div>
    <p class="now-calm">Nothing on fire? <a href="#preface">Read the manual from the start</a>.</p>
  </section>`;
}

export function initNow() {
  const input = document.getElementById('nowSearch');
  const list = document.getElementById('nowResults');
  const start = document.getElementById('nowStart');
  const count = document.getElementById('nowCount');

  input.addEventListener('input', () => {
    const query = input.value.trim();
    const found = findSections(query);
    list.hidden = !found.length;
    // With no match the first moves stay up: they work for any incident.
    start.hidden = found.length > 0;
    count.textContent = !query || found.length ? '' : 'Nothing in the manual matches that. The ten minute pass works for any incident.';
    list.innerHTML = found.map(s => `<li><a href="#${escHtml(s.id)}">
      <strong>${escHtml(s.title)}</strong><span>${escHtml(s.number)} ${escHtml(s.chapter)}</span></a></li>`).join('');
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    const first = list.querySelector('a');
    if (first) first.click();
  });
}
