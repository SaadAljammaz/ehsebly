import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { CalculatorProvider } from './context/CalculatorContext';
import Home from './pages/Home';
import MortgageCalculator from './pages/MortgageCalculator';
import CarLoanCalculator from './pages/CarLoanCalculator';
import SavingsCalculator from './pages/SavingsCalculator';
import BudgetCalculator from './pages/BudgetCalculator';
import BMICalculator from './pages/BMICalculator';
import BMRCalculator from './pages/BMRCalculator';
import AdUnit from './components/AdUnit';
import './App.css';

function Navbar() {
  const { t, lang, toggleLang } = useLanguage();
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        {t.nav.brand}
      </NavLink>
      <div className="navbar-links">
        <NavLink to="/mortgage" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.nav.mortgage}
        </NavLink>
        <NavLink to="/car-loan" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.nav.carLoan}
        </NavLink>
        <NavLink to="/savings" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.nav.savings}
        </NavLink>
        <NavLink to="/budget" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.nav.budget}
        </NavLink>
        <span className="nav-divider" />
        <NavLink to="/bmi" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.nav.bmi}
        </NavLink>
        <NavLink to="/bmr" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {t.nav.bmr}
        </NavLink>
      </div>
      <button className="lang-toggle" onClick={toggleLang} aria-label="Toggle language">
        {lang === 'en' ? 'ع' : 'EN'}
      </button>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <CalculatorProvider>
          <Navbar />
          <div className="page-wrapper">
            <aside className="ad-sidebar">
              {/* Left pillar — replace slot ID with your AdSense slot */}
              <AdUnit slot="1111111111" width={160} height={600} format="vertical" />
            </aside>
            <div className="page-center">
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/mortgage" element={<MortgageCalculator />} />
                  <Route path="/car-loan" element={<CarLoanCalculator />} />
                  <Route path="/savings" element={<SavingsCalculator />} />
                  <Route path="/budget" element={<BudgetCalculator />} />
                  <Route path="/bmi" element={<BMICalculator />} />
                  <Route path="/bmr" element={<BMRCalculator />} />
                </Routes>
              </main>
              <div className="ad-bottom-wrap">
                {/* Bottom banner — replace slot ID with your AdSense slot */}
                <AdUnit slot="2222222222" width={728} height={90} format="horizontal" />
              </div>
            </div>
          </div>
        </CalculatorProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
