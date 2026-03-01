import React, { useState, useEffect } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { MonthlySummary } from './components/MonthlySummary';
import { WeeklyControl } from './components/WeeklyControl';
import { LayoutDashboard, CalendarDays, Printer, Settings, Moon, Sun, Menu, X } from 'lucide-react';

// Wrapper component to provide context to the AppContent
const App = () => {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
};

const AppContent = () => {
  const [view, setView] = useState<'monthly' | 'weekly'>('monthly');
  const [darkMode, setDarkMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { resetMonth } = useFinance();

  // Dark Mode Logic
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row transition-colors duration-300">
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-slate-900 text-white no-print">
        <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          Vibe Finance
        </h1>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 dark:bg-slate-950 text-white flex flex-col no-print border-r border-slate-800 transition-transform duration-300 transform
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:transform-none
      `}>
        <div className="p-6 border-b border-slate-800 hidden md:block">
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Vibe Finance
          </h1>
          <p className="text-xs text-slate-400 mt-1">Controle Financeiro Inteligente</p>
        </div>
        
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          <button 
            onClick={() => { setView('monthly'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${view === 'monthly' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard size={18} />
            <span className="font-medium">Visão Mensal</span>
          </button>
          
          <button 
            onClick={() => { setView('weekly'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${view === 'weekly' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <CalendarDays size={18} />
            <span className="font-medium">Controle Semanal</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4 bg-slate-900 dark:bg-slate-950">
           <button onClick={resetMonth} className="w-full flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors text-sm">
             <Settings size={16} /> Resetar Mês
           </button>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto scroll-smooth bg-slate-50 dark:bg-slate-950">
        {/* Top Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 md:px-8 py-4 flex justify-between items-center no-print sticky top-0 z-10 transition-colors duration-300">
          <h2 className="text-lg md:text-xl font-bold text-slate-800 dark:text-white truncate mr-2">
            {view === 'monthly' ? 'Dashboard' : 'Acompanhamento Semanal'}
          </h2>
          <div className="flex items-center gap-1 md:gap-3">
             <button 
                onClick={() => setDarkMode(!darkMode)} 
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition-colors" 
                title={darkMode ? "Modo Claro" : "Modo Escuro"}
             >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>
             <button onClick={handlePrint} className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Exportar PDF">
                <Printer size={20} />
             </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 md:p-8">
          {view === 'monthly' && <MonthlySummary />}
          {view === 'weekly' && <WeeklyControl />}
        </div>
        
        {/* Print Only Footer */}
        <div className="hidden print-only text-center mt-10 text-slate-400 text-sm">
          Gerado por Vibe Finance
        </div>
      </main>
    </div>
  );
};

export default App;
