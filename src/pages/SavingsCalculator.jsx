import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { calcSavings } from '../utils/calculations';
import SliderInput from '../components/SliderInput';
import { useCalculator } from '../context/CalculatorContext';
import { useLanguage } from '../context/LanguageContext';

const fmtUSD = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const COLOR = '#059669';

export default function SavingsCalculator() {
  const { savings, setSavings } = useCalculator();
  const { initial, monthlyContrib, annualContrib, annualRate, years, compFreq } = savings;
  const { t } = useLanguage();
  const ts = t.savings;

  function set(key, value) {
    setSavings((prev) => ({ ...prev, [key]: value }));
  }

  const result = useMemo(
    () => calcSavings(initial, monthlyContrib, annualContrib, annualRate, years, compFreq),
    [initial, monthlyContrib, annualContrib, annualRate, years, compFreq]
  );

  return (
    <div className="calculator-page">
      <h1 className="page-title">{ts.title}</h1>
      <div className="calc-layout">
        <div className="calc-form">
          <SliderInput label={ts.initialDeposit} value={initial}
            onChange={(e) => set('initial', Number(e.target.value))}
            min={0} max={500000} step={1000} format={fmtUSD} color={COLOR} />
          <SliderInput label={ts.monthlyContrib} value={monthlyContrib}
            onChange={(e) => set('monthlyContrib', Number(e.target.value))}
            min={0} max={20000} step={25} format={fmtUSD} color={COLOR} />
          <SliderInput label={ts.annualContrib} value={annualContrib}
            onChange={(e) => set('annualContrib', Number(e.target.value))}
            min={0} max={100000} step={500} format={fmtUSD} color={COLOR} />
          <SliderInput label={ts.annualRate} value={annualRate}
            onChange={(e) => set('annualRate', Number(e.target.value))}
            min={0} max={20} step={0.1} format={(v) => `${v.toFixed(1)}%`} color={COLOR} />
          <SliderInput label={ts.investmentPeriod} value={years}
            onChange={(e) => set('years', Number(e.target.value))}
            min={1} max={50} step={1} format={ts.yrFormat} color={COLOR} />

          <div className="form-group">
            <label className="slider-label">{ts.compFreq}</label>
            <div className="term-tabs">
              {ts.compOptions.map(({ label, value }) => (
                <button key={value} type="button"
                  className={`term-tab ${compFreq === value ? 'active' : ''}`}
                  onClick={() => set('compFreq', value)}
                  style={{ '--tab-color': COLOR }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="calc-results">
          <div className="result-cards">
            <div className="result-card accent" style={{ '--accent': COLOR }}>
              <span className="result-label">{ts.futureValue}</span>
              <span className="result-value">{fmtUSD(result.futureValue)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{ts.totalContributed}</span>
              <span className="result-value">{fmtUSD(result.totalContrib)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{ts.interestEarned}</span>
              <span className="result-value">{fmtUSD(result.totalInterest)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{ts.roi}</span>
              <span className="result-value">
                {result.totalContrib > 0
                  ? `${((result.totalInterest / result.totalContrib) * 100).toFixed(1)}%`
                  : '—'}
              </span>
            </div>
          </div>

          <div className="chart-section">
            <h3>{ts.balanceGrowth}</h3>
            <div style={{ direction: 'ltr' }}>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={result.timeline} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" label={{ value: ts.year, position: 'insideBottom', offset: -2 }} />
                  <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v) => fmtUSD(v)} labelFormatter={(l) => `${ts.year} ${l}`} />
                  <Legend verticalAlign="top" />
                  <Area type="monotone" dataKey="contributions" stackId="1" stroke="#86efac" fill="#86efac" name={ts.contributions} />
                  <Area type="monotone" dataKey="interest" stackId="1" stroke={COLOR} fill={COLOR} name={ts.interest} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
