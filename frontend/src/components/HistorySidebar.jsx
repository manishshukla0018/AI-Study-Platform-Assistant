import React from 'react';
import { X, Trash2, Calendar, BookOpen, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HistorySidebar({
  isOpen,
  onClose,
  history,
  onSelectSession,
  onDeleteSession,
  currentSessionId
}) {
  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop for mobile */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          />

          {/* Sidebar Drawer */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 left-0 bottom-0 w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl lg:shadow-none"
            aria-label="Study session history"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
                <Clock size={20} className="stroke-[2.5]" />
                <h2 className="font-bold text-lg font-display text-slate-800 dark:text-slate-100">Study History</h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-ring cursor-pointer"
                aria-label="Close history sidebar"
              >
                <X size={18} />
              </button>
            </div>

            {/* List Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">No history yet</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] mx-auto">
                      Generate study materials to build your personalized log.
                    </p>
                  </div>
                </div>
              ) : (
                history.map((session) => {
                  const isActive = currentSessionId === session.id;
                  return (
                    <div
                      key={session.id}
                      className={`group relative flex items-start justify-between p-3.5 rounded-2xl border transition-all ${
                        isActive
                          ? 'bg-indigo-50/70 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-800/40 text-indigo-900 dark:text-indigo-100'
                          : 'bg-slate-50 border-slate-100 hover:border-slate-200 dark:bg-slate-900/50 dark:border-slate-800/40 dark:hover:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <button
                        onClick={() => {
                          onSelectSession(session.id);
                          onClose(); // close on selection in mobile
                        }}
                        className="flex-1 text-left focus-ring rounded-lg cursor-pointer"
                        aria-label={`Load session: ${session.title}`}
                      >
                        <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {session.title}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-medium">
                          <Calendar size={10} />
                          <span>{formatDate(session.date)}</span>
                        </div>
                      </button>

                      {/* Delete button */}
                      <button
                        onClick={() => onDeleteSession(session.id)}
                        className="ml-2 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700/50 focus-ring opacity-100 lg:opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                        aria-label={`Delete ${session.title} session`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
