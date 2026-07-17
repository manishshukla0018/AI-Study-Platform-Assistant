import { useState, useCallback, useEffect } from 'react';

export function useFlashcards(initialCards = []) {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Initialize and synchronise cards when initialCards changes
  useEffect(() => {
    setCards(initialCards || []);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialCards]);

  const flipCard = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  const nextCard = useCallback(() => {
    if (cards.length === 0) return;
    setIsFlipped(false);
    // Add small delay to allow flip animation to finish or flip first
    setCurrentIndex(prev => (prev + 1) % cards.length);
  }, [cards.length]);

  const prevCard = useCallback(() => {
    if (cards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex(prev => (prev - 1 + cards.length) % cards.length);
  }, [cards.length]);

  const shuffleCards = useCallback(() => {
    if (cards.length <= 1) return;
    setIsFlipped(false);
    
    // Modern Fisher-Yates shuffle algorithm
    const shuffled = [...cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    setCards(shuffled);
    setCurrentIndex(0);
  }, [cards]);

  const restart = useCallback(() => {
    setCards(initialCards || []);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialCards]);

  const currentCard = cards[currentIndex] || null;

  return {
    cards,
    currentCard,
    currentIndex,
    totalCards: cards.length,
    isFlipped,
    flipCard,
    nextCard,
    prevCard,
    shuffleCards,
    restart
  };
}
