import Card from '../components/card';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { content } from '../data/content';
import { includesLoose } from '../utils/text';
import { useMemo, useState } from 'react';

function Section({ title, items, getTitle, getSubtitle, query }) {
  const filtered = useMemo(() => {
    return items.filter((i) => includesLoose(getTitle(i) + ' ' + (getSubtitle(i) ?? ''), query));
  }, [items, query, getTitle, getSubtitle]);

  return (
    <div className="col-6">
      <Card title={title} subtitle={`Showing ${filtered.length} item(s).`}>
        <div className="grid" style={{ marginTop: 12 }}>
          {filtered.length ? (
            filtered.map((i) => (
              <div className="col-12" key={i.id}>
                <Card title={getTitle(i)} subtitle={getSubtitle(i)} />
              </div>
            ))
          ) : (
            <div className="col-12">
              <EmptyState subtitle="No matches in this section." />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function Extras() {
  const [query, setQuery] = useState('');
  const { factions, artifacts, glossary } = content;

  return (
    <div>
      <header className="pageHeader">
        <h1 className="pageTitle">Extras</h1>
        <p className="pageSubtitle">Factions, artifacts, glossary—anything that doesn’t fit elsewhere.</p>
      </header>

      <div className="row">
        <SearchInput value={query} onChange={setQuery} placeholder="Search extras…" />
      </div>

      <div style={{ height: 14 }} />

      <div className="grid">
        <Section
          title="Factions"
          items={factions}
          query={query}
          getTitle={(i) => i.name}
          getSubtitle={(i) => i.summary}
        />
        <Section
          title="Artifacts"
          items={artifacts}
          query={query}
          getTitle={(i) => i.name}
          getSubtitle={(i) => i.summary}
        />
        <Section
          title="Glossary"
          items={glossary}
          query={query}
          getTitle={(i) => i.term}
          getSubtitle={(i) => i.definition}
        />
      </div>
    </div>
  );
}
