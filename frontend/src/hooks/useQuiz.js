import { useState, useCallback, useEffect } from 'react';

export function useQuiz(initialQuestions = []) {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { [questionId]: optionIndex }
  const [score, setScore] = useState(0);
  const [incorrectQuestionIds, setIncorrectQuestionIds] = useState([]);
  const [isFinished, setIsFinished] = useState(false);
  const [isRetryingIncorrect, setIsRetryingIncorrect] = useState(false);

  // Initialize and synchronise questions when initialQuestions changes
  useEffect(() => {
    setQuestions(initialQuestions || []);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setScore(0);
    setIncorrectQuestionIds([]);
    setIsFinished(false);
    setIsRetryingIncorrect(false);
  }, [initialQuestions]);

  const selectOption = useCallback((optionIdx) => {
    if (questions.length === 0 || isFinished) return;
    
    const currentQuestion = questions[currentIndex];
    const qId = currentQuestion.id;

    // Lock selection once an answer has been chosen
    if (selectedAnswers[qId] !== undefined) return;

    setSelectedAnswers(prev => ({
      ...prev,
      [qId]: optionIdx
    }));

    const isCorrect = optionIdx === currentQuestion.correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    } else {
      setIncorrectQuestionIds(prev => {
        if (!prev.includes(qId)) {
          return [...prev, qId];
        }
        return prev;
      });
    }
  }, [questions, currentIndex, selectedAnswers, isFinished]);

  const nextQuestion = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsFinished(true);
    }
  }, [currentIndex, questions.length]);

  const retryIncorrect = useCallback(() => {
    if (incorrectQuestionIds.length === 0) return;

    // Filter questions list to include only those answered incorrectly
    const filteredQuestions = questions.filter(q => incorrectQuestionIds.includes(q.id));
    
    setQuestions(filteredQuestions);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setScore(0);
    setIncorrectQuestionIds([]);
    setIsFinished(false);
    setIsRetryingIncorrect(true);
  }, [questions, incorrectQuestionIds]);

  const resetQuiz = useCallback(() => {
    setQuestions(initialQuestions || []);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setScore(0);
    setIncorrectQuestionIds([]);
    setIsFinished(false);
    setIsRetryingIncorrect(false);
  }, [initialQuestions]);

  const currentQuestion = questions[currentIndex] || null;
  const isQuestionAnswered = currentQuestion ? selectedAnswers[currentQuestion.id] !== undefined : false;
  const userAnswer = currentQuestion ? selectedAnswers[currentQuestion.id] : null;

  return {
    questions,
    currentQuestion,
    currentIndex,
    totalQuestions: questions.length,
    selectedAnswers,
    score,
    incorrectCount: incorrectQuestionIds.length,
    isFinished,
    isQuestionAnswered,
    userAnswer,
    isRetryingIncorrect,
    selectOption,
    nextQuestion,
    retryIncorrect,
    resetQuiz
  };
}
