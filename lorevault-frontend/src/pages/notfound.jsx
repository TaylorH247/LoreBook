import { Link } from 'react-router-dom';
import Card from '../components/card';

export default function NotFound() {
  return (
    <div>
      <header className="pageHeader">
        <h1 className="pageTitle">Not found</h1>
        <p className="pageSubtitle">That page doesn’t exist yet.</p>
      </header>

      <Card title="Go back" subtitle="Use the navbar or head home.">
        <div style={{ marginTop: 12 }}>
          <Link className="btn" to="/">Home</Link>
        </div>
      </Card>
    </div>
  );
}
