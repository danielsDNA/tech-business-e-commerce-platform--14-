/** Real shopping-cart glyph (two wheels, handle and basket) for the header. */
export function CartGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M2.5 3.5h2.2l1.2 2.2" />
      <path d="M5.9 5.7h15.1l-1.9 8.1a2 2 0 0 1-1.95 1.53H9.2a2 2 0 0 1-1.95-1.5L5.2 6.2" />
      <path d="M8.8 18.7h9.4" opacity="0" />
      <circle cx="9.4" cy="19.4" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="17.6" cy="19.4" r="1.6" fill="currentColor" stroke="none" />
      <path d="M9.4 15.3a2 2 0 0 1-2-1.6" opacity="0.35" />
    </svg>
  );
}
