import React, { useState } from 'react';
import { Sparkles, Brain, History, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const EXAMPLES = [
  {
    tag: "Operating Systems",
    label: "OS - Deadlocks",
    text: "Operating Systems - Deadlocks: Explain the 4 necessary conditions for deadlock (mutual exclusion, hold & wait, no preemption, circular wait), deadlock prevention vs. avoidance, and the banker's algorithm."
  },
  {
    tag: "Web Development",
    label: "JS - Promises & Async",
    text: "JavaScript - Promises and Async/Await: Explain the JavaScript event loop, microtask vs. macrotask queue, promise states (pending, fulfilled, rejected), and how async/await works under the hood."
  },
  {
    tag: "Data Structures",
    label: "Binary Search Trees",
    text: "Data Structures - Binary Search Trees: Explain BST properties, insertion and deletion operations, traversal methods (in-order, pre-order, post-order), and the difference between BST and AVL trees."
  }
];

export default function LandingPage({ onGenerate, onToggleHistory, hasHistory }) {
  const [text, setText] = useState('');
  const maxChars = 8000;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim().length === 0) return;
    onGenerate(text);
  };

  const handleExampleClick = (exampleText) => {
    setText(exampleText);
  };

  const isInputEmpty = text.trim().length === 0;

  return (
    <div className="max-w-4xl mx-auto w-full px-4 py-8 md:py-16 space-y-12 animate-fade-in">
      
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
        >
          <Sparkles size={12} className="animate-pulse" />
          <span>Next-Gen AI Learning Companion</span>
        </motion.div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold font-display tracking-tight text-slate-800 dark:text-slate-100 max-w-2xl mx-auto leading-[1.1]">
          Turn your notes into <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-300">Study Guides</span> in seconds.
        </h1>
        
        <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto font-medium">
          Paste your study topics, textbook excerpts, or rough notes. Our AI constructs instant summaries, interactive 3D flashcards, and customized quizzes.
        </p>
      </div>

      {/* Main Form Area */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="glass rounded-3xl p-6 md:p-8 shadow-xl border border-slate-200/60 dark:border-slate-800/60"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <label
              htmlFor="study-notes"
              className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
            >
              <Brain size={16} className="text-indigo-500" />
              <span>Enter Study Topic or Notes</span>
            </label>
            
            {hasHistory && (
              <button
                type="button"
                onClick={onToggleHistory}
                className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors focus-ring rounded px-1 cursor-pointer"
                aria-label="Open study history sidebar"
              >
                <History size={14} />
                <span>View History</span>
              </button>
            )}
          </div>

          <div className="relative">
            <textarea
              id="study-notes"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, maxChars))}
              placeholder="e.g. Operating Systems - Deadlocks, or paste a section of your textbook notes here..."
              rows={8}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4.5 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus-ring text-base leading-relaxed resize-y transition-shadow shadow-xs"
              maxLength={maxChars}
              aria-describedby="char-count"
            />
            
            {/* Character Counter */}
            <div
              id="char-count"
              className={`absolute bottom-3 right-4 text-xs font-semibold ${
                text.length >= maxChars - 500
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {text.length.toLocaleString()} / {maxChars.toLocaleString()}
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isInputEmpty}
            className={`w-full py-4.5 px-6 rounded-2xl font-bold text-base transition-all focus-ring flex items-center justify-center gap-2 shadow-lg ${
              isInputEmpty
                ? 'bg-slate-200 dark:bg-slate-800/80 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none'
                : 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer shadow-indigo-600/10 dark:shadow-none hover:translate-y-[-1px]'
            }`}
            aria-label="Generate study guide from notes"
          >
            <span>Create Study Session</span>
            <ArrowRight size={18} />
          </button>
        </form>
      </motion.div>

      {/* Examples Grid */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-center text-slate-400 dark:text-slate-500">
          Or Select a Sample Study Guide
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EXAMPLES.map((example, idx) => (
            <button
              key={idx}
              onClick={() => handleExampleClick(example.text)}
              className="text-left p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 hover:border-indigo-400 dark:border-slate-800 dark:hover:border-indigo-800/60 shadow-xs hover:shadow-md transition-all focus-ring cursor-pointer flex flex-col justify-between h-36"
              aria-label={`Use sample topic: ${example.label}`}
            >
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {example.tag}
                </span>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  {example.label}
                </h3>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                {example.text}
              </p>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
