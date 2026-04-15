import { useMemo, useState } from 'react';
import Card from '../components/card';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { content } from '../data/content';
import { includesLoose } from '../utils/text';

export default function Neighborhoods() {
	const [query, setQuery] = useState('');
	const { neighborhoods } = content;

	const filtered = useMemo(() => {
		return neighborhoods.filter((n) => {
			const haystack = [n.name, n.district, n.vibe, ...(n.knownFor || [])].join(' ');
			return includesLoose(haystack, query);
		});
	}, [neighborhoods, query]);

	return (
		<div>
			<header className="pageHeader">
				<h1 className="pageTitle">Neighborhoods</h1>
				<p className="pageSubtitle">Small areas that make the city feel lived-in.</p>
			</header>

			<div className="row">
				<SearchInput value={query} onChange={setQuery} placeholder="Search neighborhoods…" />
				<div className="muted">{filtered.length} result(s)</div>
			</div>

			<div style={{ height: 14 }} />

			{filtered.length ? (
				<div className="grid">
					{filtered.map((n) => (
						<div className="col-6" key={n.id}>
							<Card
								title={n.name}
								subtitle={n.vibe}
								meta={[n.district, ...(n.knownFor || [])]}
							/>
						</div>
					))}
				</div>
			) : (
				<EmptyState subtitle="No neighborhoods match your search." />
			)}
		</div>
	);
}
