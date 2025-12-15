import React, { useState, useEffect } from 'react';
import { Todo } from '../types';
import { X, Calendar, Clock, AlignLeft } from 'lucide-react';

interface Props {
  isOpen: boolean;
  todo: Todo | null;
  onClose: () => void;
  onSave: (todo: Todo) => void;
}

export const TaskDetailModal: React.FC<Props> = ({ isOpen, todo, onClose, onSave }) => {
  const [text, setText] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (todo) {
      setText(todo.text);
      setDate(todo.date);
      setTime(todo.time || '');
      setEndTime(todo.endTime || '');
      setDescription(todo.description || '');
    }
  }, [todo]);

  const handleSave = () => {
    if (todo) {
      onSave({
        ...todo,
        text,
        date,
        time: time || undefined,
        endTime: endTime || undefined,
        description: description || undefined
      });
      onClose();
    }
  };

  if (!isOpen || !todo) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white dark:bg-[#1C1C1E] w-full sm:w-[400px] sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden animate-slide-up sm:animate-scale-in">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white">Edit Task</h2>
            <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                <X size={18} />
            </button>
        </div>

        <div className="p-6 space-y-6">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Task Name</label>
                <input 
                  type="text" 
                  value={text} 
                  onChange={e => setText(e.target.value)}
                  className="w-full text-xl font-semibold bg-transparent border-b-2 border-gray-100 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-500 py-2 outline-none text-gray-900 dark:text-white transition-colors placeholder-gray-300"
                  placeholder="What needs to be done?"
                />
            </div>

            <div className="space-y-1">
                <label className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    <Calendar size={12} className="mr-1" /> Date
                </label>
                <input 
                    type="date" 
                    value={date} 
                    onChange={e => setDate(e.target.value)}
                    className="w-full h-12 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 outline-none text-sm text-gray-700 dark:text-gray-200 appearance-none"
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
                        <Clock size={12} className="mr-1" /> Start Time
                    </label>
                    <input 
                        type="time" 
                        value={time} 
                        onChange={e => setTime(e.target.value)}
                        className="w-full h-12 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 outline-none text-sm text-gray-700 dark:text-gray-200 appearance-none"
                    />
                </div>
                <div className="space-y-1">
                    <label className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
                        <Clock size={12} className="mr-1" /> End Time
                    </label>
                    <input 
                        type="time" 
                        value={endTime} 
                        onChange={e => setEndTime(e.target.value)}
                        className="w-full h-12 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 outline-none text-sm text-gray-700 dark:text-gray-200 appearance-none"
                    />
                </div>
            </div>

            <div className="space-y-1">
                <label className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    <AlignLeft size={12} className="mr-1" /> Description
                </label>
                <textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-gray-50 dark:bg-gray-800 rounded-xl p-3 outline-none text-sm text-gray-700 dark:text-gray-200 resize-none"
                  placeholder="Add details..."
                />
            </div>

            <button 
                onClick={handleSave}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/30 active:scale-[0.98] transition-all"
            >
                Save Changes
            </button>
        </div>
      </div>
    </div>
  );
};