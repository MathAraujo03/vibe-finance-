
import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { StatCard } from './ui/StatCard';
import { 
  DollarSign, 
  TrendingDown, 
  PiggyBank, 
  CreditCard, 
  Wallet, 
  Plus, 
  Trash2,
  PieChart as PieIcon,
  Banknote
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const MonthlySummary = () => {
  const { state, totals, addIncome, addExpense, addInvestment, addCardExpense, addInstallment, addLoan, deleteItem } = useFinance();
  
  // Modal State
  const [activeTab, setActiveTab] = useState<'income' | 'expense' | 'invest' | 'card'>('income');
  
  // Initialize date with today's date formatted for input type="date" (YYYY-MM-DD)
  // Using local time to ensure "today" is actually today in the user's timezone
  const getTodayStr = () => {
    const d = new Date();
    return d.toLocaleDateString('en-CA'); // Returns YYYY-MM-DD in local time
  };

  const [formData, setFormData] = useState({ 
    description: '', 
    amount: '', 
    date: getTodayStr(), 
    category: '', 
    source: '', 
    cardName: '', 
    currentInstallment: '', 
    totalInstallments: '' 
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    if (!amount) return;

    // FIX: Append T12:00:00 to ensure the date stays in the selected day regardless of timezone.
    // If we rely on default UTC (T00:00:00), Western timezones (like Brazil -03:00) will shift to the previous day.
    const dateValue = formData.date ? formData.date : getTodayStr();
    const finalDate = new Date(dateValue + 'T12:00:00').toISOString();

    if (activeTab === 'income') {
      addIncome({ 
        description: formData.description, 
        amount, 
        date: finalDate, 
        type: 'other', 
        source: formData.source || 'Geral' 
      });
    } else if (activeTab === 'expense') {
      addExpense({ 
        description: formData.description, 
        amount, 
        date: finalDate, 
        category: 'variable' 
      });
    } else if (activeTab === 'invest') {
      addInvestment({ 
        description: formData.description, 
        amount, 
        date: finalDate, 
        destination: formData.source || 'Carteira' 
      });
    } else if (activeTab === 'card') {
      addCardExpense({ 
        description: formData.description, 
        amount, 
        date: finalDate, 
        cardName: formData.cardName || 'Principal',
        dueDate: finalDate
      });
    }
    
    // Reset form but keep the date as today for convenience
    setFormData({ 
        description: '', amount: '', date: getTodayStr(), category: '', source: '', cardName: '', 
        currentInstallment: '', totalInstallments: '' 
    });
  };

  // Helper to ensure chart only shows CURRENT month data
  const isCurrentMonth = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.getMonth() === state.currentMonth && d.getFullYear() === state.currentYear;
  };

  // Helper to get ALL recent items regardless of date, so user sees their entry immediately
  const getRecentItems = (type: string) => {
      let items: any[] = [];
      switch(type) {
          case 'income': items = state.incomes; break;
          case 'expense': items = state.expenses; break;
          case 'invest': items = state.investments; break;
          case 'card': items = state.creditCards; break;
      }
      // Return last 5 items (newest first)
      return [...items].reverse().slice(0, 5);
  };

  // Generate Chart Data splitting cards
  const chartData = useMemo(() => {
    const data = [
      { name: 'Despesas Fixas', value: totals.totalExpenses, color: '#ef4444' },
      { name: 'Investimentos', value: totals.totalInvested, color: '#6366f1' },
      { name: 'Restante', value: Math.max(0, totals.remainingMonthly), color: '#10b981' },
    ];

    const getBankColor = (name: string, fallbackIndex: number) => {
        const lowerName = name.toLowerCase();
        if (lowerName.includes('azul ita')) return '#003087';
        if (lowerName.includes('itaú visa') || lowerName.includes('itau visa')) return '#FF6600';
        if (lowerName.includes('bradesco')) return '#333333';
        if (lowerName.includes('nubank')) return '#8A05BE';
        if (lowerName.includes('carrefour')) return '#00AEEF';
        if (lowerName.includes('porto bank')) return '#0055A4';
        
        const defaultColors = ['#f59e0b', '#d97706', '#b45309', '#92400e', '#0f766e', '#0d9488'];
        return defaultColors[fallbackIndex % defaultColors.length];
    }

    // --- CREDIT CARDS (Filtered by Current Month) ---
    const cardMap: Record<string, number> = {};
    
    state.creditCards
        .filter(c => isCurrentMonth(c.date))
        .forEach(c => cardMap[c.cardName] = (cardMap[c.cardName] || 0) + c.amount);
    
    let cardColorIndex = 0;
    Object.entries(cardMap).forEach(([name, val]) => {
        if (val > 0) {
            data.push({
                name: `Cartão ${name}`,
                value: val,
                color: getBankColor(name, cardColorIndex++)
            });
        }
    });

    return data.filter(d => d.value > 0);
  }, [totals, state, state.currentMonth, state.currentYear]);

  const getTabLabel = (tab: string) => {
    switch(tab) {
      case 'income': return 'Receitas';
      case 'expense': return 'Despesas';
      case 'invest': return 'Invest.';
      case 'card': return 'Cartões de Crédito';
      default: return tab;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard title="Receita Total" value={totals.totalIncome} icon={DollarSign} colorClass="text-emerald-600 dark:text-emerald-400" bgClass="bg-emerald-50 dark:bg-emerald-900/20" />
        <StatCard title="Despesas Fixas" value={totals.totalExpenses} icon={TrendingDown} colorClass="text-rose-600 dark:text-rose-400" bgClass="bg-rose-50 dark:bg-rose-900/20" />
        <StatCard title="Investimentos" value={totals.totalInvested} icon={PiggyBank} colorClass="text-indigo-600 dark:text-indigo-400" bgClass="bg-indigo-50 dark:bg-indigo-900/20" />
        <StatCard title="Fatura Cartões" value={totals.totalCreditCard} icon={CreditCard} colorClass="text-amber-600 dark:text-amber-400" bgClass="bg-amber-50 dark:bg-amber-900/20" />
        <StatCard title="Saldo Restante" value={totals.remainingMonthly} icon={Wallet} colorClass="text-slate-700 dark:text-slate-200" bgClass="bg-slate-100 dark:bg-slate-800" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form Section */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Lançamento Rápido</h2>
            <div className="flex flex-wrap gap-1 bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
              {['income', 'expense', 'invest', 'card'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-3 py-2 rounded-md text-xs font-semibold uppercase tracking-wide transition-all ${
                    activeTab === tab ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  {getTabLabel(tab)}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Banknote size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Descrição" 
                required
                className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white placeholder-slate-400 transition-all"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <DollarSign size={18} />
              </div>
              <input 
                type="number" 
                placeholder="Valor" 
                required
                className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white placeholder-slate-400 transition-all"
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
              />
            </div>
            
            {(activeTab === 'card') && (
               <div className="relative">
                 <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                   <CreditCard size={18} />
                 </div>
                 <select 
                  className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white transition-all appearance-none"
                  value={formData.cardName}
                  onChange={e => setFormData({...formData, cardName: e.target.value})}
                  required
                >
                  <option value="">Selecione o Cartão</option>
                  <option value="Azul Itaú MC">Azul Itaú MC</option>
                  <option value="Itaú Visa Platinum">Itaú Visa Platinum</option>
                  <option value="Bradesco Visa Platinum">Bradesco Visa Platinum</option>
                  <option value="Nubank">Nubank</option>
                  <option value="Carrefour">Carrefour</option>
                  <option value="Porto Bank">Porto Bank</option>
                </select>
              </div>
            )}

             {(activeTab === 'income' || activeTab === 'invest') && (
               <div className="relative">
                 <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                   <Wallet size={18} />
                 </div>
                 <input 
                  type="text" 
                  placeholder={activeTab === 'income' ? "Fonte" : "Destino"} 
                  className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white placeholder-slate-400 transition-all"
                  value={formData.source}
                  onChange={e => setFormData({...formData, source: e.target.value})}
                />
              </div>
            )}
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Plus size={18} />
              </div>
              <input 
                type="date" 
                className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white transition-all"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <button className="md:col-span-2 bg-slate-900 dark:bg-indigo-600 text-white py-3 rounded-lg hover:bg-slate-800 dark:hover:bg-indigo-700 flex items-center justify-center gap-2 font-medium transition-all shadow-sm hover:shadow-md active:scale-[0.98]">
              <Plus size={18} /> Adicionar {getTabLabel(activeTab)}
            </button>
          </form>

          {/* Recent Transactions Mini List */}
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">Últimos Lançamentos (Todas as Datas)</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {getRecentItems(activeTab).map(i => <TransactionRow key={i.id} item={i} type={activeTab} onDelete={deleteItem} />)}
                {getRecentItems(activeTab).length === 0 && <p className="text-slate-400 text-sm italic">Nenhum lançamento recente.</p>}
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <PieIcon size={20} className="text-slate-400"/> Distribuição
          </h2>
          {/* Resized Container and Radius for better fit */}
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-center">
            <span className="text-slate-500 dark:text-slate-400 text-sm">Restante do Mês</span>
            <div className="text-2xl font-bold text-slate-800 dark:text-white">
                R$ {totals.remainingMonthly.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TransactionRow: React.FC<{ item: any, type: string, onDelete: any }> = ({ item, type, onDelete }) => (
  <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg hover:border-slate-300 dark:hover:border-slate-600 transition-colors group">
    <div>
        <div className="font-medium text-slate-800 dark:text-white flex items-center gap-2">
            {item.description}
             {/* Credit Card Name Badge */}
             {(type === 'card') && item.cardName && (
                <span 
                    className="text-[10px] px-1.5 py-0.5 rounded uppercase text-white font-bold"
                    style={{ 
                        backgroundColor: 
                            item.cardName === 'Azul Itaú MC' ? '#003087' :
                            item.cardName === 'Itaú Visa Platinum' ? '#FF6600' :
                            item.cardName === 'Bradesco Visa Platinum' ? '#333333' :
                            item.cardName === 'Nubank' ? '#8A05BE' :
                            item.cardName === 'Carrefour' ? '#00AEEF' :
                            item.cardName === 'Porto Bank' ? '#0055A4' : '#f59e0b'
                    }}
                >
                    {item.cardName}
                </span>
            )}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{item.date ? new Date(item.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'Sem data'}</div>
    </div>
    <div className="flex items-center gap-4">
        <span className="font-bold text-slate-700 dark:text-slate-200">R$ {item.amount}</span>
        <button onClick={() => onDelete(type === 'invest' ? 'investment' : type, item.id)} className="text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-colors">
            <Trash2 size={16} />
        </button>
    </div>
  </div>
);
