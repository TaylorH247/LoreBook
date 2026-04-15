import { useMemo, useState } from 'react';
import Card from '../components/card';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { content } from '../data/content';
import { includesLoose } from '../utils/text';

export default function Timeline() {
	const [query, setQuery] = useState('');
	const { timeline } = content;

	const filtered = useMemo(() => {
		const sorted = [...timeline].sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
		return sorted.filter((e) => includesLoose(`${e.year} ${e.title} ${e.summary}`, query));
	}, [timeline, query]);

	return (
		<div>
			<header className="pageHeader">
				<h1 className="pageTitle">Timeline</h1>
				<p className="pageSubtitle">Anchor your lore with dates and major turning points.</p>
			</header>

			<div className="row">
				<SearchInput value={query} onChange={setQuery} placeholder="Search timeline…" />
				<div className="muted">{filtered.length} event(s)</div>
			</div>

			<div style={{ height: 14 }} />

			{filtered.length ? (
				<div className="grid">
					{filtered.map((e) => (
						<div key={e.id} className="col-12">
							<Card title={e.title} subtitle={e.summary} meta={[`Year ${e.year}`]} />
						</div>
					))}
				</div>
			) : (
				<EmptyState subtitle="No timeline events match your search." />
			)}
		</div>
	);
}
