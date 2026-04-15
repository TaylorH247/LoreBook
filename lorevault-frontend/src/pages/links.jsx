import Card from '../components/card';
import { content } from '../data/content';

export default function Links() {
  const { links } = content;

  return (
    <div>
      <header className="pageHeader">
        <h1 className="pageTitle">Online</h1>
        <p className="pageSubtitle">
          Put your author links here (socials, newsletter, storefronts). Swap the example URLs in <span className="mono">src/data/links.js</span>.
        </p>
      </header>

      <div className="grid">
        {links.map((l) => (
          <div className="col-6" key={l.id}>
            <Card title={l.label} subtitle={l.note}>
              <div style={{ marginTop: 12 }}>
                <a className="btn" href={l.url} target="_blank" rel="noreferrer">
                  Open
                </a>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
