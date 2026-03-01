import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  AppState, 
  Income, 
  Expense, 
  Investment, 
  CreditCardExpense, 
  WeeklySpend, 
  Installment,
  Loan,
  DashboardTotals
} from '../types';

// Mock Initial State
const initialState: AppState = {
  incomes: [],
  expenses: [],
  investments: [],
  creditCards: [],
  installments: [],
  loans: [],
  weeklySpends: [],
  weeklyNotes: [],
  reports: [],
  currentMonth: new Date().getMonth(),
  currentYear: new Date().getFullYear(),
  numberOfWeeks: 4,
};

interface FinanceContextType {
  state: AppState;
  totals: DashboardTotals;
  getTotalsForMonth: (month: number, year: number) => DashboardTotals;
  addIncome: (income: Omit<Income, 'id'>) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  addInvestment: (invest: Omit<Investment, 'id'>) => void;
  addCardExpense: (card: Omit<CreditCardExpense, 'id'>) => void;
  addInstallment: (inst: Omit<Installment, 'id'>) => void;
  addLoan: (loan: Omit<Loan, 'id'>) => void;
  addWeeklySpend: (spend: Omit<WeeklySpend, 'id'>) => void;
  updateWeeklyNote: (weekIndex: number, note: string) => void;
  resetMonth: () => void;
  changeMonth: (month: number) => void;
  toggleWeeks: () => void;
  deleteItem: (type: 'income'|'expense'|'investment'|'card'|'installment'|'loan'|'weekly', id: string) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider = ({ children }: { children?: ReactNode }) => {
  // Load from local storage or use initial
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('vibe_finance_db');
    return saved ? JSON.parse(saved) : initialState;
  });

  const generateId = () => Math.random().toString(36).substr(2, 9);

  // Helper to check if a date string belongs to a specific month/year
  const isSameMonth = (dateStr: string, month: number, year: number) => {
    const d = new Date(dateStr);
    return d.getMonth() === month && d.getFullYear() === year;
  };

  // Calculations for a specific month (Reusable Logic)
  const calculateTotals = (month: number, year: number, currentState: AppState): DashboardTotals => {
    const filterByDate = (items: any[]) => items.filter(i => isSameMonth(i.date, month, year));

    const totalIncome = filterByDate(currentState.incomes).reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpenses = filterByDate(currentState.expenses).reduce((acc, curr) => acc + curr.amount, 0);
    const totalInvested = filterByDate(currentState.investments).reduce((acc, curr) => acc + curr.amount, 0);
    const totalLoans = filterByDate(currentState.loans || []).reduce((acc, curr) => acc + curr.amount, 0);
    
    // Cards
    const manualCardTotal = filterByDate(currentState.creditCards).reduce((acc, curr) => acc + curr.amount, 0);
    const installmentsTotal = filterByDate(currentState.installments).reduce((acc, curr) => acc + curr.amount, 0);
    const totalCreditCard = manualCardTotal + installmentsTotal;

    const remainingMonthly = totalIncome - (totalExpenses + totalInvested + totalCreditCard + totalLoans);

    return {
      totalIncome,
      totalExpenses,
      totalInvested,
      totalCreditCard,
      totalLoans,
      remainingMonthly
    };
  };

  // Persist changes
  useEffect(() => {
    localStorage.setItem('vibe_finance_db', JSON.stringify(state));
  }, [state]);

  const getTotalsForMonth = (month: number, year: number) => calculateTotals(month, year, state);

  // Default totals for the CURRENT selected month in the Dashboard
  const totals = getTotalsForMonth(state.currentMonth, state.currentYear);

  const addIncome = (item: Omit<Income, 'id'>) => {
    setState(prev => ({ ...prev, incomes: [...prev.incomes, { ...item, id: generateId() }] }));
  };

  const addExpense = (item: Omit<Expense, 'id'>) => {
    setState(prev => ({ ...prev, expenses: [...prev.expenses, { ...item, id: generateId() }] }));
  };

  const addInvestment = (item: Omit<Investment, 'id'>) => {
    setState(prev => ({ ...prev, investments: [...prev.investments, { ...item, id: generateId() }] }));
  };

  const addCardExpense = (item: Omit<CreditCardExpense, 'id'>) => {
    setState(prev => ({ ...prev, creditCards: [...prev.creditCards, { ...item, id: generateId() }] }));
  };

  const addInstallment = (item: Omit<Installment, 'id'>) => {
    setState(prev => ({ ...prev, installments: [...prev.installments, { ...item, id: generateId() }] }));
  };

  const addLoan = (item: Omit<Loan, 'id'>) => {
    setState(prev => ({ ...prev, loans: [...(prev.loans || []), { ...item, id: generateId() }] }));
  };

  const addWeeklySpend = (item: Omit<WeeklySpend, 'id'>) => {
    setState(prev => ({ ...prev, weeklySpends: [...prev.weeklySpends, { ...item, id: generateId() }] }));
  };

  const updateWeeklyNote = (weekIndex: number, note: string) => {
    setState(prev => {
      const newNotes = prev.weeklyNotes.filter(n => n.weekIndex !== weekIndex);
      return { ...prev, weeklyNotes: [...newNotes, { weekIndex, note }] };
    });
  };

  const deleteItem = (type: string, id: string) => {
      setState(prev => {
          const newState = { ...prev };
          if(type === 'income') newState.incomes = prev.incomes.filter(i => i.id !== id);
          if(type === 'expense') newState.expenses = prev.expenses.filter(i => i.id !== id);
          if(type === 'investment') newState.investments = prev.investments.filter(i => i.id !== id);
          if(type === 'card') newState.creditCards = prev.creditCards.filter(i => i.id !== id);
          if(type === 'installment') newState.installments = prev.installments.filter(i => i.id !== id);
          if(type === 'loan') newState.loans = (prev.loans || []).filter(i => i.id !== id);
          if(type === 'weekly') newState.weeklySpends = prev.weeklySpends.filter(i => i.id !== id);
          return newState;
      })
  }

  const resetMonth = () => {
    if(window.confirm("Tem certeza que deseja iniciar um novo mês? Isso limpará os dados atuais.")) {
        setState({
            ...initialState,
            currentMonth: state.currentMonth, 
            currentYear: state.currentYear
        });
    }
  };

  const changeMonth = (month: number) => {
      setState(prev => ({ ...prev, currentMonth: month }));
  };

  const toggleWeeks = () => {
    setState(prev => ({ ...prev, numberOfWeeks: prev.numberOfWeeks === 4 ? 5 : 4 }));
  };

  return (
    <FinanceContext.Provider value={{
      state,
      totals,
      getTotalsForMonth,
      addIncome,
      addExpense,
      addInvestment,
      addCardExpense,
      addInstallment,
      addLoan,
      addWeeklySpend,
      updateWeeklyNote,
      resetMonth,
      changeMonth,
      toggleWeeks,
      deleteItem
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance must be used within FinanceProvider");
  return context;
};