import Card, { Pill } from '../components/card';
import KeyValueGrid from '../components/ui/KeyValueGrid';
import { content } from '../data/content';

export default function City() {
  const { city } = content;

  return (
    <div>
      <header className="pageHeader">
        <h1 className="pageTitle">City</h1>
        <p className="pageSubtitle">Overview, districts, landmarks, and current tensions.</p>
      </header>

      <div className="grid">
        <div className="col-12">
          <Card title={city.name} subtitle={city.overview} meta={[city.tagline]} />
        </div>

        <div className="col-12">
          <div className="panel">
            <div className="panelInner">
              <div className="pageTitle" style={{ fontSize: 18, marginBottom: 10 }}>
                Quick Facts
              </div>
              <KeyValueGrid items={city.quickFacts} />
            </div>
          </div>
        </div>

        <div className="col-6">
          <Card title="Districts" subtitle="Use these like buckets for locations, politics, and vibes.">
            <div className="cardMeta" style={{ marginTop: 12 }}>
              {city.districts.map((d) => (
                <Pill key={d.id}>{d.name}</Pill>
              ))}
            </div>
            <div style={{ height: 10 }} />
            <div className="grid">
              {city.districts.map((d) => (
                <div className="col-12" key={d.id}>
                  <Card title={d.name} subtitle={d.summary} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-6">
          <Card title="Landmarks" subtitle="Anchor scenes with memorable public places.">
            <div className="grid" style={{ marginTop: 12 }}>
              {city.landmarks.map((l) => (
                <div className="col-12" key={l.id}>
                  <Card title={l.name} subtitle={l.summary} meta={[l.type]} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-12">
          <Card title="Current Tensions" subtitle="A few active conflicts to fuel plots.">
            <div className="grid" style={{ marginTop: 12 }}>
              {city.tensions.map((t) => (
                <div className="col-6" key={t}>
                  <div className="card">
                    <div className="cardSubtitle" style={{ margin: 0 }}>{t}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
