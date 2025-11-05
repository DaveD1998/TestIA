
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Verb } from '../types';
import { XP_GAINS } from '../constants';
import GameHeader from './GameHeader';

interface FillTheBlanksGameProps {
  verbs: Verb[];
  xp: number;
  onExit: () => void;
  onCorrect: (verb: Verb) => void;
}

enum AnswerState {
  Neutral,
  Correct,
  Incorrect,
}

const FillTheBlanksGame: React.FC<FillTheBlanksGameProps> = ({ verbs, xp, onExit, onCorrect }) => {
  const [shuffledVerbs, setShuffledVerbs] = useState<Verb[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pastSimpleInput, setPastSimpleInput] = useState('');
  const [pastParticipleInput, setPastParticipleInput] = useState('');
  const [answerState, setAnswerState] = useState<AnswerState>(AnswerState.Neutral);
  
  const pastSimpleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setShuffledVerbs([...verbs].sort(() => Math.random() - 0.5));
    pastSimpleInputRef.current?.focus();
  }, [verbs]);
  
  const currentVerb = shuffledVerbs[currentIndex];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answerState !== AnswerState.Neutral) return;

    const isPastSimpleCorrect = currentVerb.pastSimple.split('/').map(v => v.trim()).includes(pastSimpleInput.trim().toLowerCase());
    const isPastParticipleCorrect = currentVerb.pastParticiple.split('/').map(v => v.trim()).includes(pastParticipleInput.trim().toLowerCase());

    if (isPastSimpleCorrect && isPastParticipleCorrect) {
      setAnswerState(AnswerState.Correct);
      onCorrect(currentVerb);
      setTimeout(() => {
        setPastSimpleInput('');
        setPastParticipleInput('');
        setAnswerState(AnswerState.Neutral);
        setCurrentIndex((prev) => (prev + 1) % shuffledVerbs.length);
        pastSimpleInputRef.current?.focus();
      }, 1500);
    } else {
      setAnswerState(AnswerState.Incorrect);
      setTimeout(() => {
        setAnswerState(AnswerState.Neutral);
      }, 2000);
    }
  };
  
  const getBorderColor = () => {
      switch (answerState) {
          case AnswerState.Correct: return 'border-green-500';
          case AnswerState.Incorrect: return 'border-red-500';
          default: return 'border-slate-300';
      }
  }

  if (shuffledVerbs.length === 0) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  return (
    <div className="flex flex-col items-center min-h-screen bg-slate-200">
      <GameHeader title="Fill the Blanks" xp={xp} onExit={onExit} />
      <div className="flex-grow flex flex-col items-center justify-center p-4 w-full">
        <div className="w-full max-w-lg bg-white rounded-xl shadow-lg p-6 sm:p-8">
            <p className="text-center text-slate-500 mb-4 font-bold">Verb {currentIndex + 1} of {shuffledVerbs.length}</p>
          <div className="text-center mb-6">
            <p className="text-lg text-slate-600">Infinitive</p>
            <h2 className="text-4xl font-black text-slate-800">{currentVerb.infinitive}</h2>
            <p className="text-lg text-slate-500">({currentVerb.translation})</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="pastSimple" className="block text-sm font-bold text-slate-600 mb-1">Past Simple</label>
              <input
                ref={pastSimpleInputRef}
                id="pastSimple"
                type="text"
                autoComplete="off"
                value={pastSimpleInput}
                onChange={(e) => setPastSimpleInput(e.target.value)}
                className={`w-full p-3 text-lg border-2 ${getBorderColor()} rounded-lg transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none`}
              />
            </div>
            <div className="mb-6">
              <label htmlFor="pastParticiple" className="block text-sm font-bold text-slate-600 mb-1">Past Participle</label>
              <input
                id="pastParticiple"
                type="text"
                autoComplete="off"
                value={pastParticipleInput}
                onChange={(e) => setPastParticipleInput(e.target.value)}
                className={`w-full p-3 text-lg border-2 ${getBorderColor()} rounded-lg transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none`}
              />
            </div>
            <button
              type="submit"
              disabled={answerState !== AnswerState.Neutral}
              className="w-full p-4 bg-blue-500 text-white font-bold rounded-lg shadow-md hover:bg-blue-600 transition-colors disabled:bg-slate-400"
            >
              Check Answer
            </button>
            {answerState === AnswerState.Incorrect && (
                <p className="text-red-500 text-center mt-4 font-bold">
                    Not quite! The correct answer is: {currentVerb.pastSimple} / {currentVerb.pastParticiple}
                </p>
            )}
             {answerState === AnswerState.Correct && (
                <p className="text-green-500 text-center mt-4 font-bold">
                    Correct!
                </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default FillTheBlanksGame;
