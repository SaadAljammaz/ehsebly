export default function SliderInput({ label, name, value, onChange, min, max, step, format, color }) {
  const pct = Math.round(((value - min) / (max - min)) * 100);

  return (
    <div className="slider-group">
      <div className="slider-header">
        <label className="slider-label">{label}</label>
        <span className="slider-value-display">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        name={name}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        step={step}
        className="slider-input"
        dir="ltr"
        style={{
          '--pct': `${pct}%`,
          '--slider-color': color || '#4f46e5',
        }}
      />
      <div className="slider-range-labels">
        <span>{format ? format(min) : min}</span>
        <span>{format ? format(max) : max}</span>
      </div>
    </div>
  );
}
