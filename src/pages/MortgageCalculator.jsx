import { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { calcMortgage } from '../utils/calculations';
import SliderInput from '../components/SliderInput';
import { useCalculator } from '../context/CalculatorContext';
import { useLanguage } from '../context/LanguageContext';

const fmtUSD = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const fmtFull = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);

const COLORS = ['#4f46e5', '#a5b4fc'];
const COLOR = '#4f46e5';

export default function MortgageCalculator() {
  const { mortgage, setMortgage } = useCalculator();
  const { homePrice, downPayment, annualRate, termYears } = mortgage;
  const { t } = useLanguage();
  const tm = t.mortgage;

  function set(key, value) {
    setMortgage((prev) => ({ ...prev, [key]: value }));
  }

  function handleHomePrice(e) {
    const val = Number(e.target.value);
    const minDown = Math.round(val * 0.1);
    setMortgage((prev) => ({
      ...prev,
      homePrice: val,
      downPayment: Math.min(Math.max(prev.downPayment, minDown), val - 5000),
    }));
  }

  const result = useMemo(
    () => calcMortgage(homePrice, downPayment, annualRate, termYears),
    [homePrice, downPayment, annualRate, termYears]
  );

  const pieData = [
    { name: tm.principal, value: Math.round(result.principal) },
    { name: tm.totalInterest, value: Math.round(result.totalInterest) },
  ];

  return (
    <div className="calculator-page">
      <h1 className="page-title">{tm.title}</h1>
      <div className="calc-layout">
        <div className="calc-form">
          <SliderInput label={tm.homePrice} value={homePrice} onChange={handleHomePrice}
            min={50000} max={5000000} step={5000} format={fmtUSD} color={COLOR} />
          <SliderInput label={tm.downPayment} value={downPayment}
            onChange={(e) => set('downPayment', Number(e.target.value))}
            min={Math.round(homePrice * 0.1)} max={Math.max(0, homePrice - 5000)} step={1000} format={fmtUSD} color={COLOR} />
          <SliderInput label={tm.annualRate} value={annualRate}
            onChange={(e) => set('annualRate', Number(e.target.value))}
            min={0.5} max={20} step={0.1} format={(v) => `${v.toFixed(1)}%`} color={COLOR} />

          <SliderInput label={tm.loanTerm} value={termYears}
            onChange={(e) => set('termYears', Number(e.target.value))}
            min={5} max={30} step={1} format={tm.yrFormat} color={COLOR} />
        </div>

        <div className="calc-results">
          <div className="result-cards">
            <div className="result-card accent" style={{ '--accent': COLOR }}>
              <span className="result-label">{tm.monthlyPayment}</span>
              <span className="result-value">{fmtFull(result.monthly)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tm.loanAmount}</span>
              <span className="result-value">{fmtUSD(result.principal)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tm.totalPayment}</span>
              <span className="result-value">{fmtUSD(result.totalPayment)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tm.totalInterest}</span>
              <span className="result-value">{fmtUSD(result.totalInterest)}</span>
            </div>
          </div>

          <div className="chart-section">
            <h3>{tm.paymentBreakdown}</h3>
            <div style={{ direction: 'ltr' }}>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmtUSD(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-section">
            <h3>{tm.balanceOverTime}</h3>
            <div style={{ direction: 'ltr' }}>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={result.schedule} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" label={{ value: tm.year, position: 'insideBottom', offset: -2 }} />
                  <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v) => fmtUSD(v)} labelFormatter={(l) => `${tm.year} ${l}`} />
                  <Line type="monotone" dataKey="balance" stroke={COLOR} strokeWidth={2} dot={false} name={tm.balance} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
