import { Link } from 'react-router';
import StateMessage from '../components/StateMessage.jsx';
import { ROUTES } from '../lib/routes.js';

export default function NotFoundPage() {
  return <StateMessage
    icon={'\u{1F9ED}'}
    title="That shelf does not exist"
    actions={<Link className="btn btn--primary" to={ROUTES.home}>Back to the shop</Link>}
  >
    <p>The page you asked for is not part of this store.</p>
  </StateMessage>;
}
