import React, { useState, useEffect } from 'react';
import { Todo, RepeatType } from '../types';
import { X, Calendar, Clock, AlignLeft, Repeat } from 'lucide-react';

interface Props {
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedTodo: Todo) => void;
}

export const TaskDetailModal: React.FC<Props> = ({ todo, isOpen, onClose, onSave }) => {
  const [editedTodo, setEditedTodo] = useState<Todo | null>(null);

  useEffect(() => {
    setEditedTodo(todo);
  }, [todo]);

  if (!isOpen || !editedTodo) return null;

  const handleChange = (field: keyof Todo, value: any) => {
    setEditedTodo(prev => prev ? { ...prev, [field]: value } : null);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="bg-white dark:bg-[#1C1C1E] w-full max-w-md rounded-3xl shadow-2xl p-6 relative z-10 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto no-scrollbar transition-colors">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">任務詳情</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Text Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">標題</label>
            <input 
              type="text" 
              value={editedTodo.text}
              onChange={(e) => handleChange('text', e.target.value)}
              className="w-full text-lg font-medium border-b border-gray-200 dark:border-gray-700 py-2 focus:outline-none focus:border-blue-500 bg-transparent text-gray-900 dark:text-white transition-colors"
            />
          </div>

          {/* Date Picker */}
          <div>
            <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                <Calendar size={14} className="mr-1" /> 日期
            </label>
            <input 
              type="date"
              value={editedTodo.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 text-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 transition-colors"
            />
          </div>

          {/* Repeat Selector */}
          <div>
             <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                <Repeat size={14} className="mr-1" /> 重複任務
            </label>
            <div className="flex space-x-2">
                {(['none', 'daily', 'weekly', 'monthly'] as RepeatType[]).map((type) => (
                    <button
                        key={type}
                        onClick={() => handleChange('repeat', type)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                            (editedTodo.repeat || 'none') === type 
                            ? 'bg-blue-500 text-white shadow-md' 
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                    >
                        {type === 'none' && '不重複'}
                        {type === 'daily' && '每天'}
                        {type === 'weekly' && '每週'}
                        {type === 'monthly' && '每月'}
                    </button>
                ))}
            </div>
          </div>

          {/* Time Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                 <Clock size={14} className="mr-1" /> 開始時間
              </label>
              <input 
                type="time"
                value={editedTodo.time || ''}
                onChange={(e) => handleChange('time', e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 text-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 transition-colors"
              />
            </div>
            <div>
              <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                 <Clock size={14} className="mr-1" /> 結束時間
              </label>
              <input 
                type="time"
                value={editedTodo.endTime || ''}
                onChange={(e) => handleChange('endTime', e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 text-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 transition-colors"
              />
            </div>
          </div>

          {/* Description */}
          <div>
             <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                <AlignLeft size={14} className="mr-1" /> 備註
            </label>
            <textarea 
              rows={4}
              value={editedTodo.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="新增詳細內容..."
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 text-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 resize-none transition-colors"
            />
          </div>

          {/* Action Buttons */}
          <button 
            onClick={() => {
                onSave(editedTodo);
                onClose();
            }}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-xl shadow-lg shadow-blue-200 dark:shadow-none transition-all active:scale-95"
          >
            儲存變更
          </button>
        </div>
      </div>
    </div>
  );
};