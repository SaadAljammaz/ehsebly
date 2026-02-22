import { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import * as XLSX from 'xlsx';
import { calcBudget } from '../utils/calculations';
import SliderInput from '../components/SliderInput';
import { useCalculator } from '../context/CalculatorContext';
import { useLanguage } from '../context/LanguageContext';

const fmtUSD = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const COLOR = '#d97706';
const COLORS = ['#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#10b981', '#f97316', '#6366f1', '#ec4899', '#14b8a6', '#a855f7', '#84cc16'];

const CATEGORY_KEYS = [
  'housing', 'food', 'transportation', 'utilities',
  'healthcare', 'entertainment', 'education', 'shopping',
  'insurance', 'savings', 'other',
];

export default function BudgetCalculator() {
  const { budget, setBudget } = useCalculator();
  const { income, expenses } = budget;
  const { t } = useLanguage();
  const tb = t.budget;

  function setIncome(value) {
    setBudget((prev) => ({ ...prev, income: value }));
  }

  function handleExpenseName(id, value) {
    setBudget((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, name: value } : e)),
    }));
  }

  function handleExpenseAmount(id, value) {
    setBudget((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, amount: Number(value) } : e)),
    }));
  }

  function handleExpenseCategory(id, value) {
    setBudget((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, category: value } : e)),
    }));
  }

  function addExpense() {
    setBudget((prev) => ({
      ...prev,
      expenses: [...prev.expenses, { id: prev.nextId, name: tb.newExpense, amount: 0, category: 'other' }],
      nextId: prev.nextId + 1,
    }));
  }

  function removeExpense(id) {
    setBudget((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  }

  const [activeCatIdx, setActiveCatIdx] = useState(null);
  const [activeItemIdx, setActiveItemIdx] = useState(null);

  const result = useMemo(() => calcBudget(income, expenses), [income, expenses]);

  function exportToExcel() {
    const fmtN = (n) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);

    const rows = [
      [tb.monthlyIncome, fmtN(income)],
      [],
      [tb.expensesHeader, tb.categoryLabel, tb.expensesLabel],
      ...expenses.map((e) => [e.name, tb.categories[e.category || 'other'], fmtN(e.amount)]),
      [],
      [tb.totalExpenses, '', fmtN(result.totalExpenses)],
      [result.surplus ? tb.surplus : tb.deficit, '', fmtN(Math.abs(result.remaining))],
      [tb.expenseRatio, '', `${result.percent.toFixed(1)}%`],
    ];

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 28 }, { wch: 18 }, { wch: 16 }];
    const bold = { font: { bold: true } };
    ['A1', 'B1', 'A3', 'B3', 'C3'].forEach((ref) => {
      if (ws[ref]) ws[ref].s = bold;
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Budget');
    XLSX.writeFile(wb, 'budget.xlsx');
  }

  const itemPieData = expenses
    .filter((e) => e.amount > 0)
    .map((e) => ({ name: e.name, value: e.amount }));

  const categoryPieData = useMemo(() => {
    const map = {};
    expenses
      .filter((e) => e.amount > 0)
      .forEach((e) => {
        const key = e.category || 'other';
        const label = tb.categories[key] || key;
        map[label] = (map[label] || 0) + e.amount;
      });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses, tb]);

  return (
    <div className="calculator-page">
      <h1 className="page-title">{tb.title}</h1>
      <div className="calc-layout budget-layout">
        <div className="calc-form budget-form">
          <SliderInput label={tb.income} value={income}
            onChange={(e) => setIncome(Number(e.target.value))}
            min={1000} max={100000} step={100} format={fmtUSD} color={COLOR} />

          <div className="expense-list">
            <div className="expense-list-header">
              <span>{tb.expensesHeader}</span>
              <button type="button" className="btn-add" onClick={addExpense}>
                {tb.addExpense}
              </button>
            </div>
            {expenses.map((exp, i) => (
              <div key={exp.id} className="expense-slider-row">
                <div className="expense-name-row">
                  <input type="text" value={exp.name}
                    onChange={(e) => handleExpenseName(exp.id, e.target.value)}
                    className="expense-name" placeholder={tb.newExpense} />
                  <select
                    value={exp.category || 'other'}
                    onChange={(e) => handleExpenseCategory(exp.id, e.target.value)}
                    className="expense-category">
                    {CATEGORY_KEYS.map((k) => (
                      <option key={k} value={k}>{tb.categories[k]}</option>
                    ))}
                  </select>
                  <button type="button" className="btn-remove"
                    onClick={() => removeExpense(exp.id)} aria-label="Remove">
                    ×
                  </button>
                </div>
                <SliderInput value={exp.amount}
                  onChange={(e) => handleExpenseAmount(exp.id, e.target.value)}
                  min={0} max={5000} step={25} format={fmtUSD}
                  color={COLORS[i % COLORS.length]} />
              </div>
            ))}
          </div>
        </div>

        <div className="calc-results">
          <div className="result-cards">
            <div className="result-card accent"
              style={{ '--accent': result.surplus ? COLOR : '#ef4444' }}>
              <span className="result-label">{result.surplus ? tb.surplus : tb.deficit}</span>
              <span className="result-value">{fmtUSD(Math.abs(result.remaining))}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tb.monthlyIncome}</span>
              <span className="result-value">{fmtUSD(income)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tb.totalExpenses}</span>
              <span className="result-value">{fmtUSD(result.totalExpenses)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">{tb.expenseRatio}</span>
              <span className="result-value">{result.percent.toFixed(1)}%</span>
            </div>
          </div>

          <div className="budget-bar-section">
            <div className="budget-bar-labels">
              <span>{tb.expensesLabel}</span>
              <span>{fmtUSD(result.totalExpenses)} / {fmtUSD(income)}</span>
            </div>
            <div className="budget-bar">
              <div className={`budget-bar-fill ${result.surplus ? '' : 'over-budget'}`}
                style={{ width: `${Math.min(result.percent, 100)}%` }} />
            </div>
          </div>

          <div className="chart-section">
            <h3>{tb.expenseBreakdown}</h3>
            <div className="chart-pair" style={{ direction: 'ltr' }}>
              <div>
                <p className="chart-subtitle">{tb.byCategory}</p>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={categoryPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value"
                      label={({ percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                      onMouseEnter={(_, i) => setActiveCatIdx(i)}
                      onMouseLeave={() => setActiveCatIdx(null)}>
                      {categoryPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="chart-legend">
                  {categoryPieData.map((entry, i) => (
                    <div key={i} className={`chart-legend-item${activeCatIdx === i ? ' chart-legend-item--active' : ''}`}>
                      <span className="chart-legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="chart-legend-label">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="chart-subtitle">{tb.byItem}</p>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={itemPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value"
                      label={({ percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                      onMouseEnter={(_, i) => setActiveItemIdx(i)}
                      onMouseLeave={() => setActiveItemIdx(null)}>
                      {itemPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="chart-legend">
                  {itemPieData.map((entry, i) => (
                    <div key={i} className={`chart-legend-item${activeItemIdx === i ? ' chart-legend-item--active' : ''}`}>
                      <span className="chart-legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="chart-legend-label">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button className="btn-export" onClick={exportToExcel}>
            ⬇ {tb.exportExcel}
          </button>
        </div>
      </div>
    </div>
  );
}
