import React, { useState } from 'react';
import { VERBS, LIST_SIZE } from '../constants';
import { GameMode, Trophy } from '../types';
import ProgressBar from './ProgressBar';
import TrophyCase from './TrophyCase';

interface DashboardProps {
  xp: number;
  progress: { [key: number]: number };
  unlockedTrophies: Trophy[];
  onStartGame: (gameMode: GameMode, selectedLists: number[]) => void;
  onResetProgress: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ xp, progress, unlockedTrophies, onStartGame, onResetProgress }) => {
  const [selectedLists, setSelectedLists] = useState<number[]>([]);

  const numLists = Math.ceil(VERBS.length / LIST_SIZE);

  const handleListToggle = (listIndex: number) => {
    setSelectedLists(prev =>
      prev.includes(listIndex)
        ? prev.filter(i => i !== listIndex)
        : [...prev, listIndex]
    );
  };

  const handleStartGame = (gameMode: GameMode) => {
    if (selectedLists.length > 0) {
      onStartGame(gameMode, selectedLists);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight">Irregular Verbs</h1>
          <p className="text-slate-600 text-lg">Your personal trainer</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-1 bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg flex flex-col justify-center items-center">
                 <h2 className="text-lg font-bold text-slate-700">Total XP</h2>
                 <p className="font-digital text-5xl font-bold text-blue-600">{xp}</p>
            </div>
            <div className="md:col-span-2">
                <TrophyCase unlockedTrophies={unlockedTrophies} />
            </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg mb-6">
          <h2 className="text-xl font-black text-slate-700 mb-4">1. Choose your lists</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: numLists }, (_, i) => {
              const start = i * LIST_SIZE + 1;
              const end = Math.min((i + 1) * LIST_SIZE, VERBS.length);
              const isSelected = selectedLists.includes(i);
              return (
                <div
                  key={i}
                  onClick={() => handleListToggle(i)}
                  className={`p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                    isSelected ? 'bg-blue-500 text-white shadow-md ring-2 ring-blue-300' : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-lg">List {i + 1}</span>
                    <span className="text-sm">Verbs {start}-{end}</span>
                  </div>
                  <ProgressBar percentage={progress[i] || 0} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-black text-slate-700 mb-4">2. Choose your game</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => handleStartGame(GameMode.Flashcards)}
              disabled={selectedLists.length === 0}
              className="p-4 bg-yellow-400 text-yellow-900 font-bold rounded-lg shadow-md hover:bg-yellow-500 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
            >
              🃏 Flashcards
            </button>
            <button
              onClick={() => handleStartGame(GameMode.FillTheBlanks)}
              disabled={selectedLists.length === 0}
              className="p-4 bg-purple-400 text-purple-900 font-bold rounded-lg shadow-md hover:bg-purple-500 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
            >
              ✍️ Fill the Blanks
            </button>
             <button
              onClick={() => handleStartGame(GameMode.Hangman)}
              disabled={selectedLists.length === 0}
              className="p-4 bg-orange-400 text-orange-900 font-bold rounded-lg shadow-md hover:bg-orange-500 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
            >
              🏗️ Big Ben Hangman
            </button>
            <button
              onClick={() => handleStartGame(GameMode.TableQuiz)}
              disabled={selectedLists.length === 0}
              className="p-4 bg-cyan-400 text-cyan-900 font-bold rounded-lg shadow-md hover:bg-cyan-500 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
            >
              📋 Tableau à Trous
            </button>
          </div>
        </div>
        
        <div className="text-center mt-8">
            <button onClick={onResetProgress} className="text-sm text-slate-500 hover:text-red-600 hover:underline">
                Reset Progress
            </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;