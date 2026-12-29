import { clear, el, icon } from './dom.js';
import { createCommandPalette } from './palette.js';
import { TOOL_GROUPS, TOOLS, getToolById } from './registry.js';

const root = document.getElementById('app');
const THEME_KEY = 'ls-template-theme';

const state = {
  activeToolId: null,
  selectedFileName: null,
};

let mainEl = null;
let themeBtnIconSlot = null;

function updateThemeIcon() {
  if (!themeBtnIconSlot) return;
  clear(themeBtnIconSlot);
  const isDark = document.documentElement.classList.contains('dark');
  themeBtnIconSlot.appendChild(icon(isDark ? 'Sun' : 'Moon', 'h-5 w-5'));
  const meta = document.getElementById('metaThemeColor');
  if (meta) meta.setAttribute('content', isDark ? '#3730a3' : '#4f46e5');
}

function toggleTheme() {
  const nextDark = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', nextDark);
  try {
    localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light');
  } catch {
    // Ignore storage errors.
  }
  updateThemeIcon();
}

function goHome() {
  state.activeToolId = null;
  state.selectedFileName = null;
  window.history.pushState(null, '', window.location.pathname);
  renderMain();
}

function selectTool(toolId) {
  if (!getToolById(toolId)) return;
  state.activeToolId = toolId;
  state.selectedFileName = null;
  window.location.hash = toolId;
  renderMain();
}

function renderHomeView() {
  const container = el('div', {
    className: 'mx-auto w-full max-w-7xl px-5 py-7 sm:px-8 sm:py-9 animate-fadeIn',
  });

  const grid = el(
    'div',
    { className: 'grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-8' },
    TOOL_GROUPS.map((group) => {
      const groupTools = TOOLS.filter((t) => t.group === group.id);
      if (groupTools.length === 0) return null;

      return el(
        'section',
        { className: 'flex flex-col' },
        el(
          'div',
          {
            className: 'mls-pillar-banner mb-3.5 flex items-center justify-between rounded-xl px-4 py-3 text-white shadow-sm',
          },
          el(
            'div',
            { className: 'flex items-center gap-2.5' },
            icon(group.icon, 'h-[18px] w-[18px] text-white/90'),
            el(
              'h2',
              { className: 'font-display text-[20px] font-medium leading-none tracking-[-0.01em] text-white' },
              group.label
            )
          ),
          el(
            'span',
            { className: 'rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-white/90' },
            String(groupTools.length)
          )
        ),
        el(
          'div',
          { className: 'space-y-3' },
          groupTools.map((tool) =>
            el(
              'button',
              {
                type: 'button',
                className:
                  'group flex w-full items-start gap-4 rounded-2xl border border-neutral-200/75 bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-150 hover:border-accent/35 hover:shadow-sm dark:border-carbon-800 dark:bg-carbon-900 dark:hover:border-accent/40 dark:hover:bg-carbon-850/60 sm:p-5',
                onClick: () => selectTool(tool.id),
              },
              el(
                'div',
                {
                  className:
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/[0.08] text-accent ring-1 ring-inset ring-accent/15 transition-colors duration-150 group-hover:bg-accent/[0.15] group-hover:ring-accent/25 dark:bg-accent/15 dark:text-accent dark:ring-accent/20 dark:group-hover:bg-accent/25 dark:group-hover:ring-accent/35',
                },
                icon(tool.icon, 'h-6 w-6')
              ),
              el(
                'div',
                { className: 'min-w-0 flex-1' },
                el(
                  'div',
                  {
                    className:
                      'font-display text-[17px] font-medium leading-snug tracking-[-0.01em] text-neutral-900 dark:text-neutral-100 sm:text-[18px]',
                  },
                  tool.title
                ),
                el(
                  'p',
                  { className: 'mt-1 min-h-[46px] text-sm leading-relaxed text-neutral-500 dark:text-neutral-400' },
                  tool.description
                )
              )
            )
          )
        )
      );
    })
  );

  container.appendChild(grid);
  return container;
}

