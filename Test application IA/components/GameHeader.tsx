
import React from 'react';

interface GameHeaderProps {
    title: string;
    xp: number;
    onExit: () => void;
}

const GameHeader: React.FC<GameHeaderProps> = ({ title, xp, onExit }) => {
    return (
        <header className="w-full max-w-5xl mx-auto p-4 flex justify-between items-center">
            <button onClick={onExit} className="px-4 py-2 bg-white text-slate-700 font-bold rounded-lg shadow hover:bg-slate-200 transition-colors">
                &larr; Home
            </button>
            <h1 className="text-2xl font-black text-slate-700 hidden sm:block">{title}</h1>
            <div className="px-4 py-2 bg-white rounded-lg shadow">
                <span className="font-bold text-blue-600 font-digital">{xp} XP</span>
            </div>
        </header>
    );
};

export default GameHeader;
