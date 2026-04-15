import { useMemo, useState } from 'react';
import Card from '../components/card';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { content } from '../data/content';
import { includesLoose } from '../utils/text';

export default function Characters() {
	const [query, setQuery] = useState('');
	const { characters } = content;

	const filtered = useMemo(() => {
		return characters.filter((c) => {
			const haystack = [
				c.name,
				c.role,
				(c.affiliation || []).join(' '),
				(c.tags || []).join(' '),
				c.bio,
				c.quote
			].join(' ');
			return includesLoose(haystack, query);
		});
	}, [characters, query]);

	return (
		<div>
			<header className="pageHeader">
				<h1 className="pageTitle">Characters</h1>
				<p className="pageSubtitle">
					Your cast list. Keep bios short for expo mode—expand later with relationships, secrets, and scene history.
				</p>
			</header>

			<div className="row">
				<SearchInput value={query} onChange={setQuery} placeholder="Search characters…" />
				<div className="muted">{filtered.length} result(s)</div>
			</div>

			<div style={{ height: 14 }} />

			{filtered.length ? (
				<div className="grid">
					{filtered.map((c) => (
						<div className="col-6" key={c.id}>
							<Card title={c.name} subtitle={c.bio} meta={[c.role, ...(c.affiliation || []), ...(c.tags || [])]}>
								{c.quote ? (
									<div style={{ marginTop: 12 }} className="card">
										<div className="cardSubtitle" style={{ margin: 0 }}>
											“{c.quote}”
										</div>
									</div>
								) : null}
							</Card>
						</div>
					))}
				</div>
			) : (
				<EmptyState subtitle="No characters match your search." />
			)}
		</div>
	);
}
