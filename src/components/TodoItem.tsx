import React from 'react';
import { Todo } from '../types';
import { Check, Trash2, Edit2, Clock } from 'lucide-react';

interface Props {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (todo: Todo) => void;
  showDate?: boolean;
}

export const TodoItem: React.FC<Props> = ({ todo, onToggle, onDelete, onEdit, showDate }) => {
  return (
    <div className={`
      group flex items-center p-4 mb-3 bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-sm border border-transparent 
      transition-all duration-200 active:scale-[0.98]
      ${todo.completed ? 'opacity-60 bg-gray-50 dark:bg-[#1C1C1E]/50' : 'hover:border-blue-100 dark:hover:border-blue-900'}
    `}>
      <button 
        onClick={() => onToggle(todo.id)}
        className={`
          flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 mr-4
          ${todo.completed 
            ? 'bg-green-500 border-green-500 text-white' 
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'}
        `}
      >
        {todo.completed && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="flex-1 min-w-0" onClick={() => onEdit && onEdit(todo)}>
        <p className={`text-base font-medium truncate transition-all duration-300 ${
          todo.completed 
            ? 'text-gray-400 line-through decoration-gray-300' 
            : 'text-gray-800 dark:text-gray-100'
        }`}>
          {todo.text}
        </p>
        
        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 dark:text-gray-500">
           {(todo.time || showDate) && (
              <div className="flex items-center gap-1">
                 <Clock size={12} />
                 <span>
                    {showDate && todo.date} {todo.time} {todo.endTime ? `- ${todo.endTime}` : ''}
                 </span>
              </div>
           )}
           {todo.description && (
             <span className="truncate max-w-[150px]">{todo.description}</span>
           )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {onEdit && (
            <button 
              onClick={(e) => { e.stopPropagation(); onEdit(todo); }}
              className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
            >
              <Edit2 size={16} />
            </button>
        )}
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(todo.id); }}
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};