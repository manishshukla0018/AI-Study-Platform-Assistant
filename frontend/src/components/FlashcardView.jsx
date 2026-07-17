import React, { useEffect } from 'react';
import { useFlashcards } from '../hooks/useFlashcards';
import { ArrowLeft, ArrowRight, Shuffle, RotateCcw, HelpCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FlashcardView({ flashcards }) {
  const {
    cards,
    currentCard,
    currentIndex,
    totalCards,
    isFlipped,
    flipCard,
    nextCard,
    prevCard,
    shuffleCards,
    restart
  } = useFlashcards(flashcards);

  // Set up keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check if user is typing in an input or textarea
      const activeEl = document.activeElement;
      if (
        activeEl && 
        (activeEl.tagName === 'INPUT' || 
         activeEl.tagName === 'TEXTAREA' || 
         activeEl.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault(); // prevent scrolling
        flipCard();
      } else if (e.code === 'ArrowRight') {
        nextCard();
      } else if (e.code === 'ArrowLeft') {
        prevCard();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flipCard, nextCard, prevCard]);

  if (totalCards === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 text-slate-500">
        <AlertCircle size={32} className="text-slate-400 mb-2" />
        <p className="font-medium text-sm">No flashcards available.</p>
      </div>
    );
  }

  // Calculate progress percentage
  const progressPercent = ((currentIndex + 1) / totalCards) * 100;

  return (
    <div className="max-w-xl mx-auto w-full space-y-6 animate-fade-in">
      
      {/* Keyboard Controls Tip (Desktop) */}
      <div className="hidden sm:flex items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 font-sans border border-slate-300/40 dark:border-slate-700">Space</kbd> Flip</span>
        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 font-sans border border-slate-300/40 dark:border-slate-700">←</kbd> Prev</span>
        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 font-sans border border-slate-300/40 dark:border-slate-700">→</kbd> Next</span>
      </div>

      {/* 3D Flashcard Container */}
      <div className="perspective-1000 w-full h-[320px] md:h-[360px] cursor-pointer focus-ring rounded-3xl"
           onClick={flipCard}
           tabIndex={0}
           onKeyDown={(e) => e.key === 'Enter' && flipCard()}
           role="button"
           aria-label={`Flashcard ${currentIndex + 1} of ${totalCards}. Question: ${currentCard?.question}. Press Space or click to flip.`}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full h-full transform-style-3d relative rounded-3xl"
        >
          {/* Card Front (Question) */}
          <div className="absolute inset-0 backface-hidden glass dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl shadow-xl flex flex-col justify-between p-8 overflow-y-auto">
            {/* Top Indicator */}
            <div className="flex justify-between items-center text-slate-400 dark:text-slate-500 text-xs font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <HelpCircle size={14} className="text-indigo-500" />
                <span>Question</span>
              </span>
              <span>{currentIndex + 1} / {totalCards}</span>
            </div>

            {/* Question Text */}
            <div className="flex-1 flex items-center justify-center py-4">
              <h3 className="text-xl md:text-2xl font-bold font-display text-center text-slate-800 dark:text-slate-100 leading-snug max-w-sm">
                {currentCard?.question}
              </h3>
            </div>

            {/* Hint footer */}
            <p className="text-center text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              Click or press Space to reveal answer
            </p>
          </div>

          {/* Card Back (Answer) - initially rotated 180deg */}
          <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-3xl shadow-xl flex flex-col justify-between p-8 overflow-y-auto rotate-y-180">
            {/* Top Indicator */}
            <div className="flex justify-between items-center text-indigo-200 text-xs font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <HelpCircle size={14} className="text-indigo-200" />
                <span>Answer</span>
              </span>
              <span>{currentIndex + 1} / {totalCards}</span>
            </div>

            {/* Answer Text */}
            <div className="flex-1 flex items-center justify-center py-4">
              <p className="text-lg md:text-xl font-medium text-center text-indigo-50 leading-relaxed max-w-sm">
                {currentCard?.answer}
              </p>
            </div>

            {/* Hint footer */}
            <p className="text-center text-xs text-indigo-200 font-medium">
              Click or press Space to view question
            </p>
          </div>
        </motion.div>
      </div>

      {/* Progress Bar & Indicators */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-medium px-1">
          <span>Progress</span>
          <span>{Math.round(progressPercent)}% Completed</span>
        </div>
        <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-indigo-600 dark:bg-indigo-400 rounded-full"
          />
        </div>
      </div>

      {/* Controls Panel */}
      <div className="flex justify-between items-center pt-2">
        <div className="flex gap-2">
          {/* Shuffle button */}
          <button
            onClick={shuffleCards}
            className="p-3 rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors focus-ring cursor-pointer"
            aria-label="Shuffle flashcards"
            title="Shuffle cards"
          >
            <Shuffle size={18} />
          </button>
          
          {/* Restart button */}
          <button
            onClick={restart}
            className="p-3 rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors focus-ring cursor-pointer"
            aria-label="Reset flashcards to original order"
            title="Restart deck"
          >
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="flex gap-3">
          {/* Previous Card button */}
          <button
            onClick={prevCard}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm transition-colors focus-ring cursor-pointer"
            aria-label="Go to previous card"
          >
            <ArrowLeft size={16} />
            <span>Prev</span>
          </button>

          {/* Next Card button */}
          <button
            onClick={nextCard}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors focus-ring cursor-pointer"
            aria-label="Go to next card"
          >
            <span>Next</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
