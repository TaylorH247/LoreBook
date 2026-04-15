export function Pill({ children }) {
	if (!children) return null;
	return <span className="pill">{children}</span>;
}

export default function Card({ title, subtitle, meta = [], children }) {
	return (
		<article className="card">
			{title ? <h3 className="cardTitle">{title}</h3> : null}
			{subtitle ? <p className="cardSubtitle">{subtitle}</p> : null}
			{meta?.length ? (
				<div className="cardMeta">
					{meta.map((m) => (
						<Pill key={m}>{m}</Pill>
					))}
				</div>
			) : null}
			{children}
		</article>
	);
}
