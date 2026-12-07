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
    for (const b of toolBtns) b.setAttribute('aria-checked', String(b.dataset.pickTool === item.id));
    for (const b of useBtns) b.setAttribute('aria-checked', String(b.dataset.pickUse === activeUse));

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
