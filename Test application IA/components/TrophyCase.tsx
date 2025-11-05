
import React from 'react';
import { Trophy, TrophyName } from '../types';
import { TROPHIES } from '../constants';

interface TrophyCaseProps {
  unlockedTrophies: Trophy[];
}

const TrophyIcon: React.FC<{ trophy: Trophy; isUnlocked: boolean }> = ({ trophy, isUnlocked }) => (
    <div className="flex flex-col items-center text-center p-2">
        <div className={`text-4xl transition-all duration-500 ${isUnlocked ? 'grayscale-0' : 'grayscale'}`}>
            {trophy.icon}
        </div>
        <div className={`mt-1 text-xs font-bold ${isUnlocked ? 'text-slate-700' : 'text-slate-400'}`}>
            {trophy.name}
        </div>
        <div className={`text-xs ${isUnlocked ? 'text-amber-600' : 'text-slate-400'}`}>
            {trophy.xp} XP
        </div>
    </div>
);


const TrophyCase: React.FC<TrophyCaseProps> = ({ unlockedTrophies }) => {
  const unlockedNames = unlockedTrophies.map(t => t.name);

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg">
      <h3 className="text-lg font-black text-slate-700 mb-2 text-center">Trophies</h3>
      <div className="grid grid-cols-4 gap-2">
        {TROPHIES.map(trophy => (
          <TrophyIcon key={trophy.name} trophy={trophy} isUnlocked={unlockedNames.includes(trophy.name)} />
        ))}
      </div>
    </div>
  );
};

export default TrophyCase;
