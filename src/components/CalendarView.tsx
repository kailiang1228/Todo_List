import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Todo } from '../types';
import { getLocalDateString } from '../utils';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List } from 'lucide-react';

interface Props {
  todos: Todo[];
  onUpdateTodo: (todo: Todo) => void;
}

type CalendarMode = 'day' | 'month';

const timeToMinutes = (timeStr?: string) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

const doOverlap = (a: any, b: any) => {
  return a.start < b.end && b.start < a.end;
};

export const CalendarView: React.FC<Props> = ({ todos, onUpdateTodo }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [mode, setMode] = useState<CalendarMode>('day');
  const scrollRef = useRef<HTMLDivElement>(null);

  const formatDate = getLocalDateString;
  const displayDate = formatDate(selectedDate);

  useEffect(() => {
    if (scrollRef.current && mode === 'day') {
      const now = new Date();
      const minutes = now.getHours() * 60 + now.getMinutes();
      // Scroll to slightly before current time, but clamp at 0
      scrollRef.current.scrollTop = Math.max(0, minutes - 60); 
    }
  }, [mode, selectedDate]);


  // 過濾掉跨天的任務（end > 1440）
  const dailyTodos = useMemo(() => {
    return todos.filter(t => t.date === displayDate && (!t.endTime || timeToMinutes(t.endTime) <= 1560));
  }, [todos, displayDate]);

  const timelineTasks = useMemo(() => {
    const tasksWithPos = dailyTodos
      .filter(t => t.time)
      .map(t => {
        const start = timeToMinutes(t.time);
        let end = start + 60;
        
        if (t.endTime) {
          end = timeToMinutes(t.endTime);
        } else if (t.duration) {
          end = start + t.duration;
        }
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
      .sort((a, b) => a.start - b.start || (b.end - a.end));

    const columns: any[][] = [];
    
    tasksWithPos.forEach(task => {
      let placed = false;
      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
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

    const maxCols = columns.length;
    tasksWithPos.forEach(t => t.totalColumns = maxCols);

    return tasksWithPos;
  }, [dailyTodos]);

  const unscheduledTasks = dailyTodos.filter(t => !t.time);
  // 顯示到26:00（0~26）
  const hours = Array.from({ length: 27 }, (_, i) => i);

  const handleDateNavigation = (offset: number) => {
    const newDate = new Date(selectedDate);
    if (mode === 'day') {
      newDate.setDate(selectedDate.getDate() + offset);
    } else {
      newDate.setMonth(selectedDate.getMonth() + offset);
    }
    setSelectedDate(newDate);
  };

  const renderMonthGrid = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDayOfWeek = firstDayOfMonth.getDay();

    const days = [];
    for (let i = 0; i < startDayOfWeek; i++) {
        days.push(<div key={`empty-${i}`} className="h-14"></div>);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const currentDateStr = getLocalDateString(new Date(year, month, d));
        const hasTasks = todos.some(t => t.date === currentDateStr && !t.completed);
        const isToday = currentDateStr === getLocalDateString();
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
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-xs text-gray-400 font-medium py-2">{day}</div>
            ))}
            {days}
        </div>
    );
  };

  return (
    <div className="h-full flex flex-col pt-4">
      <div className="px-4 mb-2">
         <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">Calendar</h1>
      </div>

      <div className="px-4 mb-4">
        <div className="flex items-center justify-between bg-white dark:bg-[#1C1C1E] p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2C2C2E] transition-colors">
           <div className="flex items-center">
             <button onClick={() => handleDateNavigation(-1)} className="p-2 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400">
               <ChevronLeft size={20} />
             </button>
             <button onClick={() => setMode(mode === 'day' ? 'month' : 'day')} className="px-2 text-center mx-1">
                <h2 className="text-lg font-bold text-gray-800 dark:text-white leading-tight">
                  {selectedDate.toLocaleDateString('en-US', { month: 'long' })}
                  {mode === 'month' && <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">{selectedDate.getFullYear()}</span>}
                </h2>
                {mode === 'day' && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {selectedDate.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric' })}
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
          <div className="flex-1 overflow-y-auto touch-scroll pb-32">
              {renderMonthGrid()}
              <div className="px-6 text-center mt-8">
                  <p className="text-sm text-gray-400 dark:text-gray-600">Tap a date to view details</p>
              </div>
          </div>
      ) : (
        <>
            {unscheduledTasks.length > 0 && (
                <div className="px-4 mb-2 flex-shrink-0">
                    {/* Removed no-scrollbar to allow better UX on some devices, user can scroll unscheduled items */}
                    <div className="flex overflow-x-auto space-x-2 pb-2 touch-scroll">
                        {unscheduledTasks.map(task => (
                            <div key={task.id} className="flex-shrink-0 w-40 bg-gray-100 dark:bg-gray-800 p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                                <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{task.text}</p>
                                <p className="text-[10px] text-gray-400">Unscheduled</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex-1 overflow-y-auto relative touch-scroll" ref={scrollRef}>
                {/* 
                    Increased bottom padding to 400px.
                    This ensures the 24:00 mark (1440px) can be scrolled well above 
                    the bottom floating bar and keyboard on mobile.
                */}

                <div className="relative min-h-[1560px] w-full pb-[400px]">
                    {hours.map(hour => {
                      // 25, 26 屏障
                      if (hour === 25 || hour === 26) {
                        return (
                          <div key={hour} className="absolute w-full border-t-2 border-red-400 bg-red-50 dark:bg-red-900/30 flex items-center pointer-events-none" style={{ top: hour * 60, height: 60, zIndex: 1 }}>
                            <span className="w-12 text-right pr-2 text-xs text-red-500 font-bold -mt-2">{hour}:00</span>
                            <span className="text-xs text-red-400 ml-2">（超過 24:00 的任務將自動進位到隔天）</span>
                          </div>
                        );
                      }
                      return (
                        <div key={hour} className="absolute w-full border-t border-gray-100 dark:border-gray-800 flex items-start pointer-events-none" style={{ top: hour * 60, height: 60 }}>
                          <span className="w-12 text-right pr-2 text-xs text-gray-400 dark:text-gray-600 -mt-2 bg-gray-50 dark:bg-gray-900">
                            {hour}:00
                          </span>
                        </div>
                      );
                    })}

                    <div className="absolute top-0 left-14 right-4 h-[1440px] pointer-events-none">
                        {timelineTasks.map(task => {
                            const widthPercent = 100 / (task.totalColumns || 1);
                            const leftPercent = widthPercent * task.column;

                            return (
                                <div 
                                    key={task.id}
                                    className="absolute rounded-lg p-2 border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 overflow-hidden hover:z-10 hover:shadow-md transition-all cursor-pointer pointer-events-auto"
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
                        
                        {displayDate === formatDate(new Date()) && (
                            <div 
                                className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                                style={{ 
                                    top: new Date().getHours() * 60 + new Date().getMinutes(),
                                    transform: 'translateY(-50%)'
                                }}
                            >
                                <div className="w-2 h-2 bg-red-500 rounded-full -ml-1 shadow-sm"></div>
                                <div className="flex-1 h-[2px] bg-red-500 shadow-sm"></div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
      )}
    </div>
  );
};