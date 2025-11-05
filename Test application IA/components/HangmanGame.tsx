import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Verb } from '../types';
import BigBen from './BigBen';
import GameHeader from './GameHeader';

interface HangmanGameProps {
  verbs: Verb[];
  xp: number;
  onExit: () => void;
  onCorrect: (verb: Verb) => void;
}

type WordToGuess = {
    verb: Verb;
    form: keyof Verb;
    value: string;
};

const MAX_WRONG_GUESSES = 10;

const HangmanGame: React.FC<HangmanGameProps> = ({ verbs, xp, onExit, onCorrect }) => {
    const [shuffledVerbs, setShuffledVerbs] = useState<Verb[]>([]);
    const [verbIndex, setVerbIndex] = useState(0);
    const [wordToGuess, setWordToGuess] = useState<WordToGuess | null>(null);
    const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
    const [wrongGuesses, setWrongGuesses] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');

    useEffect(() => {
        setShuffledVerbs([...verbs].sort(() => Math.random() - 0.5));
    }, [verbs]);

    const setupNewWord = useCallback(() => {
        if (shuffledVerbs.length === 0 || verbIndex >= shuffledVerbs.length) return;
        const verb = shuffledVerbs[verbIndex];
        const forms: (keyof Verb)[] = ['infinitive', 'pastSimple', 'pastParticiple'];
        const randomForm = forms[Math.floor(Math.random() * forms.length)];
        let value = verb[randomForm];
        if (randomForm === 'pastSimple' && value.includes('/')) {
            value = value.split('/')[0].trim();
        }
        setWordToGuess({ verb, form: randomForm, value: value.toLowerCase() });
        setGuessedLetters(new Set());
        setWrongGuesses(0);
        setGameState('playing');
    }, [shuffledVerbs, verbIndex]);

    useEffect(() => {
        setupNewWord();
    }, [shuffledVerbs, setupNewWord]);

    const handleGuess = (letter: string) => {
        if (gameState !== 'playing' || guessedLetters.has(letter)) return;

        const newGuessedLetters = new Set(guessedLetters);
        newGuessedLetters.add(letter);
        setGuessedLetters(newGuessedLetters);

        if (wordToGuess && !wordToGuess.value.includes(letter)) {
            setWrongGuesses(prev => prev + 1);
        }
    };

    const wordDisplay = useMemo(() => {
        if (!wordToGuess) return '';
        return wordToGuess.value
            .split('')
            .map(char => (/[a-zA-Z]/.test(char) && guessedLetters.has(char) ? char : '_'))
            .join(' ');
    }, [wordToGuess, guessedLetters]);

    useEffect(() => {
        if (!wordToGuess) return;
        
        const isWon = wordToGuess.value.split('').every(char => !/[a-zA-Z]/.test(char) || guessedLetters.has(char));
        
        if (isWon) {
            setGameState('won');
            onCorrect(wordToGuess.verb);
        } else if (wrongGuesses >= MAX_WRONG_GUESSES) {
            setGameState('lost');
        }
    }, [guessedLetters, wrongGuesses, wordToGuess, onCorrect]);

    const nextWord = () => {
        if (verbIndex < shuffledVerbs.length - 1) {
            setVerbIndex(prev => prev + 1);
        } else {
            // Game over, all verbs done
            onExit();
        }
    };

    const keyboardLayout = 'abcdefghijklmnopqrstuvwxyz'.split('');

    if (!wordToGuess) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

    return (
        <div className="flex flex-col items-center min-h-screen bg-slate-200">
            <GameHeader title="Big Ben Hangman" xp={xp} onExit={onExit} />
            <div className="flex-grow flex flex-col items-center justify-center p-4 w-full">
                <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-6 text-center">
                    <p className="text-slate-500 font-bold mb-2">Verb {verbIndex + 1} of {shuffledVerbs.length}</p>
                    <p className="text-lg text-slate-700">Guess the <span className="font-bold">{wordToGuess.form.replace(/([A-Z])/g, ' $1').toLowerCase()}</span></p>
                    <div className="my-6">
                        <BigBen wrongGuesses={wrongGuesses} />
                    </div>
                    <p className="text-3xl font-bold tracking-widest font-digital mb-6">{wordDisplay}</p>
                    
                    {gameState === 'playing' ? (
                        <div className="flex flex-wrap justify-center gap-2">
                            {keyboardLayout.map(letter => (
                                <button
                                    key={letter}
                                    onClick={() => handleGuess(letter)}
                                    disabled={guessedLetters.has(letter)}
                                    className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 text-white font-bold rounded-md text-lg uppercase transition-colors hover:bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                                >
                                    {letter}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="h-48 flex flex-col items-center justify-center">
                            {gameState === 'won' && <h2 className="text-3xl font-black text-green-500 mb-2">You got it!</h2>}
                            {gameState === 'lost' && <h2 className="text-3xl font-black text-red-500 mb-2">Oh no!</h2>}
                            <p className="text-slate-600">The verb was: <span className="font-bold">{wordToGuess.verb.infinitive} - {wordToGuess.verb.pastSimple} - {wordToGuess.verb.pastParticiple}</span></p>
                            <button onClick={nextWord} className="mt-4 px-6 py-3 bg-indigo-500 text-white font-bold rounded-lg shadow-md hover:bg-indigo-600">
                                Next Verb
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HangmanGame;
