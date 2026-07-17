import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import ResultPage from './pages/ResultPage';
import LoadingSkeleton from './components/LoadingSkeleton';
import HistorySidebar from './components/HistorySidebar';
import ThemeToggle from './components/ThemeToggle';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useGenerateStudy } from './hooks/useGenerateStudy';
import { Brain, History, AlertTriangle, RefreshCw, Home, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  // Theme management
  const [theme, setTheme] = useLocalStorage('theme', 'dark');

  // History state: saves generated guides
  const [history, setHistory] = useLocalStorage('study-assistant-history', []);
  const [activeSession, setActiveSession] = useState(null);
  
  // Track input text for error retry capability
  const [lastInputText, setLastInputText] = useState('');
  
  // History Sidebar layout toggle
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // AI query hook integration
  const { status, error, data, generate, cancel, reset } = useGenerateStudy();

  // Apply dark mode styling to document html element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  // Synchronise successful generation outputs into history log
  useEffect(() => {
    if (status === 'success' && data) {
      const newSessionId = crypto.randomUUID ? crypto.randomUUID() : `session-${Date.now()}`;
      const newSession = {
        id: newSessionId,
        title: data.title || 'Untitled Study Guide',
        date: new Date().toISOString(),
        data: data,
        inputText: lastInputText
      };
      
      setHistory(prev => [newSession, ...prev]);
      setActiveSession(newSession);
    }
  }, [status, data]);

  // Generate handlers
  const handleGenerate = (text) => {
    setLastInputText(text);
    generate(text);
  };

  const handleRetry = () => {
    if (lastInputText) {
      generate(lastInputText);
    }
  };

  // Restore past session
  const handleSelectSession = (sessionId) => {
    const session = history.find(s => s.id === sessionId);
    if (session) {
      setActiveSession(session);
      setLastInputText(session.inputText);
      reset(); // reset any ongoing generation state
    }
  };

  // Delete past session
  const handleDeleteSession = (sessionId) => {
    setHistory(prev => prev.filter(s => s.id !== sessionId));
    if (activeSession && activeSession.id === sessionId) {
      setActiveSession(null);
    }
  };

  const handleBackToDashboard = () => {
    setActiveSession(null);
    reset();
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      
      {/* Header bar */}
      <header className="sticky top-0 z-30 w-full glass dark:bg-slate-950/80 border-b border-slate-200/50 dark:border-slate-800/50 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={handleBackToDashboard}
            className="flex items-center gap-2 px-1 focus-ring rounded-lg cursor-pointer text-left"
            aria-label="ScribbleMind Home"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/10 dark:shadow-none">
              <Brain size={20} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="font-extrabold text-base font-display tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-1">
                ScribbleMind
                <Sparkles size={12} className="text-indigo-600 dark:text-indigo-400 fill-indigo-600/10" />
              </span>
            </div>
          </button>

          {/* Action Row */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus-ring cursor-pointer"
              aria-label="Open session history sidebar"
            >
              <History size={18} />
              {history.length > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-indigo-600 dark:bg-indigo-400 border border-white dark:border-slate-950 rounded-full" />
              )}
            </button>
            
            <ThemeToggle theme={theme} setTheme={setTheme} />
          </div>
        </div>
      </header>

      {/* Main content Area */}
      <main className="flex-1 flex flex-col justify-center py-6 px-4">
        <AnimatePresence mode="wait">
          {/* Loading state overlay */}
          {status === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <LoadingSkeleton onCancel={cancel} />
            </motion.div>
          )}

          {/* Error state overlay */}
          {status === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-md mx-auto w-full glass rounded-3xl p-8 border border-rose-200/50 dark:border-rose-950/20 shadow-xl text-center space-y-6"
            >
              <div className="mx-auto w-16 h-16 rounded-full bg-rose-500/10 dark:bg-rose-400/10 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <AlertTriangle size={32} />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Generation Failed</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {error}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleRetry}
                  className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-semibold text-sm transition-colors focus-ring flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10 dark:shadow-none"
                  aria-label="Retry generating study guide"
                >
                  <RefreshCw size={15} />
                  <span>Retry Request</span>
                </button>

                <button
                  onClick={handleBackToDashboard}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900/50 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus-ring flex items-center justify-center gap-1.5 cursor-pointer"
                  aria-label="Return to home dashboard"
                >
                  <Home size={15} />
                  <span>Go Home</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* Active study material viewing state */}
          {status !== 'loading' && status !== 'error' && activeSession && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <ResultPage data={activeSession.data} onBack={handleBackToDashboard} />
            </motion.div>
          )}

          {/* Default landing dashboard */}
          {status !== 'loading' && status !== 'error' && !activeSession && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <LandingPage
                onGenerate={handleGenerate}
                onToggleHistory={() => setIsSidebarOpen(true)}
                hasHistory={history.length > 0}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Sidebar Panel */}
      <HistorySidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        history={history}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        currentSessionId={activeSession?.id}
      />

      {/* Footer bar */}
      <footer className="py-6 border-t border-slate-200/40 dark:border-slate-900 text-center text-xs text-slate-400 dark:text-slate-600 font-medium">
        &copy; {new Date().getFullYear()} ScribbleMind AI. Built with React 19, Vite, and Groq API.
      </footer>

    </div>
  );
}
