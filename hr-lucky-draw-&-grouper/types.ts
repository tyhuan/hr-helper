export enum ViewState {
  INPUT = 'INPUT',
  DRAW = 'DRAW',
  GROUP = 'GROUP'
}

export interface Person {
  id: string;
  name: string;
}

export interface Group {
  id: number;
  members: Person[];
}

export interface DrawHistory {
  winner: Person;
  timestamp: Date;
}