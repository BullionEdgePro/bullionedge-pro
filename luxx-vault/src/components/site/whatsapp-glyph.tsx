/**
 * A chat bubble with a handset, drawn for Orvane (not the WhatsApp logo file).
 * Decorative: the link that holds it carries the label.
 */
export function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <path
        d="M12 2.75a9.25 9.25 0 0 0-7.98 13.92L2.75 21.25l4.7-1.23A9.25 9.25 0 1 0 12 2.75Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M8.75 7.3c.32-.32.84-.27 1.08.11l1.02 1.66c.22.36.16.82-.14 1.12l-.62.6a6.2 6.2 0 0 0 3.12 3.12l.6-.62c.3-.3.76-.36 1.12-.14l1.66 1.02c.38.24.43.76.11 1.08l-.84.84c-.62.62-1.55.8-2.35.45a10.1 10.1 0 0 1-5.12-5.12c-.35-.8-.17-1.73.45-2.35l.91-.77Z"
        fill="currentColor"
      />
    </svg>
  );
}
