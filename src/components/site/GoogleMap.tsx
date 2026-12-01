/* Map placeholder for the demo template. A real dealer swaps this box for
   their own Google Maps embed (iframe src from Google Maps → Share → Embed). */
export default function GoogleMap({ className = "" }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Map placeholder"
      className={`well-stripe flex flex-col items-center justify-center gap-2 overflow-hidden rounded-[18px] border border-dashed border-line bg-paper px-6 text-center shadow-card ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-8 w-8 text-ink-faint">
        <path d="M12 21s-7-5.4-7-11a7 7 0 0 1 14 0c0 5.6-7 11-7 11z" />
        <circle cx="12" cy="10" r="2.6" />
      </svg>
      <div className="font-display text-[15px] font-bold text-ink-soft">Map placeholder</div>
      <div className="max-w-[280px] text-[12.5px] leading-snug text-ink-muted">Add your Google Maps embed here.</div>
    </div>
  );
}
