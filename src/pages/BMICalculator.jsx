import { useMemo } from 'react';
import { calcBMI } from '../utils/calculations';
import SliderInput from '../components/SliderInput';
import { useCalculator } from '../context/CalculatorContext';
import { useLanguage } from '../context/LanguageContext';

const COLOR = '#e11d48';

// BMI scale spans 15–40; segment widths reflect actual range proportions
const SCALE_MIN = 15;
const SCALE_MAX = 40;
const SEGMENTS = [
  { key: 'underweight', flex: 14, bg: '#3b82f6' },
  { key: 'normal',      flex: 26, bg: '#22c55e' },
  { key: 'overweight',  flex: 20, bg: '#f59e0b' },
  { key: 'obese',       flex: 40, bg: '#ef4444' },
];

function fmtFt(inches) {
  return `${Math.floor(inches / 12)}'${inches % 12}"`;
}

export default function BMICalculator() {
  const { bmi: state, setBmi } = useCalculator();
  const { unit, heightCm, weightKg } = state;
  const { t } = useLanguage();
  const tb = t.bmi;

  const heightIn  = Math.round(heightCm / 2.54);
  const weightLbs = Math.round(weightKg * 2.2046);

  function handleHeight(e) {
    const v = Number(e.target.value);
    setBmi(p => ({ ...p, heightCm: unit === 'metric' ? v : Math.round(v * 2.54) }));
  }

  function handleWeight(e) {
    const v = Number(e.target.value);
    setBmi(p => ({ ...p, weightKg: unit === 'metric' ? v : Math.round(v / 2.2046) }));
  }

  const result = useMemo(() => calcBMI(weightKg, heightCm), [weightKg, heightCm]);

  const markerPct = Math.max(0, Math.min(100,
    ((result.bmi - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100
  ));

  return (
    <div className="calculator-page">
      <h1 className="page-title">{tb.title}</h1>
      <div className="calc-layout">

        <div className="calc-form">
          {/* Unit toggle */}
          <div className="form-group">
            <label className="slider-label">{tb.units}</label>
            <div className="term-tabs">
              {['metric', 'imperial'].map((u) => (
                <button key={u} type="button"
                  className={`term-tab ${unit === u ? 'active' : ''}`}
                  style={{ '--tab-color': COLOR }}
                  onClick={() => setBmi(p => ({ ...p, unit: u }))}>
                  {tb[u]}
                </button>
              ))}
            </div>
          </div>

          {unit === 'metric' ? (
            <>
              <SliderInput label={tb.height} value={heightCm} onChange={handleHeight}
                min={100} max={220} step={1} format={(v) => `${v} cm`} color={COLOR} />
              <SliderInput label={tb.weight} value={weightKg} onChange={handleWeight}
                min={30} max={200} step={1} format={(v) => `${v} kg`} color={COLOR} />
            </>
          ) : (
            <>
              <SliderInput label={tb.height} value={heightIn} onChange={handleHeight}
                min={48} max={84} step={1} format={fmtFt} color={COLOR} />
              <SliderInput label={tb.weight} value={weightLbs} onChange={handleWeight}
                min={66} max={440} step={1} format={(v) => `${v} lbs`} color={COLOR} />
            </>
          )}
        </div>

        <div className="calc-results">

          {/* BMI hero card */}
          <div className="bmi-hero" style={{ '--bmi-color': result.color }}>
            <span className="bmi-hero-value">{result.bmi.toFixed(1)}</span>
            <span className="bmi-hero-badge">{tb.categories[result.category]}</span>
          </div>

          {/* Scale bar */}
          <div className="chart-section">
            <h3>{tb.bmiScale}</h3>
            <div className="bmi-scale-bar">
              {SEGMENTS.map((s) => (
                <div key={s.key} className="bmi-scale-seg"
                  style={{ flex: s.flex, background: s.bg }} />
              ))}
              <div className="bmi-scale-marker" style={{ left: `${markerPct}%` }} />
            </div>
            <div className="bmi-scale-labels">
              {SEGMENTS.map((s) => (
                <span key={s.key} style={{ flex: s.flex }}>{tb.categories[s.key]}</span>
              ))}
            </div>
          </div>

          {/* Reference table */}
          <div className="chart-section">
            <h3>{tb.ranges}</h3>
            <table className="bmi-table">
              <tbody>
                {SEGMENTS.map(({ key, bg }) => {
                  const range = { underweight: '< 18.5', normal: '18.5 – 24.9', overweight: '25 – 29.9', obese: '≥ 30' }[key];
                  return (
                    <tr key={key} className={result.category === key ? 'bmi-row-active' : ''}>
                      <td><span className="bmi-dot" style={{ background: bg }} /></td>
                      <td>{tb.categories[key]}</td>
                      <td className="bmi-range">{range}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}
