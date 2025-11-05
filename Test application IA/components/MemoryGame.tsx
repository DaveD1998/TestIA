
import React, { useState, useEffect, useMemo } from 'react';
import { Verb } from '../types';
import { XP_GAINS } from '../constants';
import GameHeader from './GameHeader';

interface MemoryGameProps {
  verbs: Verb[];
  xp: number;
  onExit: () => void;
  onCorrect: (verb: Verb) => void;
}

type CardType = {
  id: number;
  verbIndex: number;
  type: 'infinitive' | 'translation';
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
};

const MemoryGame: React.FC<MemoryGameProps> = ({ verbs, xp, onExit, onCorrect }) => {
  const [cards, setCards] = useState<CardType[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const gameDeck = useMemo(() => {
    const selectedVerbs = [...verbs].sort(() => 0.5 - Math.random()).slice(0, 8); // Limit to 8 pairs for a reasonable grid size
    const cardPairs: Omit<CardType, 'id' | 'isFlipped' | 'isMatched'>[] = [];
    selectedVerbs.forEach((verb, index) => {
      cardPairs.push({ verbIndex: index, type: 'infinitive', content: verb.infinitive });
      cardPairs.push({ verbIndex: index, type: 'translation', content: verb.translation });
    });
    return cardPairs
      .map((card, id) => ({ ...card, id, isFlipped: false, isMatched: false }))
      .sort(() => Math.random() - 0.5);
  }, [verbs]);

  useEffect(() => {
    setCards(gameDeck);
  }, [gameDeck]);

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) {
      return;
    }

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);
    setFlippedIndices([...flippedIndices, index]);
  };

  useEffect(() => {
    if (flippedIndices.length === 2) {
      setMoves(moves + 1);
      const [firstIndex, secondIndex] = flippedIndices;
      const firstCard = cards[firstIndex];
      const secondCard = cards[secondIndex];

      if (firstCard.verbIndex === secondCard.verbIndex) {
        // Match
        const verb = verbs.find(v => v.infinitive === firstCard.content || v.translation === firstCard.content);
        if (verb) {
            onCorrect(verb);
        }
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map(card =>
              card.verbIndex === firstCard.verbIndex ? { ...card, isMatched: true } : card
            )
          );
          setFlippedIndices([]);
        }, 800);
      } else {
        // No match
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map((card, index) =>
              index === firstIndex || index === secondIndex ? { ...card, isFlipped: false } : card
            )
          );
          setFlippedIndices([]);
        }, 1200);
      }
    }
  }, [flippedIndices, cards, onCorrect, moves, verbs]);

  const isGameWon = cards.length > 0 && cards.every(card => card.isMatched);

  return (
    <div className="flex flex-col items-center min-h-screen bg-slate-200">
      <GameHeader title="Memory Game" xp={xp} onExit={onExit} />
      <div className="flex-grow flex flex-col items-center justify-center p-4 w-full">
        {isGameWon ? (
          <div className="text-center bg-white p-8 rounded-xl shadow-lg">
            <h2 className="text-3xl font-black text-green-600 mb-2">You Win!</h2>
            <p className="text-slate-600 mb-6">You found all pairs in {moves} moves.</p>
            <button onClick={onExit} className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg shadow-md hover:bg-blue-600">
              Play Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 sm:gap-4 w-full max-w-xl">
            {cards.map((card, index) => (
              <div
                key={card.id}
                className="aspect-square perspective"
                onClick={() => handleCardClick(index)}
              >
                <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${card.isFlipped || card.isMatched ? 'rotate-y-180' : ''}`}>
                    <div className="absolute w-full h-full backface-hidden bg-blue-500 rounded-lg shadow-md flex items-center justify-center cursor-pointer">
                        <span className="text-3xl text-white font-black">?</span>
                    </div>
                    <div className={`absolute w-full h-full backface-hidden rounded-lg shadow-md flex items-center justify-center p-2 text-center rotate-y-180 ${card.isMatched ? 'bg-green-200' : 'bg-white'}`}>
                        <span className="text-sm sm:text-base font-bold text-slate-800">{card.content}</span>
                    </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`
          .perspective { perspective: 1000px; }
          .transform-style-3d { transform-style: preserve-3d; }
          .rotate-y-180 { transform: rotateY(180deg); }
          .backface-hidden { backface-visibility: hidden; }
        `}</style>
    </div>
  );
};

export default MemoryGame;
