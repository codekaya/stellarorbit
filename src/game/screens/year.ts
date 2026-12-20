import { YEAR_2026 } from '../../content/year2026';
import { h } from '../../ui/dom';
import { starIcon } from '../../ui/widgets';
import type { Screen } from '../app';
import { isDone, recordMilestone } from '../progress';
import { quizPanel } from '../scene';
import { topBar } from '../topbar';

export const yearScreen: Screen = (app, root) => {
  const p = app.progress;
  const got = YEAR_2026.filter((m) => isDone(p, m.id)).length;
  const grid = h('div', { class: 'cards' });
  YEAR_2026.forEach((m, i) => {
    const done = isDone(p, m.id);
    const b = h('button', { class: `mcard ${done ? 'done' : ''}`, 'data-test': `milestone-${i}` },
      h('span', { class: 'num' }, done ? starIcon(true) : String(i + 1)),
      h('span', {}, h('span', { class: 't', text: m.title }), h('span', { class: 'd', text: shortDate(m.date) })));
    b.addEventListener('click', () => { app.sfx.select(); app.go({ name: 'milestone', id: m.id }); });
    grid.append(b);
  });
  root.append(
    topBar(app, '2026 ON STELLAR', () => app.go({ name: 'map' })),
    h('div', { class: 'scroll' },
      h('p', { style: { margin: '4px 0 14px', lineHeight: '1.9' } }, `What happened on Stellar this year, in ${YEAR_2026.length} short stories. Read one, answer one question, win a star. `, h('strong', { text: `${got}/${YEAR_2026.length} stars` })),
      grid),
  );
  (grid.querySelector('.mcard:not(.done)') as HTMLElement | null)?.focus();
};

function shortDate(d: string): string {
  return d.replace(/\s*\(.*?\)\s*/g, ' ').trim();
}

export const milestoneScreen: Screen<{ id: string }> = (app, root, { id }) => {
  const i = YEAR_2026.findIndex((m) => m.id === id);
  const m = YEAR_2026[i];
  if (!m) { app.go({ name: 'year' }); return; }
  const stage = h('div', { class: 'scene', style: { position: 'relative' } });
  const quizBtn = h('button', { class: 'btn big', text: 'Answer the question', 'data-test': 'milestone-quiz' });
  stage.append(h('div', { class: 'scroll' }, h('div', { class: 'panel', style: { maxWidth: '760px', margin: '0 auto' } },
    h('span', { class: 'kicker', text: `${i + 1} / ${YEAR_2026.length} · ${m.date}` }),
    h('h2', { text: m.title }),
    h('p', { text: m.story }),
    h('h3', { text: 'Why it matters' }),
    h('p', { text: m.why }),
    h('div', { class: 'sources' }, 'Sources: ', ...m.sources.flatMap((s, k) => [k ? ' · ' : '', h('a', { href: s, target: '_blank', rel: 'noopener', text: new URL(s).hostname.replace(/^www\./, '') })])),
    h('div', { class: 'row' }, quizBtn),
  )));
  root.append(topBar(app, '2026 ON STELLAR', () => app.go({ name: 'year' })), stage);
  quizBtn.addEventListener('click', async () => {
    app.sfx.tap();
    const ok = await quizPanel(stage, { ...m.quiz, why: `The answer: ${m.quiz.options[m.quiz.answer]}.` }, app, 'QUESTION');
    recordMilestone(app.progress, m.id, ok);
    app.save();
    const next = YEAR_2026[i + 1];
    const nextBtn = h('button', { class: 'btn', text: next ? 'Next story →' : 'All stories', 'data-test': 'milestone-next' });
    const list = h('button', { class: 'btn ghost', text: 'List' });
    const row = h('div', { class: 'stars-row' }, starIcon(ok, 'xl'));
    const o = h('div', { class: 'overlay' }, h('div', { class: 'panel', style: { textAlign: 'center' } },
      h('h2', { text: ok ? 'Star earned!' : 'No star this time' }), row,
      h('p', { text: ok ? 'One more friend unlocks with every star.' : 'You can open this story again and retry.' }),
      h('div', { class: 'row center' }, list, nextBtn)));
    stage.append(o);
    if (ok) { app.sfx.fanfare(); setTimeout(() => app.sfx.star(0), 300); }
    nextBtn.focus();
    list.addEventListener('click', () => { app.sfx.back(); app.go({ name: 'year' }); });
    nextBtn.addEventListener('click', () => { app.sfx.select(); app.go(next ? { name: 'milestone', id: next.id } : { name: 'year' }); });
  });
};
