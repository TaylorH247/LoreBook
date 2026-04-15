import { useMemo, useState } from 'react';
import Card, { Pill } from '../components/card';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { content } from '../data/content';
import { includesLoose } from '../utils/text';

export default function Storylines() {
	const [query, setQuery] = useState('');
	const [status, setStatus] = useState('All');
	const { storylines, characters } = content;

	const characterNameById = useMemo(() => {
		const map = new Map();
		characters.forEach((c) => map.set(c.id, c.name));
		return map;
	}, [characters]);

	const statuses = useMemo(() => {
		const set = new Set(storylines.map((s) => s.status).filter(Boolean));
		return ['All', ...Array.from(set)];
	}, [storylines]);

	const filtered = useMemo(() => {
		return storylines.filter((s) => {
			if (status !== 'All' && s.status !== status) return false;
			const haystack = [
				s.title,
				s.logline,
				s.status,
				(s.themes || []).join(' '),
				(s.beats || []).join(' ')
			].join(' ');
			return includesLoose(haystack, query);
		});
	}, [storylines, query, status]);

	return (
		<div>
			<header className="pageHeader">
				<h1 className="pageTitle">Storylines</h1>
				<p className="pageSubtitle">Plot threads, themes, beats, and which characters they pull in.</p>
			</header>

			<div className="row">
				<SearchInput value={query} onChange={setQuery} placeholder="Search storylines…" />
				<select
					className="input"
					style={{ width: 220 }}
					value={status}
					onChange={(e) => setStatus(e.target.value)}
					aria-label="Filter by status"
				>
					{statuses.map((s) => (
						<option key={s} value={s}>
							{s}
						</option>
					))}
				</select>
				<div className="muted">{filtered.length} result(s)</div>
			</div>

			<div style={{ height: 14 }} />

			{filtered.length ? (
				<div className="grid">
					{filtered.map((s) => (
						<div className="col-12" key={s.id}>
							<Card title={s.title} subtitle={s.logline} meta={[s.status, ...(s.themes || [])]}>
								<div style={{ height: 10 }} />
								<div className="row">
									{(s.keyCharacters || []).map((id) => (
										<Pill key={id}>{characterNameById.get(id) ?? id}</Pill>
									))}
								</div>
								{s.beats?.length ? (
									<div style={{ marginTop: 12 }} className="panel">
										<div className="panelInner">
											<div className="pageTitle" style={{ fontSize: 16, marginBottom: 10 }}>
												Beats
											</div>
											<div className="grid">
												{s.beats.map((b) => (
													<div className="col-6" key={b}>
														<div className="card">
															<div className="cardSubtitle" style={{ margin: 0 }}>{b}</div>
														</div>
													</div>
												))}
											</div>
										</div>
									</div>
								) : null}
							</Card>
						</div>
					))}
				</div>
			) : (
				<EmptyState subtitle="No storylines match your filters." />
			)}
		</div>
	);
}
