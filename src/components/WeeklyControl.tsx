
import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Plus, Trash2, Calendar, CreditCard, AlertTriangle, AlertCircle, CheckCircle, DollarSign } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export const WeeklyControl = () => {
  const { state, totals, addWeeklySpend, deleteItem, updateWeeklyNote, toggleWeeks } = useFinance();
  
  // Logic: Remaining Monthly / Number of Weeks
  const weeklyBudget = useMemo(() => {
    return totals.remainingMonthly > 0 
      ? totals.remainingMonthly / state.numberOfWeeks 
      : 0;
  }, [totals.remainingMonthly, state.numberOfWeeks]);

  const getTodayStr = () => {
    const d = new Date();
    return d.toLocaleDateString('en-CA'); // YYYY-MM-DD
  };

  const [formData, setFormData] = useState({ 
    weekIndex: 0, 
    amount: '', 
    description: '', 
    date: getTodayStr(), 
    method: 'pix',
    cardName: ''
  });

  const handleAddSpend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount) return;
    
    // Use the selected date or today if empty
    // FIX: Add T12:00:00 to prevent timezone shift
    const dateValue = formData.date ? formData.date : getTodayStr();
    const entryDate = new Date(dateValue + 'T12:00:00').toISOString();

    addWeeklySpend({
      weekIndex: formData.weekIndex,
      amount: parseFloat(formData.amount),
      category: formData.description,
      date: entryDate,
      paymentMethod: formData.method as any,
      cardName: formData.method === 'credit' ? formData.cardName : undefined
    });
    setFormData(prev => ({ ...prev, amount: '', description: '', date: getTodayStr(), cardName: '' }));
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-indigo-600 dark:bg-indigo-700 text-white p-6 rounded-2xl shadow-lg">
        <div>
            <h2 className="text-2xl font-bold mb-1">Planejamento Semanal</h2>
            <p className="opacity-80 text-sm">Distribuição automática do restante R$ {totals.remainingMonthly.toLocaleString('pt-BR')}</p>
        </div>
        <div className="flex items-center gap-4 mt-4 md:mt-0">
            <div className="text-right mr-4">
                <div className="text-xs opacity-75 uppercase tracking-wide">Orçamento por Semana</div>
                <div className="text-3xl font-bold">R$ {weeklyBudget.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</div>
            </div>
            <button 
                onClick={toggleWeeks}
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
                Mudar para {state.numberOfWeeks === 4 ? '5 Semanas' : '4 Semanas'}
            </button>
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-500" /> Registrar Gasto Semanal
        </h3>
        <form onSubmit={handleAddSpend} className="grid grid-cols-1 md:grid-cols-6 gap-4">
             <div className="relative">
                <select 
                    className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white appearance-none"
                    value={formData.weekIndex}
                    onChange={e => setFormData({...formData, weekIndex: parseInt(e.target.value)})}
                >
                    {Array.from({ length: state.numberOfWeeks }).map((_, i) => (
                        <option key={i} value={i}>Semana {i + 1}</option>
                    ))}
                </select>
            </div>
            <div className="md:col-span-2 relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <AlertCircle size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Descrição / Destino" 
                className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white placeholder-slate-400"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
            
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Calendar size={18} />
              </div>
              <input 
                type="date" 
                className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>

            <div className="md:col-span-1 relative">
                <select
                    className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white appearance-none"
                    value={formData.method}
                    onChange={e => setFormData({...formData, method: e.target.value})}
                >
                    <option value="pix">Pix</option>
                    <option value="debit">Débito</option>
                    <option value="cash">Dinheiro</option>
                    <option value="credit">Crédito</option>
                </select>
            </div>

            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                {formData.method === 'credit' ? <CreditCard size={18} /> : <DollarSign size={18} />}
              </div>
              {formData.method === 'credit' ? (
                  <select 
                    className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white appearance-none"
                    value={formData.cardName}
                    onChange={e => setFormData({...formData, cardName: e.target.value})}
                    required
                  >
                    <option value="">Cartão</option>
                    <option value="Azul Itaú MC">Azul Itaú MC</option>
                    <option value="Itaú Visa Platinum">Itaú Visa Platinum</option>
                    <option value="Bradesco Visa Platinum">Bradesco Visa Platinum</option>
                    <option value="Nubank">Nubank</option>
                    <option value="Carrefour">Carrefour</option>
                    <option value="Porto Bank">Porto Bank</option>
                  </select>
              ) : (
                  <input 
                  type="number" 
                  placeholder="Valor" 
                  className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white placeholder-slate-400"
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})}
                />
              )}
            </div>

            {formData.method === 'credit' && (
               <div className="relative">
                 <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                   <DollarSign size={18} />
                 </div>
                 <input 
                  type="number" 
                  placeholder="Valor" 
                  className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white placeholder-slate-400"
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})}
                />
              </div>
            )}

            <button className="bg-indigo-600 dark:bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-all md:col-span-1 h-full min-h-[48px] shadow-sm hover:shadow-md active:scale-[0.98]">
                Adicionar
            </button>
        </form>
      </div>

      {/* Week Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {Array.from({ length: state.numberOfWeeks }).map((_, idx) => (
            <WeekCard 
                key={idx} 
                weekIndex={idx} 
                budget={weeklyBudget} 
                spends={state.weeklySpends.filter(s => s.weekIndex === idx)}
                note={state.weeklyNotes.find(n => n.weekIndex === idx)?.note || ''}
                onUpdateNote={updateWeeklyNote}
                onDelete={deleteItem}
            />
        ))}
      </div>
    </div>
  );
};

// Individual Week Component
const WeekCard = ({ weekIndex, budget, spends, note, onUpdateNote, onDelete }: any) => {
    const totalSpent = spends.reduce((acc: number, curr: any) => acc + curr.amount, 0);
    const remaining = budget - totalSpent;
    const progress = Math.min((totalSpent / budget) * 100, 100);

    // Alert Logic
    const getStatus = () => {
        if (remaining < 0) return { 
            type: 'danger', 
            icon: AlertCircle, 
            text: 'Orçamento Excedido!', 
            color: 'text-red-600 dark:text-red-400', 
            bg: 'bg-red-50 dark:bg-red-900/20', 
            border: 'border-red-200 dark:border-red-800' 
        };
        if (remaining <= 20) return { 
            type: 'warning', 
            icon: AlertTriangle, 
            text: 'Atenção: Limite Próximo (< R$ 20)', 
            color: 'text-amber-600 dark:text-amber-400', 
            bg: 'bg-amber-50 dark:bg-amber-900/20', 
            border: 'border-amber-200 dark:border-amber-800' 
        };
        return { 
            type: 'success', 
            icon: CheckCircle, 
            text: 'Economia Garantida', 
            color: 'text-emerald-600 dark:text-emerald-400', 
            bg: 'bg-emerald-50 dark:bg-emerald-900/20', 
            border: 'border-emerald-200 dark:border-emerald-800' 
        };
    };

    const status = getStatus();
    const StatusIcon = status.icon;

    // --- Prepare Data for Chart ---
    
    // 1. Group totals by specific criteria
    const breakdown = spends.reduce((acc: any, curr: any) => {
        let key = curr.paymentMethod;
        
        // Check for specific banks if it is credit
        if (curr.paymentMethod === 'credit') {
            const cardName = (curr.cardName || '').toLowerCase();
            if (cardName.includes('azul ita')) key = 'credit_azul_itau';
            else if (cardName.includes('itaú visa') || cardName.includes('itau visa')) key = 'credit_itau_visa';
            else if (cardName.includes('bradesco')) key = 'credit_bradesco';
            else if (cardName.includes('nubank')) key = 'credit_nubank';
            else if (cardName.includes('carrefour')) key = 'credit_carrefour';
            else if (cardName.includes('porto bank')) key = 'credit_porto';
            else key = 'credit_other';
        }
        
        acc[key] = (acc[key] || 0) + curr.amount;
        return acc;
    }, {});

    // 2. Map to chart data with colors
    const chartData = [
        { name: 'Pix', value: breakdown['pix'] || 0, color: '#14b8a6' },
        { name: 'Débito', value: breakdown['debit'] || 0, color: '#3b82f6' },
        { name: 'Dinheiro', value: breakdown['cash'] || 0, color: '#64748b' },
        { name: 'Azul Itaú', value: breakdown['credit_azul_itau'] || 0, color: '#003087' },
        { name: 'Itaú Visa', value: breakdown['credit_itau_visa'] || 0, color: '#FF6600' },
        { name: 'Bradesco', value: breakdown['credit_bradesco'] || 0, color: '#333333' },
        { name: 'Nubank', value: breakdown['credit_nubank'] || 0, color: '#8A05BE' },
        { name: 'Carrefour', value: breakdown['credit_carrefour'] || 0, color: '#00AEEF' },
        { name: 'Porto Bank', value: breakdown['credit_porto'] || 0, color: '#0055A4' },
        { name: 'Outros', value: breakdown['credit_other'] || 0, color: '#f59e0b' },
        { name: 'Economia', value: Math.max(0, remaining), color: '#10b981' }
    ].filter(d => d.value > 0);

    return (
        <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-sm border ${status.border} dark:border-slate-700 overflow-hidden flex flex-col h-full transition-colors duration-300`}>
            {/* Header with Status Color */}
            <div className={`p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center ${status.bg}`}>
                <h4 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" /> Semana {weekIndex + 1}
                </h4>
                <div className={`flex items-center gap-2 text-sm font-bold ${status.color}`}>
                    <StatusIcon size={16} />
                    {status.text}
                </div>
            </div>

            <div className="p-6 flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left: List & Input */}
                <div className="space-y-4">
                     {/* Remaining Badge */}
                     <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Saldo Atual</span>
                        <span className={`text-lg font-bold ${remaining < 0 ? 'text-red-500' : 'text-slate-800 dark:text-white'}`}>
                            R$ {remaining.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 mb-4">
                        <div 
                            className={`h-2.5 rounded-full ${remaining < 0 ? 'bg-red-500' : remaining <= 20 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${progress > 100 ? 100 : progress}%` }}
                        ></div>
                    </div>

                    <div className="space-y-2 max-h-40 overflow-y-auto">
                        {spends.length === 0 && <p className="text-xs text-slate-400 italic">Nenhum gasto registrado.</p>}
                        {spends.map((s: any) => (
                            <div key={s.id} className="flex justify-between text-sm group">
                                <div>
                                    <span className="text-slate-600 dark:text-slate-300 truncate max-w-[120px] block" title={s.category}>
                                        {s.category}
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                        {s.date ? new Date(s.date).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : ''}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-slate-800 dark:text-white">R$ {s.amount}</span>
                                    {s.paymentMethod === 'credit' && (
                                        <span 
                                            className="text-[10px] px-1 rounded text-white font-bold"
                                            style={{ 
                                                backgroundColor: 
                                                    s.cardName === 'Azul Itaú MC' ? '#003087' :
                                                    s.cardName === 'Itaú Visa Platinum' ? '#FF6600' :
                                                    s.cardName === 'Bradesco Visa Platinum' ? '#333333' :
                                                    s.cardName === 'Nubank' ? '#8A05BE' :
                                                    s.cardName === 'Carrefour' ? '#00AEEF' :
                                                    s.cardName === 'Porto Bank' ? '#0055A4' : '#f59e0b'
                                            }}
                                        >
                                            {s.cardName}
                                        </span>
                                    )}
                                    <button onClick={() => onDelete('weekly', s.id)} className="opacity-0 group-hover:opacity-100 text-red-400">
                                        <Trash2 size={12}/>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                     <textarea 
                        className="w-full text-xs p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-100 dark:border-yellow-900/30 rounded-md text-slate-600 dark:text-yellow-100 focus:outline-none resize-none h-20 placeholder-yellow-700/50 dark:placeholder-yellow-100/30"
                        placeholder="Anotações da semana..."
                        value={note}
                        onChange={(e) => onUpdateNote(weekIndex, e.target.value)}
                    />
                </div>

                {/* Right: Chart & Methods */}
                <div className="flex flex-col items-center justify-center relative">
                    {/* Increased container size from h-32 to h-48 to prevent clipping */}
                    <div className="h-48 w-full relative">
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    innerRadius={50}
                                    outerRadius={70}
                                    paddingAngle={3}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                     contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                                     itemStyle={{ color: '#fff' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 pointer-events-none">
                            <span className="text-[10px] uppercase">Gasto</span>
                            <span className="text-xl font-bold text-slate-800 dark:text-white">{Math.round(progress)}%</span>
                        </div>
                    </div>

                    <div className="w-full mt-2 space-y-1 px-4">
                        {chartData.map((d) => (
                            <div key={d.name} className="flex justify-between text-xs text-slate-500 dark:text-slate-400 items-center">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></div>
                                    <span className={d.name === 'Economia' ? 'font-bold text-emerald-600 dark:text-emerald-400' : ''}>{d.name}</span>
                                </div>
                                <span className={d.name === 'Economia' ? 'font-bold text-emerald-600 dark:text-emerald-400' : ''}>R$ {d.value.toLocaleString('pt-BR')}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
