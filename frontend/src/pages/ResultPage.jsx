import React, { useState } from 'react';
import FlashcardView from '../components/FlashcardView';
import QuizView from '../components/QuizView';
import { FileText, Layers, CheckSquare, ChevronLeft, Calendar, Brain, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ResultPage({ data, onBack }) {
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'flashcards' | 'quiz'

  // Safety fallbacks
  const { title = "Study Guide", summary = "", flashcards = [], quiz = [] } = data || {};

  // Formatter to render paragraph strings and lists cleanly
  const renderFormattedSummary = (text) => {
    if (!text) return null;
    
    // Split text by newlines and render lines
    const lines = text.split('\n');
    return (
      <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed text-base">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return null;

          // Check if line looks like a bullet point (starts with *, -, or bullet code)
          if (trimmed.startsWith('*') || trimmed.startsWith('-') || trimmed.startsWith('•')) {
            const content = trimmed.substring(1).trim();
            return (
              <ul key={idx} className="list-disc pl-5 my-2.5 space-y-1.5">
                <li className="pl-1 text-slate-700 dark:text-slate-300">{content}</li>
              </ul>
            );
          }

          // Check if line looks like HTML list items (e.g. <li> or <ul>)
          if (trimmed.startsWith('<li>')) {
            const content = trimmed.replace(/<\/?li>/g, '').trim();
            return (
              <ul key={idx} className="list-disc pl-5 my-1.5">
                <li className="pl-1 text-slate-700 dark:text-slate-300">{content}</li>
              </ul>
            );
          }

          // Normal paragraph
          return <p key={idx} className="font-normal">{trimmed.replace(/<[^>]*>/g, '')}</p>;
        })}
      </div>
    );
  };

  const tabs = [
    { id: 'summary', label: 'Summary', icon: FileText },
    { id: 'flashcards', label: 'Flashcards', icon: Layers, count: flashcards.length },
    { id: 'quiz', label: 'Quiz', icon: CheckSquare, count: quiz.length }
  ];

  return (
    <div className="max-w-4xl mx-auto w-full px-4 py-8 space-y-8 animate-fade-in">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors focus-ring rounded-lg cursor-pointer self-start"
          aria-label="Back to landing dashboard"
        >
          <ChevronLeft size={16} className="stroke-[2.5]" />
          <span>New Session</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">
          <Calendar size={12} />
          <span>Session Active</span>
        </div>
      </div>

      {/* Guide Title Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200/50 dark:border-slate-800/40 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Brain size={20} />
            <span className="text-xs font-bold uppercase tracking-wider">Study Material</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 leading-tight">
            {title}
          </h1>
        </div>

        {/* Mini Stats Card */}
        <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-6 w-full md:w-auto">
          <div className="text-center md:text-left">
            <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase">Flashcards</div>
            <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{flashcards.length}</div>
          </div>
          <div className="text-center md:text-left">
            <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase">Quiz Q's</div>
            <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{quiz.length}</div>
          </div>
        </div>
      </div>

      {/* Tab Switching Menu */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold text-sm transition-all focus-ring whitespace-nowrap cursor-pointer -mb-px ${
                isActive
                  ? 'border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
              aria-selected={isActive}
              role="tab"
              aria-controls={`${tab.id}-panel`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isActive 
                    ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Display Area */}
      <div className="py-2">
        <AnimatePresence mode="wait">
          {activeTab === 'summary' && (
            <motion.div
              key="summary"
              id="summary-panel"
              role="tabpanel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200/50 dark:border-slate-800/40 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-800/60">
                <FileText className="text-indigo-500" size={20} />
                <h2 className="text-lg md:text-xl font-bold font-display text-slate-800 dark:text-slate-100">
                  Concept Synthesis
                </h2>
              </div>
              
              {renderFormattedSummary(summary)}
            </motion.div>
          )}

          {activeTab === 'flashcards' && (
            <motion.div
              key="flashcards"
              id="flashcards-panel"
              role="tabpanel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <FlashcardView flashcards={flashcards} />
            </motion.div>
          )}

          {activeTab === 'quiz' && (
            <motion.div
              key="quiz"
              id="quiz-panel"
              role="tabpanel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <QuizView quiz={quiz} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
