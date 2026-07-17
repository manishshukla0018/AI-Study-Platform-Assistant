import React, { useEffect } from 'react';
import { useQuiz } from '../hooks/useQuiz';
import { CheckCircle2, XCircle, RotateCcw, AlertTriangle, ArrowRight, Trophy, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function QuizView({ quiz }) {
  const {
    questions,
    currentQuestion,
    currentIndex,
    totalQuestions,
    score,
    incorrectCount,
    isFinished,
    isQuestionAnswered,
    userAnswer,
    isRetryingIncorrect,
    selectOption,
    nextQuestion,
    retryIncorrect,
    resetQuiz
  } = useQuiz(quiz);

  // Keyboard navigation for selecting option (1-4) and advancing (Enter/Space)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
         activeEl.tagName === 'TEXTAREA' ||
         activeEl.isContentEditable)
      ) {
        return;
      }

      if (isFinished) return;

      // Map keys 1-4 to option indexes 0-3
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const optionIdx = parseInt(e.key, 10) - 1;
        if (optionIdx >= 0 && optionIdx < 4) {
          selectOption(optionIdx);
        }
      }

      // Space or Enter to proceed to next question once answered
      if ((e.code === 'Space' || e.code === 'Enter') && isQuestionAnswered) {
        e.preventDefault();
        nextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFinished, isQuestionAnswered, selectOption, nextQuestion]);

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 text-slate-500">
        <AlertTriangle size={32} className="text-amber-500 mb-2" />
        <p className="font-medium text-sm">No quiz questions available.</p>
      </div>
    );
  }

  // Calculate score percentage
  const percentage = Math.round((score / totalQuestions) * 100);

  // Render Finished State
  if (isFinished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto w-full glass rounded-3xl p-8 border border-slate-200/60 dark:border-slate-800/60 shadow-xl text-center space-y-6 animate-fade-in"
      >
        <div className="mx-auto w-20 h-20 rounded-full bg-indigo-500/10 dark:bg-indigo-400/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
          <Trophy size={40} className="animate-bounce" style={{ animationDuration: '2.5s' }} />
        </div>

        <div>
          <h3 className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">Quiz Completed!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
            {isRetryingIncorrect ? 'Incorrect Retry Session' : 'Standard Quiz Session'}
          </p>
        </div>

        {/* Score Ring */}
        <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="72"
              cy="72"
              r="60"
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="10"
              fill="transparent"
            />
            {/* Active circle */}
            <motion.circle
              cx="72"
              cy="72"
              r="60"
              className="stroke-indigo-600 dark:stroke-indigo-400"
              strokeWidth="10"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 60}
              initial={{ strokeDashoffset: 2 * Math.PI * 60 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 60 * (1 - score / totalQuestions) }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100">{score}/{totalQuestions}</span>
            <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-medium">{percentage}% Score</span>
          </div>
        </div>

        <div className="text-sm text-slate-600 dark:text-slate-300 font-medium px-4">
          {percentage >= 80 ? (
            <span className="text-emerald-600 dark:text-emerald-400">Excellent job! You have fully mastered this topic!</span>
          ) : percentage >= 50 ? (
            <span className="text-indigo-600 dark:text-indigo-400">Good try! A bit more review and you'll nail it.</span>
          ) : (
            <span className="text-rose-600 dark:text-rose-400">Keep studying! Try flipping the flashcards again.</span>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3 pt-2">
          {incorrectCount > 0 && (
            <button
              onClick={retryIncorrect}
              className="w-full py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-semibold text-sm transition-colors focus-ring flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/15 dark:shadow-none"
              aria-label={`Retry ${incorrectCount} incorrect questions only`}
            >
              <RotateCcw size={16} />
              <span>Retry Incorrect ({incorrectCount})</span>
            </button>
          )}

          <button
            onClick={resetQuiz}
            className="w-full py-3.5 px-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus-ring flex items-center justify-center gap-2 cursor-pointer"
            aria-label="Restart entire quiz"
          >
            <RotateCcw size={16} />
            <span>Restart Full Quiz</span>
          </button>
        </div>
      </motion.div>
    );
  }

  const optionKeys = ['1', '2', '3', '4'];

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6 animate-fade-in">
      {/* Keyboard Controls Tip (Desktop) */}
      <div className="hidden sm:flex items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 font-sans border border-slate-300/40 dark:border-slate-700">1-4</kbd> Choose option</span>
        {isQuestionAnswered && (
          <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 font-sans border border-slate-300/40 dark:border-slate-700">Enter / Space</kbd> Next</span>
        )}
      </div>

      <div className="glass rounded-3xl p-6 md:p-8 border border-slate-200/60 dark:border-slate-800/60 shadow-xl space-y-6">
        
        {/* Header Indicator */}
        <div className="flex justify-between items-center text-slate-400 dark:text-slate-500 text-xs font-semibold uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <HelpCircle size={14} className="text-indigo-500" />
            <span>Quiz Question</span>
          </span>
          <span>{currentIndex + 1} / {totalQuestions}</span>
        </div>

        {/* Question Text */}
        <h3 className="text-lg md:text-xl font-bold font-display text-slate-800 dark:text-slate-100 leading-snug">
          {currentQuestion?.question}
        </h3>

        {/* Options Stack */}
        <div className="space-y-3">
          {currentQuestion?.options.map((option, idx) => {
            const isCorrectOption = idx === currentQuestion.correctAnswer;
            const isSelectedOption = idx === userAnswer;
            
            let btnStyle = 'border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800/40 bg-slate-50/50 dark:bg-slate-900/40';
            let optionBadge = 'bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400';

            if (isQuestionAnswered) {
              if (isCorrectOption) {
                // Correct option (highlighted in emerald green)
                btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-300';
                optionBadge = 'bg-emerald-500 text-white';
              } else if (isSelectedOption) {
                // User picked this incorrect option (highlighted in rose red)
                btnStyle = 'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-300';
                optionBadge = 'bg-rose-500 text-white';
              } else {
                // Non-selected incorrect options (faded)
                btnStyle = 'border-slate-100 dark:border-slate-900 bg-slate-50/10 dark:bg-slate-900/10 text-slate-400 dark:text-slate-500 opacity-60';
                optionBadge = 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                onClick={() => selectOption(idx)}
                disabled={isQuestionAnswered}
                className={`w-full text-left p-4.5 rounded-2xl border-2 flex items-center justify-between transition-all focus-ring text-sm font-medium ${btnStyle} ${!isQuestionAnswered ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900' : 'cursor-default'}`}
                aria-label={`Option ${idx + 1}: ${option}. ${isQuestionAnswered ? (isCorrectOption ? 'Correct Answer' : (isSelectedOption ? 'Your Incorrect Selection' : '')) : ''}`}
              >
                <div className="flex items-center gap-3.5 pr-4">
                  <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${optionBadge}`}>
                    {optionKeys[idx]}
                  </span>
                  <span className="leading-relaxed">{option}</span>
                </div>
                
                {isQuestionAnswered && (
                  <div className="shrink-0 ml-2">
                    {isCorrectOption && <CheckCircle2 size={20} className="text-emerald-500 fill-emerald-500/10" />}
                    {!isCorrectOption && isSelectedOption && <XCircle size={20} className="text-rose-500 fill-rose-500/10" />}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Card */}
        <AnimatePresence>
          {isQuestionAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-100 dark:bg-indigo-950/10 dark:border-indigo-950/20 text-slate-700 dark:text-slate-300 text-sm leading-relaxed"
            >
              <div className="font-bold text-indigo-700 dark:text-indigo-400 mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 size={16} />
                <span>Explanation</span>
              </div>
              <p>{currentQuestion?.explanation}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Navigation */}
        {isQuestionAnswered && (
          <div className="flex justify-between items-center pt-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Score: {score} / {currentIndex + 1}
            </span>
            
            <button
              onClick={nextQuestion}
              className="px-6 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-sm rounded-xl hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors focus-ring flex items-center gap-2 cursor-pointer shadow-md"
              aria-label={currentIndex === totalQuestions - 1 ? "Finish quiz" : "Next question"}
            >
              <span>{currentIndex === totalQuestions - 1 ? 'Finish Quiz' : 'Next'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
