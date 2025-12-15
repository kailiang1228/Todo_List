import React, { useMemo } from 'react';
import { Todo } from '../types';
import { TodoItem } from './TodoItem';
import { Inbox, CheckCircle2 } from 'lucide-react';

interface Props {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ListView: React.FC<Props> = ({ todos, onToggle, onDelete }) => {
  const activeTodos = useMemo(() => todos.filter(t => !t.completed), [todos]);
  const completedTodos = useMemo(() => todos.filter(t => t.completed), [todos]);

  return (
    // Increased padding bottom and ensured overflow-y-auto is active
    <div className="h-full overflow-y-auto touch-scroll pb-64 px-4 pt-4">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 transition-colors">All Tasks</h1>
      
      <div className="mb-8">
        <div className="flex items-center text-gray-500 dark:text-gray-400 mb-3 px-1">
            <Inbox size={16} className="mr-2" />
            <h2 className="text-sm font-semibold uppercase tracking-wider">Backlog</h2>
        </div>
        {activeTodos.length === 0 ? (
           <div className="p-8 text-center text-gray-400 dark:text-gray-600 bg-white/50 dark:bg-gray-800/30 rounded-2xl border-dashed border-2 border-gray-200 dark:border-gray-800">
             No pending tasks
           </div>
        ) : (
            activeTodos.map(todo => (
            <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} showDate />
            ))
        )}
      </div>

      <div>
        <div className="flex items-center text-gray-500 dark:text-gray-400 mb-3 px-1">
            <CheckCircle2 size={16} className="mr-2" />
            <h2 className="text-sm font-semibold uppercase tracking-wider">Completed</h2>
        </div>
        {completedTodos.length === 0 ? (
            <div className="text-sm text-gray-400 dark:text-gray-600 pl-2 italic">No completed tasks yet</div>
        ) : (
            completedTodos.map(todo => (
            <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} showDate />
            ))
        )}
      </div>
    </div>
  );
};