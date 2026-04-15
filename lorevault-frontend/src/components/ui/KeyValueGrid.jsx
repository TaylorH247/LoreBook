export default function KeyValueGrid({ items }) {
  return (
    <div className="grid">
      {items.map((item) => (
        <div key={item.label} className="col-6">
          <div className="card">
            <div className="pill" style={{ marginBottom: 10 }}>{item.label}</div>
            <div className="cardTitle" style={{ marginBottom: 0 }}>{item.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
