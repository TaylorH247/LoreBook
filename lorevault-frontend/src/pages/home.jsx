import { Link } from 'react-router-dom';
import Card, { Pill } from '../components/card';
import { content } from '../data/content';

export default function Home() {
  const { city, characters, storylines, timeline, neighborhoods } = content;

  return (
    <div>
      <header className="pageHeader">
        <h1 className="pageTitle">{city.name}</h1>
        <p className="pageSubtitle">{city.tagline}</p>
      </header>

      <div className="panel">
        <div className="panelInner">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div>
              <div className="pill">Expo Demo</div>
              <p className="pageSubtitle" style={{ marginTop: 10 }}>
                This site is your lore hub: city bible, characters, plot threads, and quick reference.
              </p>
            </div>
            <div className="row">
              <Link className="btn" to="/writer">
                Start Writing
              </Link>
              <Link className="btn" to="/characters">
                Browse Characters
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div className="grid">
        <div className="col-6">
          <Card
            title="City & Places"
            subtitle={city.overview}
            meta={[`${neighborhoods.length} neighborhoods`, `${city.districts.length} districts`]}
          >
            <div style={{ marginTop: 12 }} className="row">
              <Link className="btn" to="/city">City Overview</Link>
              <Link className="btn" to="/neighborhoods">Neighborhoods</Link>
            </div>
          </Card>
        </div>

        <div className="col-6">
          <Card
            title="Story Engine"
            subtitle="Keep your cast and plot threads consistent across drafts."
            meta={[`${characters.length} characters`, `${storylines.length} storylines`, `${timeline.length} timeline events`]}
          >
            <div style={{ marginTop: 12 }} className="row">
              <Link className="btn" to="/storylines">Storylines</Link>
              <Link className="btn" to="/timeline">Timeline</Link>
            </div>
          </Card>
        </div>

        <div className="col-12">
          <Card
            title="Quick Tips"
            subtitle="For the expo, keep each card short (2–4 lines). Add deeper detail later using expandable sections or separate detail pages."
          >
            <div className="cardMeta" style={{ marginTop: 12 }}>
              <Pill>Edit data in src/data</Pill>
              <Pill>Add art to public/</Pill>
              <Pill>Keep spoilers in a private branch</Pill>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
