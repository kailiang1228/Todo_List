import React from 'react';
import { Todo } from '../types';
import { Check, Clock, Trash2, AlignLeft, Repeat } from 'lucide-react';

interface Props {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (todo: Todo) => void;
  showDate?: boolean;
}

export const TodoItem: React.FC<Props> = ({ todo, onToggle, onDelete, onEdit, showDate = false }) => {
  return (
    <div 
      onClick={() => onEdit && onEdit(todo)}
      className={`group flex items-center p-4 mb-3 bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2C2C2E] transition-all active:scale-98 ${onEdit ? 'cursor-pointer' : ''} ${todo.completed ? 'opacity-60' : ''}`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle(todo.id);
        }}
        className={`flex-shrink-0 w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center transition-colors ${
          todo.completed ? 'bg-blue-500 border-blue-500 dark:border-blue-500' : 'border-gray-300 dark:border-gray-600'
        }`}
      >
        {todo.completed && <Check size={14} className="text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-base font-medium truncate transition-all ${todo.completed ? 'line-through text-gray-400 dark:text-gray-600' : 'text-gray-800 dark:text-gray-100'}`}>
          {todo.text}
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
            {(todo.time || showDate) && (
                <div className="flex items-center">
                    <Clock size={10} className="mr-1" />
                    {showDate && <span className="mr-1">{todo.date}</span>}
                    {todo.time && <span>{todo.time} {todo.endTime ? `- ${todo.endTime}` : ''}</span>}
                </div>
            )}
            
            {todo.repeat && todo.repeat !== 'none' && (
                <div className="flex items-center text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
                    <Repeat size={10} className="mr-1" />
                    <span className="capitalize">
                        {todo.repeat === 'daily' && '每天'}
                        {todo.repeat === 'weekly' && '每週'}
                        {todo.repeat === 'monthly' && '每月'}
                    </span>
                </div>
            )}

            {todo.description && (
               <div className="flex items-center text-gray-400 dark:text-gray-500">
                  <AlignLeft size={10} className="mr-1" />
                  <span className="truncate max-w-[100px]">有備註</span>
               </div>
            )}
        </div>
      </div>

      <button 
        onClick={(e) => {
          e.stopPropagation();
          onDelete(todo.id);
        }}
        className="text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};