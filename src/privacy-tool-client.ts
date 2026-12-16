// Client interactivity for /tools/grammar-privacy-checker/: switches the sourced scorecard live,
// syncs ?tool=<id>&use=<scenario> in the URL for sharing, and fires cookieless PostHog events.
type Entry = {
  id: string;
  name: string;
  tier: 'local' | 'hybrid' | 'cloud';
  verdict: string;
  where: string;
  aiTraining: string;
  offline: string;
  account: string;
  tones: string;
  license: string;
  guideHref?: string;
  guideLabel?: string;
  sourceLabel: string;
  sourceHref: string;
  notes: Record<string, string>;
};

const root = document.querySelector<HTMLElement>('[data-privacy-tool]');
const raw = root?.querySelector<HTMLScriptElement>('[data-privacy-data]')?.textContent;
if (root && raw) {
  const tools: Entry[] = JSON.parse(raw);
  const byId = new Map(tools.map((x) => [x.id, x]));
  const toolBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-pick-tool]')];
  const useBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-pick-use]')];
  const copyBtn = root.querySelector<HTMLButtonElement>('[data-copy-audit]');

  const q = new URLSearchParams(location.search);
  let activeTool = byId.has(q.get('tool') ?? '') ? q.get('tool')! : tools[0].id;
  let activeUse = ['nda', 'regulated', 'research', 'personal'].includes(q.get('use') ?? '') ? q.get('use')! : 'nda';

  const tierText = (tier: Entry['tier']) => (tier === 'local' ? '100% local' : tier === 'hybrid' ? 'Hybrid cloud' : 'Cloud upload');
  const setText = (sel: string, val: string) => {
    const el = root.querySelector(sel);
    if (el) el.textContent = val;
  };

  const render = (syncUrl: boolean) => {
    const item = byId.get(activeTool) ?? tools[0];
    // One Tab stop per group, on the checked radio (the ARIA radio group pattern).
    for (const b of toolBtns) {
      const on = b.dataset.pickTool === item.id;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    for (const b of useBtns) {
      const on = b.dataset.pickUse === activeUse;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    }

    setText('[data-audit-name]', item.name);
    const tierEl = root.querySelector<HTMLElement>('[data-audit-tier]');
    if (tierEl) {
      tierEl.dataset.auditTier = item.tier;
      tierEl.textContent = tierText(item.tier);
    }
    setText('[data-audit-verdict]', item.verdict);
    setText('[data-audit-note]', item.notes[activeUse] ?? item.notes.nda);
    setText('[data-audit-where]', item.where);
    setText('[data-audit-training]', item.aiTraining);
    setText('[data-audit-offline]', item.offline);
    setText('[data-audit-account]', item.account);
    setText('[data-audit-tones]', item.tones);
    setText('[data-audit-license]', item.license);

    const src = root.querySelector<HTMLAnchorElement>('[data-audit-source]');
    if (src) {
      src.href = item.sourceHref;
      src.textContent = `Source: ${item.sourceLabel} ↗`;
    }
    const guide = root.querySelector<HTMLAnchorElement>('[data-audit-guide]');
    if (guide) {
      guide.href = item.guideHref ?? '/guides/';
      guide.textContent = `${item.guideLabel ?? 'Read comparison'} →`;
    }

    if (syncUrl) {
      const next = new URL(location.href);
      next.searchParams.set('tool', item.id);
      next.searchParams.set('use', activeUse);
      history.replaceState(null, '', next.pathname + next.search);
      (window as { posthog?: { capture?: (e: string, p?: Record<string, unknown>) => void } }).posthog?.capture?.('privacy_audit_used', {
        tool: item.id,
        use: activeUse,
      });
    }
  };

  for (const b of toolBtns) {
    b.addEventListener('click', () => {
      activeTool = b.dataset.pickTool!;
      render(true);
    });
  }
  for (const b of useBtns) {
    b.addEventListener('click', () => {
      activeUse = b.dataset.pickUse!;
      render(true);
    });
  }
  // Arrow keys move the choice within a group, as a radio group promises; Home and End jump to
  // its ends. Each move checks the radio it lands on, so the card follows the focus.
  const arrows = (btns: HTMLButtonElement[]) => {
    btns.forEach((b, i) => {
      b.addEventListener('keydown', (e) => {
        const n = btns.length;
        const to =
          e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i + 1) % n
          : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i - 1 + n) % n
          : e.key === 'Home' ? 0
          : e.key === 'End' ? n - 1
          : -1;
        if (to < 0) return;
        e.preventDefault();
        btns[to].click();
        btns[to].focus();
      });
    });
  };
  arrows(toolBtns);
  arrows(useBtns);

  copyBtn?.addEventListener('click', async () => {
    const shareUrl = `${location.origin}${location.pathname}?tool=${encodeURIComponent(activeTool)}&use=${encodeURIComponent(activeUse)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      copyBtn.textContent = 'Link copied ✓';
      setTimeout(() => (copyBtn.textContent = 'Copy link to this audit'), 1800);
    } catch {
      copyBtn.textContent = shareUrl;
    }
  });

  render(false);
}
