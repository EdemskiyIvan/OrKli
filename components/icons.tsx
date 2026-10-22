// SVG-иконки направлений (из макета v2). Ключ хранится в услуге (поле icon).
export const ICONS: Record<string, string> = {
  gastro: '<path fill="currentColor" fill-opacity=".16" d="M11 9.500C11 14 5.500 15.500 5.500 21c0 3.500 3 6 7 6 8.500 0 14-4.500 14-11 0-3.500-2.500-5.500-5.500-4.500-2.800.9-5-.5-5-3.500z"/><path d="M11 3.500v6"/><path d="M26.500 16c1.500-2 1.500-5-.5-7"/>',
  urology: '<path fill="currentColor" fill-opacity=".16" d="M19.500 5C15 4.500 11.500 7.500 11.500 12c0 2.200-1.500 3.200-1.500 5.800 0 4.600 3.500 8.700 8.500 8.700 4 0 7-3 7-8C25.500 11 24 5.700 19.500 5z"/><path d="M17.500 13.500c-1.800.6-2.800 2-2.800 3.800"/>',
  surgery: '<path fill="currentColor" fill-opacity=".16" d="M4.500 27.500 8 19l8.500-8.500 5 5L13 24z"/><path d="M16.500 10.500 23.500 3.500a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3l-7 7"/><path d="M8 19l5 5"/>',
  cardio: '<path fill="currentColor" fill-opacity=".16" d="M16 27S4.500 20.500 4.500 12.300A6.300 6.300 0 0 1 16 8.600a6.300 6.300 0 0 1 11.500 3.700C27.500 20.500 16 27 16 27z"/><path d="M8 15.500h4l2-3.500 3 7 2-3.500h4"/>',
  therapy: '<path d="M9 4.500v7a6 6 0 0 0 12 0v-7M7 4.500h4M19 4.500h4"/><path d="M15 17.500V21a5 5 0 0 0 10 0v-2.500"/><circle fill="currentColor" fill-opacity=".16" cx="25" cy="15.500" r="3"/>',
  gyn: '<circle fill="currentColor" fill-opacity=".16" cx="16" cy="12" r="7"/><path d="M16 19v9M11.500 23.500h9"/>',
  derm: '<path d="M4.500 10c3.500-3.500 7 3 11.500 0s8 3 11.500 0M4.500 16.500c3.500-3.500 7 3 11.500 0s8 3 11.500 0"/><path fill="currentColor" fill-opacity=".16" d="M4.500 23c3.500-3.500 7 3 11.500 0s8 3 11.500 0V27.500H4.500z"/>',
  endo: '<g fill="currentColor" fill-opacity=".16"><path d="M15 8.500C15 6.500 13 5 10.500 5 7 5 5 8.500 5.500 13c.5 4.600 3.500 8.500 6.500 8.500 2 0 3-1.700 3-3.700z"/><path d="M17 8.500C17 6.500 19 5 21.500 5 25 5 27 8.500 26.500 13c-.5 4.600-3.500 8.500-6.500 8.500-2 0-3-1.700-3-3.700z"/></g><path d="M16 9v9.500M16 22.500V28"/>',
  onco: '<path fill="currentColor" fill-opacity=".16" d="M16 4.500c-3.300 0-5.500 2.400-5.500 5.500 0 4.500 4.500 8 5.500 9 1-1 5.500-4.500 5.500-9 0-3.100-2.200-5.500-5.500-5.500z"/><path d="M13 17.500 8.500 27.500l4-1 2.500 3 2-5M19 17.500l4.500 10-4-1"/>',
  lab: '<path fill="currentColor" fill-opacity=".16" d="M13 12 7 24a2.500 2.500 0 0 0 2.300 3.500h13.400A2.500 2.500 0 0 0 25 24l-6-12z"/><path d="M12 4.500h8M13 4.500V12M19 4.500V12M9.500 20h13"/>',
  uzi: '<path fill="currentColor" fill-opacity=".16" d="M16 5 4.500 23.500a13.500 13.500 0 0 0 23 0z"/><path d="M16 5v18M16 5 9.500 23M16 5l6.500 18"/>',
  func: '<rect fill="currentColor" fill-opacity=".16" x="4" y="6" width="24" height="17" rx="3"/><path d="M8.500 15h4l2-4.500 3 8.500 2-4h4M12 27.500h8M16 23v4.500"/>',
  check: '<rect fill="currentColor" fill-opacity=".16" x="6" y="5" width="20" height="23" rx="3"/><path d="M12 5V3.500h8V5M11 15l3.500 3.500L21 12M11 23h10"/>',
  proc: '<path fill="currentColor" fill-opacity=".16" d="M19 5.500 26.500 13l-11 11-7.500-7.500z"/><path d="m22 3 7 7M24.500 5.500 21 9M8 17l7 7M4 28l5.500-5.500M13 13.500l2 2M16 10.500l2 2"/>',
  lor: '<path fill="currentColor" fill-opacity=".16" d="M11 27c-2-1-2.500-3.500-1.500-5.500 1.500-3 4.500-3 4.500-7.500a6 6 0 1 0-12 0"/><path d="M8 14a4 4 0 0 1 8 0c0 3.500-3 4-3 7M20 9.500c1.500 1.500 2.500 3.500 2.500 6s-1 4.500-2.500 6M24.500 6c2.500 2.500 4 5.800 4 9.500s-1.500 7-4 9.500"/>',
};

export function DirectionIcon({ name }: { name?: string }) {
  return <svg className="direction-icon" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name || ''] || ICONS.therapy }} />;
}
