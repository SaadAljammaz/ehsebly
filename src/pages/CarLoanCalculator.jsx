import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { calcCarLoan } from '../utils/calculations';
import SliderInput from '../components/SliderInput';
import { useCalculator } from '../context/CalculatorContext';
import { useLanguage } from '../context/LanguageContext';

const fmtUSD = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const fmtFull = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);

const COLORS = ['#0891b2', '#a5f3fc'];
const COLOR = '#0891b2';

export default function CarLoanCalculator() {
  const { carLoan, setCarLoan } = useCalculator();
  const { carPrice, downPayment, annualRate, termMonths } = carLoan;
  const { t } = useLanguage();
  const tc = t.carLoan;

  function set(key, value) {
    setCarLoan((prev) => ({ ...prev, [key]: value }));
  }

  function handleCarPrice(e) {
    const val = Number(e.target.value);
    setCarLoan((prev) => ({
      ...prev,
      carPrice: val,
      downPayment: prev.downPayment >= val ? Math.max(0, val - 500) : prev.downPayment,
    }));
  }

  const result = useMemo(
    () => calcCarLoan(carPrice, downPayment, annualRate, termMonths),
    [carPrice, downPayment, annualRate, termMonths]
  );

  const pieData = [
    { name: tc.principal, value: Math.round(result.principal) },
    { name: tc.totalInterest, value: Math.round(result.totalInterest) },
  ];

  return (
    <div className="calculator-page">
      <h1 className="page-title">{tc.title}</h1>
      <div className="calc-layout">
        <div className="calc-form">
          <SliderInput label={tc.carPrice} value={carPrice} onChange={handleCarPrice}
            min={5000} max={200000} step={500} format={fmtUSD} color={COLOR} />
          <SliderInput label={tc.downPayment} value={downPayment}
            onChange={(e) => set('downPayment', Number(e.target.value))}
            min={0} max={Math.max(0, carPrice - 500)} step={500} format={fmtUSD} color={COLOR} />
          <SliderInput label={tc.annualRate} value={annualRate}
            onChange={(e) => set('annualRate', Number(e.target.value))}
            min={0.5} max={25} step={0.1} format={(v) => `${v.toFixed(1)}%`} color={COLOR} />

          <SliderInput label={tc.loanTerm} value={termMonths}
            onChange={(e) => set('termMonths', Number(e.target.value))}
            min={12} max={84} step={1} format={tc.moFormat} color={COLOR} />
        </div>

        <div className="calc-results">
          <div className="result-cards">
            <div className="result-card accent" style={{ '--accent': COLOR }}>
              <span className="result-label">{tc.monthlyPayment}</span>
              <span className="result-value">{fmtFull(result.monthly)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tc.loanAmount}</span>
              <span className="result-value">{fmtUSD(result.principal)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tc.totalPayment}</span>
              <span className="result-value">{fmtUSD(result.totalPayment)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tc.totalInterest}</span>
              <span className="result-value">{fmtUSD(result.totalInterest)}</span>
            </div>
          </div>

          <div className="chart-section">
            <h3>{tc.paymentBreakdown}</h3>
            <div style={{ direction: 'ltr' }}>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmtUSD(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="info-box">
            <p>{tc.infoText(fmtUSD(result.principal), termMonths, fmtUSD(result.totalInterest), fmtUSD(result.totalPayment + downPayment))}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
