export type TransactionType = 'income' | 'expense' | 'investment' | 'credit_card' | 'installment' | 'loan';

export interface BaseTransaction {
  id: string;
  amount: number;
  date: string;
  description: string;
}

export interface Income extends BaseTransaction {
  source: string; // e.g., Salary, Freelance
  type: 'salary' | 'extra' | 'other';
}

export interface Expense extends BaseTransaction {
  category: 'fixed' | 'variable' | 'leisure' | 'education' | 'other';
}

export interface Investment extends BaseTransaction {
  destination: string; // e.g., Emergency Fund, Stocks
}

export interface CreditCardExpense extends BaseTransaction {
  cardName: string; // e.g., Nubank, Itau
  dueDate: string;
}

export interface Installment extends BaseTransaction {
  cardName: string;
  currentInstallment: number;
  totalInstallments: number;
}

export interface Loan extends BaseTransaction {
  source: string; // e.g. Nubank, Itaú (Banco/Instituição)
  currentInstallment: number;
  totalInstallments: number;
}

export interface WeeklySpend {
  id: string;
  weekIndex: number; // 0-4
  date: string; // Day of spend
  amount: number;
  category: string;
  paymentMethod: 'pix' | 'debit' | 'credit' | 'cash'; 
  cardName?: string; // Optional, only if method is credit
  note?: string;
}

export interface WeeklyConfig {
  weekIndex: number;
  note: string;
}

export interface MonthlyReport {
  id: string;
  month: number;
  year: number;
  totalSaved: number; // Income - All Outflows
  totalSpent: number;
  topExpenses: { description: string; amount: number; type: string }[]; // Top 3 biggest spenders
  categoryBreakdown: Record<string, number>;
  possibleSavings: number; // Sum of 'leisure' and 'variable' expenses that were high
  message: string; // Generated insight
  viewed: boolean;
}

export interface AppState {
  incomes: Income[];
  expenses: Expense[];
  investments: Investment[];
  creditCards: CreditCardExpense[]; // Lançamentos avulsos manuais
  installments: Installment[]; // Parcelas recorrentes
  loans: Loan[]; // Empréstimos ativos
  weeklySpends: WeeklySpend[];
  weeklyNotes: WeeklyConfig[];
  reports: MonthlyReport[];
  currentMonth: number; // 0-11
  currentYear: number;
  numberOfWeeks: 4 | 5;
}

export interface DashboardTotals {
  totalIncome: number;
  totalExpenses: number;
  totalInvested: number;
  totalCreditCard: number;
  totalLoans: number;
  remainingMonthly: number;
}