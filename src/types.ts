export type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm (Start time)
  endTime?: string; // HH:mm (End time)
  duration?: number; // Minutes
  description?: string; // Notes
  repeat?: RepeatType; // New field
}

export enum ViewMode {
  History = 0,
  Today = 1,
  Calendar = 2
}

export interface DaySchedule {
  hour: number;
  tasks: Todo[];
}