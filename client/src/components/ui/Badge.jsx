/** @param {'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'} tone */
export function Badge({ tone = 'neutral', children }) {
  return <span className={`badge tone--${tone}`}>{children}</span>;
}
