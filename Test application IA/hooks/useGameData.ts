
import { useState, useEffect, useCallback } from 'react';
import { Progress, Trophy, TrophyName } from '../types';
import { TROPHIES, VERBS } from '../constants';

const APP_PREFIX = 'irregularVerbsTrainer_';

export const useGameData = () => {
  const [xp, setXp] = useState<number>(() => {
    const savedXp = localStorage.getItem(`${APP_PREFIX}xp`);
    return savedXp ? JSON.parse(savedXp) : 0;
  });

  const [progress, setProgress] = useState<Progress>(() => {
    const savedProgress = localStorage.getItem(`${APP_PREFIX}progress`);
    return savedProgress ? JSON.parse(savedProgress) : {};
  });

  useEffect(() => {
    localStorage.setItem(`${APP_PREFIX}xp`, JSON.stringify(xp));
  }, [xp]);

  useEffect(() => {
    localStorage.setItem(`${APP_PREFIX}progress`, JSON.stringify(progress));
  }, [progress]);
  
  const addXp = useCallback((amount: number) => {
    setXp(prevXp => prevXp + amount);
  }, []);

  const updateListProgress = useCallback((listIndex: number, listSize: number, verbsLearnedInList: Set<string>) => {
    setProgress(prev => {
        const totalVerbsInList = listSize;
        const newPercentage = Math.round((verbsLearnedInList.size / totalVerbsInList) * 100);
        return {
            ...prev,
            [listIndex]: newPercentage
        };
    });
  }, []);

  const unlockedTrophies: Trophy[] = TROPHIES.filter(trophy => xp >= trophy.xp);

  const resetProgress = useCallback(() => {
    if(window.confirm('Are you sure you want to reset all your progress? This action cannot be undone.')) {
        setXp(0);
        setProgress({});
        localStorage.removeItem(`${APP_PREFIX}xp`);
        localStorage.removeItem(`${APP_PREFIX}progress`);
    }
  }, []);

  return { xp, addXp, progress, updateListProgress, unlockedTrophies, resetProgress };
};
