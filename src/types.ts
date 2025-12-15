export enum ViewMode {
  History = 0,
  Today = 1,
  Calendar = 2
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  endTime?: string; // HH:mm
  duration?: number; // minutes
  description?: string;
  createdAt: number;
}