// ── Send to my computer (parts.tsx, SendToComputer) ───────────────────────────────────────
// On a phone or tablet the button hands the download page to the share sheet, so it can go to a
// computer by AirDrop, Messages or Mail. Called straight from the tap, as the share sheet needs. If
// the person closes the sheet, nothing more happens; if there's no share sheet, or it can't
// open, the link's own email to yourself does.
for (const send of document.querySelectorAll<HTMLAnchorElement>('[data-send-to-mac]')) {
  send.addEventListener('click', (e) => {
    if (!navigator.share) return;
    e.preventDefault();
    navigator
      .share({ title: 'Iris', text: 'Iris fixes your grammar and changes your tone, on your Mac or Windows PC.', url: `${location.origin}/download/` })
      .catch((err: DOMException) => {
        if (err.name !== 'AbortError') location.href = send.href;
      });
  });
}
