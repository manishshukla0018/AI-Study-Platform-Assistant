import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, StopCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LOADING_STEPS = [
  "Analyzing your notes...",
  "Synthesizing key definitions...",
  "Generating interactive flashcards...",
  "Formulating quiz questions...",
  "Formatting study structures...",
  "Polishing final package..."
];

export default function LoadingSkeleton({ onCancel }) {
  const [currentStep, setCurrentStep] = useState(0);

  // Cycle through loading steps to show progress
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev + 1) % LOADING_STEPS.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Loading Banner */}
      <div className="glass rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-slate-200/50 dark:border-slate-800/50">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 dark:bg-indigo-400/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-indigo-600 dark:bg-indigo-400 flex items-center justify-center text-[10px] text-white">
              <Sparkles className="w-2.5 h-2.5 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          </div>
          <div className="text-left">
            <h2 className="text-lg md:text-xl font-bold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2">
              Generating Study Guide
            </h2>
            <div className="h-5 overflow-hidden text-sm text-indigo-600 dark:text-indigo-400 font-medium">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -15, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {LOADING_STEPS[currentStep]}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Cancel Button */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 hover:text-rose-700 focus-ring cursor-pointer select-none font-medium transition-colors text-sm w-full md:w-auto justify-center"
            aria-label="Cancel study guide generation"
          >
            <StopCircle size={18} />
            <span>Cancel Request</span>
          </button>
        )}
      </div>

      {/* Skeletons */}
      <div className="space-y-6">
        {/* Title & Summary Skeleton */}
        <div className="bg-white dark:bg-slate-900/60 rounded-3xl p-6 md:p-8 space-y-6 border border-slate-100 dark:border-slate-800/40 shadow-md">
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3 animate-pulse-slow"></div>
          <div className="space-y-3">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-full animate-pulse-slow"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-11/12 animate-pulse-slow"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-4/5 animate-pulse-slow"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-9/12 animate-pulse-slow"></div>
          </div>
        </div>

        {/* Card and Tabs Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Content Area Skeleton */}
          <div className="md:col-span-2 bg-white dark:bg-slate-900/60 rounded-3xl p-6 md:p-8 border border-slate-100 dark:border-slate-800/40 shadow-md h-96 flex flex-col justify-between">
            <div className="space-y-4 w-full">
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-2/3 animate-pulse-slow"></div>
              <div className="h-24 bg-slate-100 dark:bg-slate-800/40 rounded-2xl w-full animate-pulse-slow"></div>
            </div>
            <div className="flex justify-between items-center w-full">
              <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-24 animate-pulse-slow"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-16 animate-pulse-slow"></div>
              <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-24 animate-pulse-slow"></div>
            </div>
          </div>

          {/* Quick Stats Skeleton */}
          <div className="bg-white dark:bg-slate-900/60 rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-md space-y-6">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/2 animate-pulse-slow"></div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3 animate-pulse-slow"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4 animate-pulse-slow"></div>
              </div>
              <div className="flex justify-between items-center">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3 animate-pulse-slow"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4 animate-pulse-slow"></div>
              </div>
              <div className="h-1 bg-slate-200 dark:bg-slate-800 rounded-full w-full"></div>
              <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-full animate-pulse-slow"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
