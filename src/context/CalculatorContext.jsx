import { createContext, useContext, useState } from 'react';

const CalculatorContext = createContext(null);

const DEFAULT_EXPENSES = [
  { id: 1, name: 'Housing / Rent', amount: 1500, category: 'housing' },
  { id: 2, name: 'Food & Groceries', amount: 600, category: 'food' },
  { id: 3, name: 'Transportation', amount: 400, category: 'transportation' },
  { id: 4, name: 'Utilities', amount: 200, category: 'utilities' },
  { id: 5, name: 'Healthcare', amount: 150, category: 'healthcare' },
  { id: 6, name: 'Entertainment', amount: 200, category: 'entertainment' },
];

export function CalculatorProvider({ children }) {
  const [mortgage, setMortgage] = useState({
    homePrice: 400000,
    downPayment: 80000,
    annualRate: 6.5,
    termYears: 30,
  });

  const [carLoan, setCarLoan] = useState({
    carPrice: 35000,
    downPayment: 5000,
    annualRate: 7.5,
    termMonths: 60,
  });

  const [savings, setSavings] = useState({
    initial: 10000,
    monthlyContrib: 500,
    annualContrib: 0,
    annualRate: 7,
    years: 20,
    compFreq: 'monthly',
  });

  const [budget, setBudget] = useState({
    income: 5000,
    expenses: DEFAULT_EXPENSES,
    nextId: DEFAULT_EXPENSES.length + 1,
  });

  const [bmi, setBmi] = useState({
    unit: 'metric',
    heightCm: 170,
    weightKg: 70,
  });

  const [bmr, setBmr] = useState({
    unit: 'metric',
    heightCm: 170,
    weightKg: 70,
    age: 30,
    gender: 'male',
    activity: 'sedentary',
  });

  return (
    <CalculatorContext.Provider value={{ mortgage, setMortgage, carLoan, setCarLoan, savings, setSavings, budget, setBudget, bmi, setBmi, bmr, setBmr }}>
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator() {
  return useContext(CalculatorContext);
}
