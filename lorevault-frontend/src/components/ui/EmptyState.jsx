export default function EmptyState({ title = 'No results', subtitle = 'Try a different search.' }) {
  return (
    <div className="panel">
      <div className="panelInner">
        <div className="pageTitle" style={{ fontSize: 18 }}>
          {title}
        </div>
        <p className="pageSubtitle">{subtitle}</p>
      </div>
    </div>
  );
}
