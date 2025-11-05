
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Verb } from '../types';
import { speak } from '../services/speechService';
import { XP_GAINS } from '../constants';
import GameHeader from './GameHeader';

interface FlashcardGameProps {
  verbs: Verb[];
  xp: number;
  onExit: () => void;
  onCorrect: (verb: Verb) => void;
}

const FlashcardGame: React.FC<FlashcardGameProps> = ({ verbs, xp, onExit, onCorrect }) => {
  const [deck, setDeck] = useState<Verb[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [reviewDeck, setReviewDeck] = useState<Verb[]>([]);

  useEffect(() => {
    // Ensure voices are loaded for speech synthesis
    window.speechSynthesis.getVoices();
  }, []);

  const shuffledVerbs = useMemo(() => [...verbs].sort(() => Math.random() - 0.5), [verbs]);

  useEffect(() => {
    setDeck(shuffledVerbs);
  }, [shuffledVerbs]);

  const currentVerb = deck[currentIndex];

  const handleFlip = () => setIsFlipped(!isFlipped);

  const nextCard = useCallback(() => {
    setIsFlipped(false);
    if (currentIndex < deck.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
        if (reviewDeck.length > 0) {
            setDeck([...reviewDeck].sort(() => Math.random() - 0.5));
            setReviewDeck([]);
            setCurrentIndex(0);
        } else {
            setShowComplete(true);
        }
    }
  }, [currentIndex, deck.length, reviewDeck]);

  const handleCorrect = () => {
    onCorrect(currentVerb);
    nextCard();
  };

  const handleIncorrect = () => {
    setReviewDeck(prev => [...prev, currentVerb]);
    nextCard();
  };
  
  if (showComplete) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-200 p-4">
            <div className="text-center bg-white p-8 rounded-xl shadow-lg">
                <h2 className="text-3xl font-black text-green-600 mb-2">Well Done!</h2>
                <p className="text-slate-600 mb-6">You've completed the flashcards for this set.</p>
                <button onClick={onExit} className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg shadow-md hover:bg-blue-600">
                    Back to Dashboard
                </button>
            </div>
        </div>
    );
  }

  if (!currentVerb) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-slate-200">
        <GameHeader title="Flashcards" xp={xp} onExit={onExit} />
        <div className="flex-grow flex flex-col items-center justify-center p-4 w-full">
            <div className="w-full max-w-md mb-4 text-center">
                <p className="text-slate-600 font-bold">{currentIndex + 1} / {deck.length}</p>
                {reviewDeck.length > 0 && <p className="text-sm text-orange-600">{reviewDeck.length} card(s) to review</p>}
            </div>

            <div className="perspective w-full max-w-md h-64">
                <div
                    className={`relative w-full h-full transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
                    onClick={handleFlip}
                >
                    {/* Front */}
                    <div className="absolute w-full h-full backface-hidden bg-white rounded-xl shadow-lg flex items-center justify-center p-6 cursor-pointer">
                        <h2 className="text-5xl font-bold text-slate-800 text-center">{currentVerb.infinitive}</h2>
                    </div>
                    {/* Back */}
                    <div className="absolute w-full h-full backface-hidden bg-blue-800 text-white rounded-xl shadow-lg flex flex-col items-center justify-center p-6 cursor-pointer rotate-y-180">
                        <div className="text-center">
                            <p className="text-2xl font-bold">{currentVerb.pastSimple}</p>
                            <p className="text-2xl font-bold">{currentVerb.pastParticiple}</p>
                            <p className="text-xl text-blue-200 mt-4">{currentVerb.translation}</p>
                        </div>
                         <button
                            onClick={(e) => { e.stopPropagation(); speak(currentVerb); }}
                            className="absolute top-4 right-4 text-2xl"
                            aria-label="Listen to pronunciation"
                        >
                            🔊
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-8 w-full max-w-md grid grid-cols-2 gap-4">
                <button onClick={handleIncorrect} className="p-4 bg-orange-500 text-white font-bold rounded-lg shadow-md hover:bg-orange-600 transition-colors">
                    Review Again
                </button>
                <button onClick={handleCorrect} className="p-4 bg-green-500 text-white font-bold rounded-lg shadow-md hover:bg-green-600 transition-colors">
                    I Knew It!
                </button>
            </div>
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

export default FlashcardGame;
