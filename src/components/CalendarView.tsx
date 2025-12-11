import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Todo } from '../types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List, AlignLeft } from 'lucide-react';

interface Props {
  todos: Todo[];
  onUpdateTodo: (todo: Todo) => void;
}

type CalendarMode = 'day' | 'month';

// Helper to parse time string "HH:mm" to minutes from midnight
const timeToMinutes = (timeStr?: string) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// Helper to check if two tasks overlap
const doOverlap = (a: any, b: any) => {
  return a.start < b.end && b.start < a.end;
};

export const CalendarView: React.FC<Props> = ({ todos, onUpdateTodo }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [mode, setMode] = useState<CalendarMode>('day');
  const scrollRef = useRef<HTMLDivElement>(null);

  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  const displayDate = formatDate(selectedDate);

  // Scroll to current time on mount
  useEffect(() => {
    if (scrollRef.current && mode === 'day') {
      const now = new Date();
      const minutes = now.getHours() * 60 + now.getMinutes();
      // Scroll to 1 hour before current time for better context
      scrollRef.current.scrollTop = Math.max(0, minutes - 60); 
    }
  }, [mode, selectedDate]);

  // --- Data Logic ---
  const dailyTodos = useMemo(() => {
    return todos.filter(t => t.date === displayDate);
  }, [todos, displayDate]);

  // Process tasks for timeline layout
  const timelineTasks = useMemo(() => {
    const tasksWithPos = dailyTodos
      .filter(t => t.time) // Only tasks with start time
      .map(t => {
        const start = timeToMinutes(t.time);
        let end = start + 60; // Default 1 hour duration
        
        if (t.endTime) {
          end = timeToMinutes(t.endTime);
        } else if (t.duration) {
          end = start + t.duration;
        }
        
        // Ensure end is after start
        if (end <= start) end = start + 60;

        return {
          ...t,
          start,
          end,
          durationMinutes: end - start,
          column: 0,
          totalColumns: 1
        };
      })
      .sort((a, b) => a.start - b.start || (b.end - a.end)); // Sort by start time, then duration

    // Calculate overlaps and assign columns
    // Simple algorithm: pack columns
    const columns: any[][] = [];
    
    tasksWithPos.forEach(task => {
      let placed = false;
      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        // Check if this task overlaps with the last task in this column
        // Actually we need to check overlap with ANY task in this column that intersects time
        const hasOverlap = col.some(existing => doOverlap(existing, task));
        if (!hasOverlap) {
          col.push(task);
          task.column = i;
          placed = true;
          break;
        }
      }
      if (!placed) {
        columns.push([task]);
        task.column = columns.length - 1;
      }
    });

    // Update totalColumns for width calculation
    // This is a simplification. For a perfect UI like Google Calendar, we need more complex grouping.
    // For now, we just let them overlap or share width based on max columns found.
    const maxCols = columns.length;
    tasksWithPos.forEach(t => t.totalColumns = maxCols);

    return tasksWithPos;
  }, [dailyTodos]);

  const unscheduledTasks = dailyTodos.filter(t => !t.time);

  // Generate hours 00:00 to 23:00
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // --- Handlers ---
  const handleDateNavigation = (offset: number) => {
    const newDate = new Date(selectedDate);
    if (mode === 'day') {
      newDate.setDate(selectedDate.getDate() + offset);
    } else {
      newDate.setMonth(selectedDate.getMonth() + offset);
    }
    setSelectedDate(newDate);
  };

  // --- Month View Logic ---
  const renderMonthGrid = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday

    const days = [];
    // Empty slots for previous month
    for (let i = 0; i < startDayOfWeek; i++) {
        days.push(<div key={`empty-${i}`} className="h-14"></div>);
    }

    // Days
    for (let d = 1; d <= daysInMonth; d++) {
        const currentDateStr = new Date(year, month, d).toISOString().split('T')[0];
        const hasTasks = todos.some(t => t.date === currentDateStr && !t.completed);
        const isToday = currentDateStr === new Date().toISOString().split('T')[0];
        const isSelected = currentDateStr === displayDate;

        days.push(
            <button 
                key={d} 
                onClick={() => {
                    setSelectedDate(new Date(year, month, d));
                    setMode('day');
                }}
                className={`h-14 flex flex-col items-center justify-center rounded-xl relative transition-all
                    ${isSelected ? 'bg-blue-500 text-white shadow-md' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}
                    ${isToday && !isSelected ? 'text-blue-500 dark:text-blue-400 font-bold' : ''}
                `}
            >
                <span className="text-sm">{d}</span>
                {hasTasks && (
                    <div className={`w-1.5 h-1.5 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-blue-400'}`}></div>
                )}
            </button>
        );
    }

    return (
        <div className="grid grid-cols-7 gap-1 px-4 mb-4">
            {['日', '一', '二', '三', '四', '五', '六'].map(day => (
                <div key={day} className="text-center text-xs text-gray-400 font-medium py-2">{day}</div>
            ))}
            {days}
        </div>
    );
  };

  return (
    <div className="h-full flex flex-col pt-20"> {/* Changed pt-4 to pt-20 for header clearance */}
      {/* Calendar Header */}
      <div className="px-4 mb-4">
        <div className="flex items-center justify-between bg-white dark:bg-[#1C1C1E] p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2C2C2E] transition-colors">
           
           <div className="flex items-center">
             <button onClick={() => handleDateNavigation(-1)} className="p-2 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400">
               <ChevronLeft size={20} />
             </button>
             <button onClick={() => setMode(mode === 'day' ? 'month' : 'day')} className="px-2 text-center mx-1">
                <h2 className="text-lg font-bold text-gray-800 dark:text-white leading-tight">
                  {selectedDate.toLocaleDateString('zh-TW', { month: 'long' })}
                  {mode === 'month' && <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">{selectedDate.getFullYear()}</span>}
                </h2>
                {mode === 'day' && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {selectedDate.toLocaleDateString('zh-TW', { weekday: 'long', day: 'numeric' })}
                    </p>
                )}
             </button>
             <button onClick={() => handleDateNavigation(1)} className="p-2 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400">
               <ChevronRight size={20} />
             </button>
           </div>

           <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 transition-colors">
                <button 
                    onClick={() => setMode('day')}
                    className={`p-1.5 rounded-md transition-all ${mode === 'day' ? 'bg-white dark:bg-[#2C2C2E] shadow-sm text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}
                >
                    <List size={16} />
                </button>
                <button 
                    onClick={() => setMode('month')}
                    className={`p-1.5 rounded-md transition-all ${mode === 'month' ? 'bg-white dark:bg-[#2C2C2E] shadow-sm text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}
                >
                    <CalendarIcon size={16} />
                </button>
           </div>
        </div>
      </div>

      {mode === 'month' ? (
          <div className="flex-1 overflow-y-auto no-scrollbar">
              {renderMonthGrid()}
              <div className="px-6 text-center mt-8">
                  <p className="text-sm text-gray-400 dark:text-gray-600">點擊日期即可查看當日詳細行程</p>
              </div>
          </div>
      ) : (
        <>
            {/* Unscheduled Tasks (Top) */}
            {unscheduledTasks.length > 0 && (
                <div className="px-4 mb-2 flex-shrink-0">
                    <div className="flex overflow-x-auto space-x-2 pb-2 no-scrollbar">
                        {unscheduledTasks.map(task => (
                            <div key={task.id} className="flex-shrink-0 w-40 bg-gray-100 dark:bg-gray-800 p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                                <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{task.text}</p>
                                <p className="text-[10px] text-gray-400">未排程</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Timeline */}
            <div className="flex-1 overflow-y-auto relative" ref={scrollRef}>
                {/* Grid Background */}
                <div className="absolute top-0 left-0 right-0 h-[1440px] w-full pointer-events-none">
                    {hours.map(hour => (
                        <div key={hour} className="absolute w-full border-t border-gray-100 dark:border-gray-800 flex items-start" style={{ top: hour * 60, height: 60 }}>
                            <span className="w-12 text-right pr-2 text-xs text-gray-400 dark:text-gray-600 -mt-2 bg-gray-50 dark:bg-gray-900">
                                {hour}:00
                            </span>
                        </div>
                    ))}
                </div>

                {/* Tasks Layer */}
                <div className="absolute top-0 left-14 right-4 h-[1440px]">
                    {timelineTasks.map(task => {
                        // Calculate width based on overlaps
                        // Simple logic: divide width by number of overlapping columns
                        // This is a basic approximation.
                        const widthPercent = 100 / (task.totalColumns || 1);
                        const leftPercent = widthPercent * task.column;

                        return (
                            <div 
                                key={task.id}
                                className="absolute rounded-lg p-2 border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 overflow-hidden hover:z-10 hover:shadow-md transition-all cursor-pointer"
                                style={{
                                    top: `${task.start}px`,
                                    height: `${task.durationMinutes}px`,
                                    left: `${leftPercent}%`,
                                    width: `${widthPercent}%`,
                                    minHeight: '30px'
                                }}
                                onClick={() => {
                                    const { start, end, durationMinutes, column, totalColumns, ...originalTodo } = task;
                                    onUpdateTodo(originalTodo);
                                }}
                            >
                                <p className="text-xs font-bold text-blue-900 dark:text-blue-100 truncate leading-tight">
                                    {task.text}
                                </p>
                                <p className="text-[10px] text-blue-700 dark:text-blue-300 truncate">
                                    {task.time} - {Math.floor(task.end / 60)}:{String(task.end % 60).padStart(2, '0')}
                                </p>
                            </div>
                        );
                    })}
                    
                    {/* Current Time Indicator */}
                    {displayDate === formatDate(new Date()) && (
                        <div 
                            className="absolute left-0 right-0 border-t-2 border-red-400 z-20 pointer-events-none flex items-center"
                            style={{ top: new Date().getHours() * 60 + new Date().getMinutes() }}
                        >
                            <div className="w-2 h-2 bg-red-400 rounded-full -ml-1"></div>
                        </div>
                    )}
                </div>
            </div>
        </>
      )}
    </div>
  );
};