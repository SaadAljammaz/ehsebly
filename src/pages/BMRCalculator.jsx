import { useMemo } from 'react';
import { calcBMR } from '../utils/calculations';
import SliderInput from '../components/SliderInput';
import { useCalculator } from '../context/CalculatorContext';
import { useLanguage } from '../context/LanguageContext';

const COLOR = '#ea580c';
const ACTIVITY_KEYS = ['sedentary', 'light', 'moderate', 'active', 'veryActive'];

function fmtFt(inches) {
  return `${Math.floor(inches / 12)}'${inches % 12}"`;
}

export default function BMRCalculator() {
  const { bmr: state, setBmr } = useCalculator();
  const { unit, heightCm, weightKg, age, gender, activity } = state;
  const { t } = useLanguage();
  const tb = t.bmr;

  const heightIn  = Math.round(heightCm / 2.54);
  const weightLbs = Math.round(weightKg * 2.2046);

  function handleHeight(e) {
    const v = Number(e.target.value);
    setBmr(p => ({ ...p, heightCm: unit === 'metric' ? v : Math.round(v * 2.54) }));
  }

  function handleWeight(e) {
    const v = Number(e.target.value);
    setBmr(p => ({ ...p, weightKg: unit === 'metric' ? v : Math.round(v / 2.2046) }));
  }

  const result = useMemo(
    () => calcBMR(weightKg, heightCm, age, gender, activity),
    [weightKg, heightCm, age, gender, activity]
  );

  const fmtKcal = (v) => `${v.toLocaleString()} ${tb.kcal}`;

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
                  onClick={() => setBmr(p => ({ ...p, unit: u }))}>
                  {tb[u]}
                </button>
              ))}
            </div>
          </div>

          {/* Gender */}
          <div className="form-group">
            <label className="slider-label">{tb.gender}</label>
            <div className="term-tabs">
              {['male', 'female'].map((g) => (
                <button key={g} type="button"
                  className={`term-tab ${gender === g ? 'active' : ''}`}
                  style={{ '--tab-color': COLOR }}
                  onClick={() => setBmr(p => ({ ...p, gender: g }))}>
                  {tb[g]}
                </button>
              ))}
            </div>
          </div>

          <SliderInput label={tb.age} value={age}
            onChange={(e) => setBmr(p => ({ ...p, age: Number(e.target.value) }))}
            min={15} max={80} step={1}
            format={(v) => `${v} ${tb.yrLabel}`} color={COLOR} />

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

          {/* Activity level */}
          <div className="form-group">
            <label className="slider-label">{tb.activityLevel}</label>
            <select className="activity-select"
              value={activity}
              onChange={(e) => setBmr(p => ({ ...p, activity: e.target.value }))}>
              {ACTIVITY_KEYS.map((k) => (
                <option key={k} value={k}>{tb.activities[k]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="calc-results">
          <div className="result-cards">
            <div className="result-card accent" style={{ '--accent': COLOR }}>
              <span className="result-label">{tb.bmrLabel}</span>
              <span className="result-value">{result.bmr.toLocaleString()}</span>
              <span className="result-sub">{tb.kcal}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tb.maintain}</span>
              <span className="result-value">{result.tdee.toLocaleString()}</span>
              <span className="result-sub">{tb.kcal}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tb.lose}</span>
              <span className="result-value">{result.lose.toLocaleString()}</span>
              <span className="result-sub">{tb.kcal}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tb.gain}</span>
              <span className="result-value">{result.gain.toLocaleString()}</span>
              <span className="result-sub">{tb.kcal}</span>
            </div>
          </div>

          <div className="info-box">
            <p>{tb.note}</p>
          </div>
        </div>

      </div>
    </div>
  );
}