function renderToolView(tool) {
  const container = el('div', {
    className: 'mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10 animate-fadeIn',
  });

  const siblings = TOOLS.filter((t) => t.group === tool.group);
  const topBar = el(
    'div',
    { className: 'mb-5 flex flex-wrap items-center justify-between gap-3' },
    el(
      'button',
      {
        type: 'button',
        className:
          'inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-accent dark:text-neutral-400 dark:hover:bg-carbon-850',
        onClick: goHome,
      },
      icon('ArrowLeft', 'h-4 w-4'),
      'All tools'
    ),
    el(
      'div',
      { className: 'flex items-center gap-1 overflow-x-auto no-scrollbar' },
      siblings.map((sib) => {
        const active = sib.id === tool.id;
        return el(
          'button',
          {
            type: 'button',
            className: `whitespace-nowrap rounded-lg px-2.5 py-1 text-xs transition-colors ${
              active
                ? 'bg-accent/10 font-semibold text-accent dark:bg-accent/15'
                : 'font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-carbon-850 dark:hover:text-neutral-100'
            }`,
            onClick: () => {
              if (!active) selectTool(sib.id);
            },
          },
          sib.shortTitle
        );
      })
    )
  );

  const header = el(
    'div',
    { className: 'mb-6 flex items-start gap-4' },
    el(
      'div',
      { className: 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent dark:bg-accent/15' },
      icon(tool.icon, 'h-6 w-6')
    ),
    el(
      'div',
      { className: 'min-w-0' },
      el(
        'h1',
        { className: 'font-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-neutral-900 dark:text-neutral-100' },
        tool.title
      ),
      el('p', { className: 'mt-1 text-sm text-neutral-500 dark:text-neutral-400' }, tool.description)
    )
  );

  const fileInput = el('input', {
    type: 'file',
    accept: tool.accept,
    className: 'hidden',
    onChange: (e) => {
      const file = e.target.files?.[0];
      state.selectedFileName = file ? file.name : null;
      renderMain();
    },
  });

  const card = el(
    'div',
    { className: 'mls-card p-5 sm:p-7' },
    state.selectedFileName
      ? el(
          'div',
          { className: 'space-y-4' },
          el(
            'div',
            { className: 'mls-panel-subtle flex items-center justify-between gap-3 px-4 py-3 text-sm' },
            el('span', { className: 'truncate font-medium text-neutral-900 dark:text-neutral-100' }, state.selectedFileName),
            el(
              'button',
              {
                type: 'button',
                className: 'mls-btn-ghost px-2.5 py-1 text-xs',
                onClick: () => {
                  state.selectedFileName = null;
                  renderMain();
                },
              },
              'Change file'
            )
          ),
          el('p', { className: 'text-sm text-neutral-500 dark:text-neutral-400' }, 'Wire your tool controls and API call here.')
        )
      : el(
          'button',
          {
            type: 'button',
            className: 'mls-dropzone group',
            onClick: () => fileInput.click(),
          },
          fileInput,
          el(
            'div',
            {
              className:
                'mb-3 rounded-xl border border-accent/25 bg-accent/10 p-3.5 text-accent shadow-sm transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg dark:border-accent/30 dark:bg-accent/15',
            },
            icon('Upload', 'h-6 w-6')
          ),
          el('div', { className: 'text-sm font-semibold text-neutral-900 dark:text-neutral-100' }, 'Click or drop a file here'),
          el('div', { className: 'mt-1 text-xs text-neutral-500 dark:text-neutral-400' }, 'Replace this placeholder with your accepted formats.')
        )
  );

  container.append(topBar, header, card);
  return container;
}

function renderMain() {
  if (!mainEl) return;
  clear(mainEl);
  const tool = getToolById(state.activeToolId);
  mainEl.appendChild(tool ? renderToolView(tool) : renderHomeView());
}

function buildShell() {
  clear(root);
  themeBtnIconSlot = el('span', { className: 'flex items-center justify-center' });

  const commandPalette = createCommandPalette({
    getCommands: () => [
      {
        title: 'All tools (Home)',
        description: 'Return to the main tool grid.',
        icon: 'LayoutGrid',
        keywords: 'home grid all tools',
        run: goHome,
      },
      ...TOOLS.map((t) => ({
        title: t.title,
        description: t.description,
        icon: t.icon,
        keywords: t.keywords,
        run: () => selectTool(t.id),
      })),
      {
        title: 'Toggle dark mode',
        description: 'Switch between light and dark themes.',
        icon: 'Sun',
        keywords: 'theme dark light mode',
        run: toggleTheme,
      },
    ],
  });

  const header = el(
    'header',
    { className: 'mls-header sticky top-0 z-40 shadow-sm' },
    el(
      'div',
      { className: 'mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8' },
      el(
        'button',
        {
          type: 'button',
          className: 'group flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap',
          onClick: goHome,
        },
        el('img', {
          src: '/icons/icon.svg',
          alt: '',
          className: 'h-8 w-8 shrink-0 rounded-[9px] shadow-sm ring-1 ring-white/30 transition-transform duration-150 group-hover:scale-[1.03]',
          'aria-hidden': 'true',
        }),
        el(
          'span',
          { className: 'font-display flex items-baseline gap-1.5 text-[20px] leading-none tracking-[-0.02em]' },
          el('span', { className: 'font-semibold text-white' }, 'Tool'),
          el('span', { className: 'font-normal text-white/80 transition-colors group-hover:text-white' }, 'Local Suite')
        )
      ),
      el(
        'div',
        { className: 'flex shrink-0 items-center gap-2' },
        el(
          'button',
          {
            type: 'button',
            className:
              'inline-flex h-9 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white/90 transition-colors hover:border-white/35 hover:bg-white/20 hover:text-white',
            'aria-label': 'Open command palette',
            title: 'Quick search (Ctrl+K)',
            onClick: () => commandPalette.open(),
          },
          icon('Search', 'h-4 w-4'),
          el('span', { className: 'hidden text-xs font-medium sm:inline' }, 'Search'),
          el(
            'kbd',
            {
              className:
                'hidden items-center rounded border border-white/20 bg-black/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/85 sm:inline-flex',
            },
            'Ctrl K'
          )
        ),
        el(
          'button',
          {
            type: 'button',
            className:
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white',
            'aria-label': 'Toggle dark mode',
            title: 'Toggle dark mode',
            onClick: toggleTheme,
          },
          themeBtnIconSlot
        )
      )
    )
  );

  mainEl = el('main', { className: 'flex-1' });
  root.appendChild(el('div', { className: 'flex min-h-screen flex-col' }, header, mainEl));
  updateThemeIcon();
}

function init() {
  const initialHash = window.location.hash.replace('#', '');
  if (initialHash && getToolById(initialHash)) {
    state.activeToolId = initialHash;
  }
  window.addEventListener('hashchange', () => {
    const id = window.location.hash.replace('#', '');
    state.activeToolId = id && getToolById(id) ? id : null;
    state.selectedFileName = null;
    renderMain();
  });

  buildShell();
  renderMain();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

init();
