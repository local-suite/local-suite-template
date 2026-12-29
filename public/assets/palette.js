import { clear, el, icon } from './dom.js';

export function createCommandPalette({ getCommands }) {
  let isOpen = false;
  let filtered = [];
  let activeIndex = 0;

  const inputEl = el('input', {
    type: 'text',
    placeholder: 'Jump to a tool or command...',
    autocomplete: 'off',
    className:
      'w-full bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500',
  });

  const listEl = el('div', { className: 'max-h-72 space-y-1 overflow-y-auto p-2' });

  const overlayEl = el(
    'div',
    {
      className: 'fixed inset-0 z-50 hidden items-start justify-center px-4 pt-[12vh]',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Command palette',
    },
    el('div', {
      className: 'absolute inset-0 bg-black/55 backdrop-blur-sm',
      onClick: () => close(),
    }),
    el(
      'div',
      {
        className:
          'relative w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-2xl animate-fadeIn dark:border-carbon-800 dark:bg-carbon-900',
      },
      el(
        'div',
        { className: 'flex items-center gap-3 border-b border-neutral-100 px-4 py-3 dark:border-carbon-800' },
        icon('Search', 'h-5 w-5 shrink-0 text-neutral-400'),
        inputEl,
        el(
          'kbd',
          {
            className:
              'hidden shrink-0 rounded border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-500 dark:border-carbon-700 dark:bg-carbon-800 dark:text-neutral-400 sm:inline-flex',
          },
          'Esc'
        )
      ),
      listEl
    )
  );

  function renderList() {
    clear(listEl);
    if (filtered.length === 0) {
      listEl.appendChild(
        el('div', { className: 'px-4 py-8 text-center text-sm text-neutral-500' }, 'No matching commands.')
      );
      return;
    }

    filtered.forEach((cmd, idx) => {
      const active = idx === activeIndex;
      const btn = el(
        'button',
        {
          type: 'button',
          className: `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
            active
              ? 'bg-accent/10 text-accent dark:bg-accent/15'
              : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-carbon-800'
          }`,
          onMouseenter: () => {
            if (activeIndex !== idx) {
              activeIndex = idx;
              renderList();
            }
          },
          onClick: () => {
            close();
            cmd.run();
          },
        },
        el(
          'div',
          {
            className: active
              ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent dark:bg-accent/20'
              : 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/[0.08] text-accent dark:bg-accent/15',
          },
          icon(cmd.icon || 'Wrench', 'h-4 w-4')
        ),
        el(
          'div',
          { className: 'min-w-0 flex-1' },
          el('div', { className: 'truncate text-sm font-semibold' }, cmd.title),
          el('div', { className: 'truncate text-xs text-neutral-500 dark:text-neutral-400' }, cmd.description)
        ),
        active ? icon('CornerDownLeft', 'h-4 w-4 shrink-0 opacity-60') : null
      );
      listEl.appendChild(btn);
    });
  }

  function filter() {
    const q = inputEl.value.trim().toLowerCase();
    const all = getCommands();
    filtered = q
      ? all.filter((c) => `${c.title} ${c.description} ${c.keywords || ''}`.toLowerCase().includes(q))
      : all;
    activeIndex = 0;
    renderList();
  }

  function open() {
    isOpen = true;
    overlayEl.classList.remove('hidden');
    overlayEl.classList.add('flex');
    inputEl.value = '';
    filter();
    inputEl.focus();
  }

  function close() {
    isOpen = false;
    overlayEl.classList.add('hidden');
    overlayEl.classList.remove('flex');
  }

  inputEl.addEventListener('input', filter);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && filtered.length > 0) {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % filtered.length;
      renderList();
    } else if (e.key === 'ArrowUp' && filtered.length > 0) {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
      renderList();
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      const target = filtered[activeIndex];
      close();
      target.run();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) close();
      else open();
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      close();
    }
  });

  document.body.appendChild(overlayEl);
  return { open, close };
}
