window.__ModuleLoader__.load({
  id: 'dsh-rightbar-notes',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /** Copy namespace for this plugin's panel text. */
    const NS = 'rightbarNotes';
    /** Tab type id: the slot cell key for the body, unique across registrations. */
    const TAB_ID = 'dsh-rightbar-notes';
    /** Page kind: what the guide card asks the sidebar to open. */
    const TAB_KIND = 'rightbar-notes';
    /** localStorage key prefix; one entry per session. */
    const STORE_PREFIX = 'dsh.rightbar-notes.v1.';

    const zh = {
      'tab.title': '会话便签',
      'guide.title': '会话便签',
      'guide.description': '为当前会话记下临时笔记，只存在这个浏览器里',
      'panel.title': '会话便签',
      'panel.placeholder': '随手记点什么，输入即自动保存…',
      'panel.count': '{count} 字',
      'panel.import': '导入',
      'panel.export': '导出',
      'panel.clear': '清空',
      'panel.clearConfirm': '确认清空',
      'panel.exported': '已导出',
      'panel.imported': '已导入',
      'panel.importEmpty': '剪贴板里没有文字',
      'panel.importDenied': '读不到剪贴板，可按 Ctrl+V 粘贴',
      'panel.empty': '还没有内容',
      'panel.local': '仅保存在此浏览器',
    };

    const en = {
      'tab.title': 'Session notes',
      'guide.title': 'Session notes',
      'guide.description': 'Keep a scratchpad for this session, stored in this browser',
      'panel.title': 'Session notes',
      'panel.placeholder': 'Jot something down — every keystroke is saved…',
      'panel.count': '{count} chars',
      'panel.import': 'Import',
      'panel.export': 'Export',
      'panel.clear': 'Clear',
      'panel.clearConfirm': 'Clear for good',
      'panel.exported': 'Exported',
      'panel.imported': 'Imported',
      'panel.importEmpty': 'The clipboard is empty',
      'panel.importDenied': 'No clipboard access — paste with Ctrl+V',
      'panel.empty': 'Nothing here yet',
      'panel.local': 'Stored in this browser only',
    };

    const CSS = `
.rbn-root{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0;box-sizing:border-box;padding:14px;color:var(--dsw-alias-label-primary);font-size:13px}
.rbn-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.rbn-title{font-size:13px;font-weight:600}
.rbn-count{font-size:12px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.rbn-input{flex:1 1 auto;min-height:200px;width:100%;box-sizing:border-box;resize:none;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;line-height:1.6;outline:none;transition:border-color .15s ease}
.rbn-input::placeholder{color:var(--dsw-alias-label-secondary)}
.rbn-input:focus{border-color:var(--dsw-alias-brand-primary)}
.rbn-foot{display:flex;align-items:center;justify-content:space-between;gap:8px}
.rbn-hint{font-size:11px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rbn-actions{display:flex;gap:6px;flex-shrink:0}
.rbn-btn{appearance:none;padding:4px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;transition:background .12s ease,color .12s ease}
.rbn-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.rbn-btn:disabled{opacity:.45;cursor:default}
.rbn-danger{color:var(--dsw-alias-state-error-primary)}
`;

    /** Guide card glyph: a sheet with a folded corner and two lines of text. */
    function NotesGlyph() {
      return h('svg', {
        width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'M6.5 3.75h7.25L18.5 8.5v11.75H6.5a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1Z',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round',
      }),
      h('path', { d: 'M13.5 3.9V8.6h4.7', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }),
      h('path', { d: 'M8.5 13h7M8.5 16.5h4.5', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }));
    }

    function readNote(key) {
      try {
        return window.localStorage.getItem(key) ?? '';
      } catch {
        return '';
      }
    }

    function writeNote(key, value) {
      try {
        if (value === '') window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, value);
      } catch {
        /* A full or blocked storage must not break typing. */
      }
    }

    function fileName() {
      const date = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      return `notes-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}.txt`;
    }

    /** Save the text as a download; the detached anchor needs no DOM insertion. */
    function download(text, name) {
      try {
        const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = name;
        anchor.rel = 'noopener';
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        return true;
      } catch {
        return false;
      }
    }

    /**
     * One Session's notes page. The slot injects `t` from the registration's
     * `locale` option and `sessionId` from the framework's standard props.
     */
    function NotesBody({ t, sessionId }) {
      const key = STORE_PREFIX + String(sessionId);
      const [text, setText] = React.useState(() => readNote(key));
      const [notice, setNotice] = React.useState('');
      const [confirming, setConfirming] = React.useState(false);

      /* The tab body is reused when the sidebar switches Sessions. */
      React.useEffect(() => {
        setText(readNote(key));
        setConfirming(false);
      }, [key]);

      React.useEffect(() => {
        if (notice === '') return undefined;
        const timer = window.setTimeout(() => setNotice(''), 1800);
        return () => window.clearTimeout(timer);
      }, [notice]);

      React.useEffect(() => {
        if (!confirming) return undefined;
        const timer = window.setTimeout(() => setConfirming(false), 3000);
        return () => window.clearTimeout(timer);
      }, [confirming]);

      const change = (event) => {
        const next = event.target.value;
        setText(next);
        writeNote(key, next);
      };

      const save = (next) => {
        setText(next);
        writeNote(key, next);
      };

      const exportNote = () => {
        if (text === '') return;
        const ok = download(text, fileName());
        navigator.clipboard?.writeText(text).catch(() => {});
        setNotice(ok ? t('panel.exported') : t('panel.empty'));
      };

      const importNote = async () => {
        let incoming = '';
        try {
          incoming = await navigator.clipboard.readText();
        } catch {
          setNotice(t('panel.importDenied'));
          return;
        }
        const trimmed = String(incoming ?? '').trim();
        if (trimmed === '') {
          setNotice(t('panel.importEmpty'));
          return;
        }
        save(text.trim() === '' ? trimmed : `${text.trimEnd()}\n\n${trimmed}`);
        setNotice(t('panel.imported'));
      };

      const clear = () => {
        if (!confirming) {
          setConfirming(true);
          return;
        }
        save('');
        setConfirming(false);
      };

      const empty = text.length === 0;

      return h('div', { className: 'rbn-root' },
        h('style', { key: 'css' }, CSS),
        h('div', { className: 'rbn-head', key: 'head' },
          h('span', { className: 'rbn-title' }, t('panel.title')),
          h('span', { className: 'rbn-count' }, t('panel.count', { count: text.length }))),
        h('textarea', {
          key: 'input',
          className: 'rbn-input',
          value: text,
          placeholder: t('panel.placeholder'),
          'aria-label': t('panel.title'),
          spellCheck: false,
          onChange: change,
        }),
        h('div', { className: 'rbn-foot', key: 'foot' },
          h('span', { className: 'rbn-hint' }, notice !== '' ? notice : t('panel.local')),
          h('div', { className: 'rbn-actions' },
            h('button', { type: 'button', className: 'rbn-btn', onClick: importNote }, t('panel.import')),
            h('button', {
              type: 'button',
              className: 'rbn-btn',
              disabled: empty,
              onClick: exportNote,
            }, t('panel.export')),
            h('button', {
              type: 'button',
              className: 'rbn-btn rbn-danger',
              disabled: empty,
              onClick: clear,
            }, confirming ? t('panel.clearConfirm') : t('panel.clear')))));
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'rightbar-notes: dictionaries');
      const t = ctx.locale.bind(NS);

      /* Stage 1: the tab type and its guide card, i.e. the right sidebar entry. */
      ctx.effect(() => ctx.sidebarRightTabs.register({
        id: TAB_ID,
        kind: TAB_KIND,
        title: () => t('tab.title'),
        guide: [{
          id: 'notes',
          order: 60,
          title: () => t('guide.title'),
          description: () => t('guide.description'),
          icon: NotesGlyph,
        }],
      }), 'rightbar-notes: tab type');

      /* Stage 2: the body every tab of this kind renders. */
      ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab',
        key: TAB_ID,
        locale: NS,
      }, NotesBody)), 'rightbar-notes: tab body');
    }

    return { inject: ['slots', 'locale', 'sidebarRightTabs'], apply };
  },
});
