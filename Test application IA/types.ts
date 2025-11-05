export interface Verb {
  infinitive: string;
  pastSimple: string;
  pastParticiple: string;
  translation: string;
}

export enum GameMode {
  Flashcards = 'flashcards',
  FillTheBlanks = 'fill-the-blanks',
  Hangman = 'hangman',
  TableQuiz = 'table-quiz',
}

export enum TrophyName {
  Beginner = 'Beginner',
  Intermediate = 'Intermediate',
  Expert = 'Expert',
  Master = 'Master',
}

export interface Trophy {
  name: TrophyName;
  xp: number;
  icon: string;
}

export type Progress = {
  [key: number]: number; // listIndex: percentage complete
};