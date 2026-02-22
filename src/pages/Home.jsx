import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const FINANCE_CARDS = [
  { key: 'mortgage', icon: '🏠', path: '/mortgage', color: '#4f46e5' },
  { key: 'carLoan',  icon: '🚗', path: '/car-loan', color: '#0891b2' },
  { key: 'savings',  icon: '💰', path: '/savings',  color: '#059669' },
  { key: 'budget',   icon: '📊', path: '/budget',   color: '#d97706' },
];

const HEALTH_CARDS = [
  { key: 'bmi', icon: '⚖️', path: '/bmi', color: '#e11d48' },
  { key: 'bmr', icon: '🔥', path: '/bmr', color: '#ea580c' },
];

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="home">
      <div className="hero">
        <h1 className="hero-title">{t.home.title}</h1>
        <p className="hero-subtitle">{t.home.subtitle}</p>
      </div>

      <div className="home-section">
        <h2 className="home-section-title">{t.home.financeTitle}</h2>
        <div className="calculator-grid">
          {FINANCE_CARDS.map(({ key, icon, path, color }) => {
            const card = t.home.cards[key];
            return (
              <Link key={path} to={path} className="calc-card" style={{ '--card-color': color }}>
                <div className="calc-card-icon">{icon}</div>
                <h2 className="calc-card-title">{card.title}</h2>
                <p className="calc-card-desc">{card.description}</p>
                <span className="calc-card-cta">{t.home.cta}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="home-section">
        <h2 className="home-section-title">{t.home.healthTitle}</h2>
        <div className="calculator-grid">
          {HEALTH_CARDS.map(({ key, icon, path, color }) => {
            const card = t.home.cards[key];
            return (
              <Link key={path} to={path} className="calc-card" style={{ '--card-color': color }}>
                <div className="calc-card-icon">{icon}</div>
                <h2 className="calc-card-title">{card.title}</h2>
                <p className="calc-card-desc">{card.description}</p>
                <span className="calc-card-cta">{t.home.cta}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
