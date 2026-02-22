/**
 * Mortgage calculator
 * @param {number} homePrice - Total home price
 * @param {number} downPayment - Down payment amount
 * @param {number} annualRate - Annual interest rate (percentage, e.g. 6.5)
 * @param {number} termYears - Loan term in years
 * @returns {{ monthly, totalPayment, totalInterest, principal, schedule }}
 */
export function calcMortgage(homePrice, downPayment, annualRate, termYears) {
  const principal = homePrice - downPayment;
  const monthlyRate = annualRate / 100 / 12;
  const n = termYears * 12;

  if (monthlyRate === 0) {
    const monthly = principal / n;
    return {
      monthly,
      totalPayment: monthly * n,
      totalInterest: 0,
      principal,
      schedule: buildFlatSchedule(principal, monthly, n),
    };
  }

  const monthly =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, n))) /
    (Math.pow(1 + monthlyRate, n) - 1);

  const totalPayment = monthly * n;
  const totalInterest = totalPayment - principal;

  const schedule = [];
  let balance = principal;
  for (let i = 1; i <= n; i++) {
    const interestPayment = balance * monthlyRate;
    const principalPayment = monthly - interestPayment;
    balance -= principalPayment;
    if (i % 12 === 0 || i === n) {
      schedule.push({
        year: Math.ceil(i / 12),
        balance: Math.max(0, balance),
        interest: interestPayment,
        principalPaid: principalPayment,
      });
    }
  }

  return { monthly, totalPayment, totalInterest, principal, schedule };
}

function buildFlatSchedule(principal, monthly, n) {
  const schedule = [];
  let balance = principal;
  for (let i = 1; i <= n; i++) {
    balance -= monthly;
    if (i % 12 === 0 || i === n) {
      schedule.push({
        year: Math.ceil(i / 12),
        balance: Math.max(0, balance),
        interest: 0,
        principalPaid: monthly,
      });
    }
  }
  return schedule;
}

/**
 * Car loan calculator
 * @param {number} carPrice - Total car price
 * @param {number} downPayment - Down payment amount
 * @param {number} annualRate - Annual interest rate (percentage)
 * @param {number} termMonths - Loan term in months
 * @returns {{ monthly, totalPayment, totalInterest, principal }}
 */
export function calcCarLoan(carPrice, downPayment, annualRate, termMonths) {
  const principal = carPrice - downPayment;
  const monthlyRate = annualRate / 100 / 12;
  const n = termMonths;

  if (monthlyRate === 0) {
    const monthly = principal / n;
    return { monthly, totalPayment: monthly * n, totalInterest: 0, principal };
  }

  const monthly =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, n))) /
    (Math.pow(1 + monthlyRate, n) - 1);

  const totalPayment = monthly * n;
  const totalInterest = totalPayment - principal;

  return { monthly, totalPayment, totalInterest, principal };
}

/**
 * Savings / compound interest calculator
 * @param {number} initial - Initial deposit
 * @param {number} monthlyContrib - Monthly contribution
 * @param {number} annualRate - Annual interest rate (percentage)
 * @param {number} years - Number of years
 * @param {string} compFreq - Compounding frequency: 'monthly' | 'quarterly' | 'annually'
 * @returns {{ futureValue, totalContrib, totalInterest, timeline[] }}
 */
export function calcSavings(initial, monthlyContrib, annualContrib, annualRate, years, compFreq) {
  const n = compFreq === 'monthly' ? 12 : compFreq === 'quarterly' ? 4 : 1;
  const r = annualRate / 100 / n;
  const totalPeriods = n * years;
  const contribPerPeriod = monthlyContrib * (12 / n);

  let balance = initial;
  let totalAnnualContribSoFar = 0;
  const timeline = [];

  for (let i = 1; i <= totalPeriods; i++) {
    balance = balance * (1 + r) + contribPerPeriod;
    if (i % n === 0) {
      balance += annualContrib;
      totalAnnualContribSoFar += annualContrib;
      const totalContribSoFar = initial + contribPerPeriod * i + totalAnnualContribSoFar;
      timeline.push({
        year: i / n,
        balance: Math.round(balance),
        contributions: Math.round(totalContribSoFar),
        interest: Math.round(balance - totalContribSoFar),
      });
    }
  }

  const totalContrib = initial + monthlyContrib * 12 * years + annualContrib * years;
  const totalInterest = balance - totalContrib;

  return {
    futureValue: balance,
    totalContrib,
    totalInterest,
    timeline,
  };
}

/**
 * BMI calculator
 * @param {number} weightKg
 * @param {number} heightCm
 */
export function calcBMI(weightKg, heightCm) {
  const h = heightCm / 100;
  const bmi = weightKg / (h * h);
  const rounded = Math.round(bmi * 10) / 10;
  let category, color;
  if (bmi < 18.5)    { category = 'underweight'; color = '#3b82f6'; }
  else if (bmi < 25) { category = 'normal';       color = '#22c55e'; }
  else if (bmi < 30) { category = 'overweight';   color = '#f59e0b'; }
  else               { category = 'obese';         color = '#ef4444'; }
  return { bmi: rounded, category, color };
}

const ACTIVITY_FACTORS = {
  sedentary: 1.2,
  light:     1.375,
  moderate:  1.55,
  active:    1.725,
  veryActive:1.9,
};

/**
 * BMR / TDEE calculator (Mifflin-St Jeor)
 * @param {number} weightKg
 * @param {number} heightCm
 * @param {number} age
 * @param {'male'|'female'} gender
 * @param {string} activity
 */
export function calcBMR(weightKg, heightCm, age, gender, activity) {
  const bmr = gender === 'male'
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  const tdee = bmr * (ACTIVITY_FACTORS[activity] ?? 1.2);
  return {
    bmr:  Math.round(bmr),
    tdee: Math.round(tdee),
    lose: Math.round(tdee - 500),
    gain: Math.round(tdee + 500),
  };
}

/**
 * Budget calculator
 * @param {number} income - Monthly income
 * @param {Array<{name: string, amount: number}>} expenses - List of expense items
 * @returns {{ totalExpenses, remaining, percent, surplus }}
 */
export function calcBudget(income, expenses) {
  const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const remaining = income - totalExpenses;
  const percent = income > 0 ? (totalExpenses / income) * 100 : 0;

  return {
    totalExpenses,
    remaining,
    percent,
    surplus: remaining >= 0,
  };
}
