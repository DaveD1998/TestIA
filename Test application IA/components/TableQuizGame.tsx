import React, { useState, useMemo, useCallback } from 'react';
import { Verb } from '../types';
import { XP_GAINS } from '../constants';
import GameHeader from './GameHeader';

interface TableQuizGameProps {
  verbs: Verb[];
  xp: number;
  onExit: () => void;
  onCorrect: (verb: Verb, points: number) => void;
}

type QuizItem = {
  verb: Verb;
  givenColumnIndex: number;
};

type UserInputs = {
  [infinitive: string]: Partial<Verb>;
};

type ValidationResult = {
  [infinitive: string]: {
    [K in keyof Verb]?: 'correct' | 'incorrect';
  };
};

const QUIZ_SIZE = 5;

const TableQuizGame: React.FC<TableQuizGameProps> = ({ verbs, xp, onExit, onCorrect }) => {
  const [quizItems, setQuizItems] = useState<QuizItem[]>([]);
  const [userInputs, setUserInputs] = useState<UserInputs>({});
  const [validation, setValidation] = useState<ValidationResult>({});
  const [isChecked, setIsChecked] = useState(false);

  const generateNewQuiz = useCallback(() => {
    const shuffled = [...verbs].sort(() => 0.5 - Math.random());
    const selectedVerbs = shuffled.slice(0, Math.min(QUIZ_SIZE, verbs.length));
    const newQuizItems = selectedVerbs.map(verb => ({
      verb,
      givenColumnIndex: Math.floor(Math.random() * 4),
    }));
    setQuizItems(newQuizItems);
    setUserInputs({});
    setValidation({});
    setIsChecked(false);
  }, [verbs]);

  useState(() => {
    generateNewQuiz();
  });

  const handleInputChange = (infinitive: string, field: keyof Verb, value: string) => {
    setUserInputs(prev => ({
      ...prev,
      [infinitive]: {
        ...prev[infinitive],
        [field]: value,
      },
    }));
  };

  const checkAnswers = () => {
    const newValidation: ValidationResult = {};
    let totalScore = 0;

    quizItems.forEach(({ verb }) => {
      newValidation[verb.infinitive] = {};
      const inputs = userInputs[verb.infinitive] || {};
      let isRowCorrect = true;

      (Object.keys(verb) as (keyof Verb)[]).forEach(key => {
        const correctAnswer = verb[key].split('/')[0].trim();
        const userAnswer = (inputs[key] || '').trim();

        if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
          newValidation[verb.infinitive][key] = 'correct';
        } else {
          newValidation[verb.infinitive][key] = 'incorrect';
          isRowCorrect = false;
        }
      });
      if (isRowCorrect) {
          onCorrect(verb, XP_GAINS.TABLE_QUIZ_ROW_SUCCESS);
      }
    });

    setValidation(newValidation);
    setIsChecked(true);
  };
  
  const columns: { key: keyof Verb; label: string }[] = [
      { key: 'infinitive', label: 'Infinitive' },
      { key: 'pastSimple', label: 'Past Simple' },
      { key: 'pastParticiple', label: 'Past Participle' },
      { key: 'translation', label: 'Traduction' },
  ];

  return (
    <div className="flex flex-col items-center min-h-screen bg-slate-200">
      <GameHeader title="Tableau à Trous" xp={xp} onExit={onExit} />
      <div className="flex-grow flex flex-col items-center justify-center p-4 w-full">
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm sm:text-base">
              <thead>
                <tr className="border-b-2 border-slate-300">
                  {columns.map(c => <th key={c.key} className="p-2 text-left font-bold text-slate-600">{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {quizItems.map(({ verb, givenColumnIndex }, rowIndex) => (
                  <tr key={verb.infinitive} className="border-b border-slate-200">
                    {columns.map((col, colIndex) => {
                      const isGiven = colIndex === givenColumnIndex;
                      const validationState = validation[verb.infinitive]?.[col.key];
                      const borderColor = validationState === 'correct' ? 'border-green-500' : validationState === 'incorrect' ? 'border-red-500' : 'border-slate-300';

                      return (
                        <td key={col.key} className="p-1 sm:p-2">
                          {isGiven ? (
                            <span className="font-bold text-slate-800">{verb[col.key]}</span>
                          ) : (
                            <input
                              type="text"
                              disabled={isChecked}
                              value={userInputs[verb.infinitive]?.[col.key] || ''}
                              onChange={(e) => handleInputChange(verb.infinitive, col.key, e.target.value)}
                              className={`w-full p-2 rounded-md border-2 ${isChecked ? borderColor : 'border-slate-300 focus:ring-2 focus:ring-blue-500'} focus:outline-none transition-colors bg-slate-50 disabled:bg-white`}
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex justify-center">
            {isChecked ? (
                <button onClick={generateNewQuiz} className="px-6 py-3 bg-indigo-500 text-white font-bold rounded-lg shadow-md hover:bg-indigo-600">
                    Nouveau Tableau
                </button>
            ) : (
                <button onClick={checkAnswers} className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg shadow-md hover:bg-blue-600">
                    Vérifier mes réponses
                </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableQuizGame;
