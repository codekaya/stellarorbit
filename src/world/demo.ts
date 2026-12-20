import './title.css';

const TITLE = document.querySelector('.boot-title')!.textContent!;
const ui = document.querySelector<HTMLElement>('#ui')!;
ui.innerHTML = `
    <h1 class="boot-title"></h1>
    <p>A journey through Stellar in 2026</p>
    <div class="title-actions">
      <button class="play">Play</button>
      <button class="settings" aria-label="Settings">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">
          <circle cx="12" cy="12" r="3.3"/>
          <path d="M10 2h4l.6 2.5 2 .9 2.3-1.3 2.2 3.4-2 2 .4 2.2 2.5 1-1 4-2.6-.1-1.4 1.7.4 2.4-3.8 1.4-1.5-2-2-.2-2 1.7-3.3-2.2.9-2.6-1.1-1.9-2.6-.4v-4l2.5-.9.9-2-1.3-2.2 3.4-2.2 1.7 1.5Z"/>
        </svg>
      </button>
    </div>
  `;
ui.querySelector('h1')!.textContent = TITLE;
const world = document.querySelector<HTMLElement>('#world')!;
void import('./title').then(({ mountTitle }) => mountTitle(world));
