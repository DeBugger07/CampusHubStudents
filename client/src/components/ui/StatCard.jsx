export function StatCard({ icon: Icon, label, value, tone = 'primary' }) {
  return (
    <div className="card stat-card">
      <div className={`stat-card__icon tone--${tone}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="stat-card__value">{value}</p>
        <p className="stat-card__label">{label}</p>
      </div>
    </div>
  );
}
