import React, { useState, useMemo, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import FlashcardGame from './components/FlashcardGame';
import FillTheBlanksGame from './components/FillTheBlanksGame';
import HangmanGame from './components/HangmanGame';
import TableQuizGame from './components/TableQuizGame';
import { GameMode, Verb } from './types';
import { VERBS, LIST_SIZE, XP_GAINS } from './constants';
import { useGameData } from './hooks/useGameData';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<GameMode | 'dashboard'>('dashboard');
  const [activeVerbs, setActiveVerbs] = useState<Verb[]>([]);
  const [activeLists, setActiveLists] = useState<number[]>([]);
  const [learnedVerbs, setLearnedVerbs] = useState<Record<number, Set<string>>>({});

  // FIX: Destructure updateListProgress to be used for updating progress.
  const { xp, addXp, progress, updateListProgress, unlockedTrophies, resetProgress } = useGameData();

  const handleStartGame = (gameMode: GameMode, selectedLists: number[]) => {
    const verbsForGame = selectedLists.flatMap(listIndex =>
      VERBS.slice(listIndex * LIST_SIZE, (listIndex + 1) * LIST_SIZE)
    );
    setActiveVerbs(verbsForGame);
    setActiveLists(selectedLists);
    setCurrentView(gameMode);
  };
  
  const handleExitGame = () => {
    setCurrentView('dashboard');
    setActiveVerbs([]);
    setActiveLists([]);
  };

  // FIX: The callback to setLearnedVerbs was not returning a new state, causing a type error.
  // This has been fixed by returning the new state.
  // Additionally, the logic has been improved to:
  // - Correctly call `updateListProgress` from the useGameData hook.
  // - Avoid state mutation by creating new Sets.
  // - Dynamically and correctly calculate the size of each verb list.
  const handleCorrectAnswer = useCallback((verb: Verb, points?: number) => {
    let xpGain = 0;
    if (points) {
        xpGain = points;
    } else {
        switch(currentView) {
          case GameMode.Flashcards: xpGain = XP_GAINS.FLASHCARD_SUCCESS; break;
          case GameMode.FillTheBlanks: xpGain = XP_GAINS.FILL_BLANKS_SUCCESS; break;
          case GameMode.Hangman: xpGain = XP_GAINS.HANGMAN_WIN; break;
          case GameMode.TableQuiz: xpGain = XP_GAINS.TABLE_QUIZ_ROW_SUCCESS; break;
        }
    }
    addXp(xpGain);
    
    // Update progress
    const verbListIndex = Math.floor(VERBS.findIndex(v => v.infinitive === verb.infinitive) / LIST_SIZE);
    
    if (activeLists.includes(verbListIndex)) {
      setLearnedVerbs(prev => {
        const currentSet = prev[verbListIndex] || new Set<string>();
        if (currentSet.has(verb.infinitive)) {
            return prev;
        }

        const newSet = new Set(currentSet);
        newSet.add(verb.infinitive);
        
        const listStart = verbListIndex * LIST_SIZE;
        const listEnd = Math.min((verbListIndex + 1) * LIST_SIZE, VERBS.length);
        const listSize = listEnd - listStart;

        updateListProgress(verbListIndex, listSize, newSet);

        return {
            ...prev,
            [verbListIndex]: newSet,
        };
      });
    }
    
  }, [addXp, activeLists, currentView, updateListProgress]);


  const renderView = () => {
    switch (currentView) {
      case GameMode.Flashcards:
        return <FlashcardGame verbs={activeVerbs} xp={xp} onExit={handleExitGame} onCorrect={handleCorrectAnswer} />;
      case GameMode.FillTheBlanks:
        return <FillTheBlanksGame verbs={activeVerbs} xp={xp} onExit={handleExitGame} onCorrect={handleCorrectAnswer} />;
      case GameMode.Hangman:
        return <HangmanGame verbs={activeVerbs} xp={xp} onExit={handleExitGame} onCorrect={handleCorrectAnswer} />;
      case GameMode.TableQuiz:
        return <TableQuizGame verbs={activeVerbs} xp={xp} onExit={handleExitGame} onCorrect={handleCorrectAnswer} />;
      case 'dashboard':
      default:
        return (
          <Dashboard
            xp={xp}
            progress={progress}
            unlockedTrophies={unlockedTrophies}
            onStartGame={handleStartGame}
            onResetProgress={resetProgress}
          />
        );
    }
  };

  return <div>{renderView()}</div>;
};

export default App;