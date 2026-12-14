import { Link } from 'react-router';
import { ROUTES } from '../lib/routes.js';

// Lab 8: the old home page was a heading and one sentence telling the visitor to "use
// the navigation". A storefront should show what it sells and offer a way in, so this
// is a hero with a clear first action and three doors into the catalogue.
const SECTIONS = [
  {
    to: ROUTES.boardGames,
    icon: '\u{1F3B2}',
    title: 'Board games',
    blurb: 'Co-operative and competitive boxes, from a fifteen-minute party round to a full campaign evening.',
  },
  {
    to: ROUTES.books,
    icon: '\u{1F4D6}',
    title: 'Books',
    blurb: 'Fiction and the shelf of course reading that keeps turning up in our stock.',
  },
  {
    to: ROUTES.magazines,
    icon: '\u{1F4F0}',
    title: 'Magazines',
    blurb: 'Current issues, with the order quantity we keep behind the counter.',
  },
];

export default function HomePage() {
  return <>
    <section className="hero">
      <div className="hero__inner">
        <p className="eyebrow">Open today</p>
        <h1>Games worth clearing the table for.</h1>
        <p>
          A small shop of board games, books and magazines. Browse the shelf, search by
          title or designer, and add anything to your cart in one click.
        </p>
        <div className="hero__actions">
          <Link className="btn btn--primary" to={ROUTES.boardGames}>Browse board games</Link>
          <Link className="btn btn--ghost" to={ROUTES.books}>See the books</Link>
        </div>
      </div>
    </section>

    <div className="page-head">
      <div className="page-head__text">
        <h2>Where would you like to start?</h2>
      </div>
    </div>
    <div className="category-grid">
      {SECTIONS.map(section => <Link className="category-card" key={section.to} to={section.to}>
        <p className="category-card__icon" aria-hidden="true">{section.icon}</p>
        <h3>{section.title}</h3>
        <p>{section.blurb}</p>
      </Link>)}
    </div>
  </>;
}
