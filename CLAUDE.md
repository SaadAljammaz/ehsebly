# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server (http://localhost:5173)
npm run build     # Production build to dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

No test framework is configured.

## Architecture

**ehsebly** is a bilingual (English/Arabic) financial and health calculator app built with React 19 + Vite.

### State Management

Two React Context providers wrap the entire app (defined in `src/App.jsx`):

- **LanguageContext** (`src/context/LanguageContext.jsx`) — manages `'en'`/`'ar'` language toggle, provides the `t` translations object, and sets `document.dir` (ltr/rtl) and `document.lang`
- **CalculatorContext** (`src/context/CalculatorContext.jsx`) — holds all input state for every calculator (mortgage, carLoan, savings, budget, bmi, bmr) with default values

Consume via `useLanguage()` and `useCalculator()` custom hooks.

### Key Files

| File | Purpose |
|------|---------|
| `src/App.jsx` | Router setup, Navbar, route definitions, ad unit layout |
| `src/utils/calculations.js` | All pure calculation logic (mortgage, car loan, savings, BMI, BMR, budget) |
| `src/i18n/translations.js` | All English and Arabic strings, nested by calculator page |
| `src/components/SliderInput.jsx` | Reusable slider with formatted value display and color fill |
| `src/components/AdUnit.jsx` | Google AdSense integration component |

### Pages (src/pages/)

Each page reads state from `useCalculator()`, computes results with `useMemo()` using functions from `utils/calculations.js`, and renders `SliderInput` components + Recharts visualizations.

- `Home.jsx` — landing page with calculator cards
- `MortgageCalculator.jsx` — pie chart (principal/interest) + line chart (balance over time)
- `CarLoanCalculator.jsx` — car loan payment breakdown
- `SavingsCalculator.jsx` — compound interest growth chart
- `BudgetCalculator.jsx` — most complex; manages expense list, pie chart by category, Excel export via `xlsx`
- `BMICalculator.jsx` — metric/imperial unit switching
- `BMRCalculator.jsx` — BMR/TDEE with activity level factors

### i18n Pattern

Every rendered string comes from `const { t } = useLanguage()`. The `t` object mirrors the structure in `src/i18n/translations.js`. When adding new UI text, add entries for both `en` and `ar` keys.

### Styling Notes

- Global styles in `src/index.css` and `src/App.css`
- RTL layout is handled via `document.dir` toggling — use logical CSS properties or flexbox direction where possible
- The `Tajawal` Google Font (loaded in `index.html`) supports both Latin and Arabic scripts
