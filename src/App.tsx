import React, { useState, useEffect } from 'react';
import { ViewMode, Todo } from './types';
import { ListView } from './components/ListView';
import { CalendarView } from './components/CalendarView';
import { TodoItem } from './components/TodoItem';
import { TaskDetailModal } from './components/TaskDetailModal';
import { SettingsModal } from './components/SettingsModal';
import { Login } from './components/Login';
import { subscribeTodos, addTodoItem, updateTodoItem, deleteTodoItem, toggleTodoItem } from './services/todoService';
import { saveTodos } from './services/storage';
import { Plus, List, Calendar, Sun, Settings, ArrowUp } from 'lucide-react';
import { isFirebaseEnabled, auth } from './services/firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import { getLocalDateString } from './utils';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [view, setView] = useState<ViewMode>(ViewMode.Today);
  const [newTaskText, setNewTaskText] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  
  // Modal State
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Init Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Auth Listener
  useEffect(() => {
    if (isFirebaseEnabled && auth) {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setLoadingAuth(false);
      });
      return () => unsubscribe();
    } else {
      setLoadingAuth(false);
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  // Subscribe to Data
  useEffect(() => {
    if (loadingAuth) return;
    if (isFirebaseEnabled && !user) return;

    const unsubscribe = subscribeTodos((newTodos) => {
      setTodos(newTodos);
    }, user?.uid);
    return () => {
        if (typeof unsubscribe === 'function') unsubscribe();
    }
  }, [user, loadingAuth]);

  const handleAddTodo = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newTaskText.trim()) return;
    
    const result = await addTodoItem(newTaskText, todos, user?.uid);
    if (result) setTodos(result); 
    setNewTaskText('');
  };

  const handleToggleTodo = async (id: string) => {
    if (navigator.vibrate) navigator.vibrate(10);
    const result = await toggleTodoItem(id, todos, user?.uid);
    if (result) setTodos(result);
  };

  const handleDeleteTodo = async (id: string) => {
    const result = await deleteTodoItem(id, todos, user?.uid);
    if (result) setTodos(result);
  };

  const handleUpdateTodo = async (updated: Todo) => {
    const result = await updateTodoItem(updated, todos, user?.uid);
    if (result) setTodos(result);
  };

  const handleImportData = (importedTodos: Todo[]) => {
      saveTodos(importedTodos);
      if (!isFirebaseEnabled) {
          setTodos(importedTodos);
      }
  };

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  if (loadingAuth) {
    return <div className="flex items-center justify-center h-screen bg-[#F2F2F7] dark:bg-black text-gray-500">Loading...</div>;
  }

  if (isFirebaseEnabled && !user) {
    return <Login onLogin={() => {}} />;
  }

  const handleEditClick = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleModalSave = (updated: Todo) => {
    handleUpdateTodo(updated);
  };

  const todayStr = getLocalDateString();
  const overdueTodos = todos.filter(t => !t.completed && t.date < todayStr);
  const currentTodayTodos = todos.filter(t => t.date === todayStr);
  const displayTodos = [...overdueTodos, ...currentTodayTodos];

  return (
    <div className={`relative w-full h-[100dvh] overflow-hidden text-gray-800 dark:text-gray-100 flex flex-col transition-colors duration-300 ${isDarkMode ? 'bg-black' : 'bg-[#F2F2F7]'}`}>
      
      {/* Global Settings Button */}
      <div className="absolute top-5 right-5 z-[60]">
         <button 
           onClick={() => setIsSettingsOpen(true)}
           className="p-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-md rounded-full shadow-sm hover:scale-105 transition-transform text-gray-700 dark:text-white"
         >
            <Settings size={22} />
         </button>
      </div>

      <TaskDetailModal 
        isOpen={isModalOpen} 
        todo={editingTodo} 
        onClose={() => setIsModalOpen(false)}
        onSave={handleModalSave}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        todos={todos}
        onImport={handleImportData}
        onLogout={handleLogout}
        isFirebaseEnabled={isFirebaseEnabled}
        user={user}
      />

      {/* --- Main Viewport (Sliding Container) --- */}
      <div 
        className="flex-1 flex w-[300%] h-full transition-transform duration-500 ease-in-out will-change-transform"
        style={{ transform: `translateX(-${view * 33.333}%)` }}
      >
        {/* VIEW 0: HISTORY / ALL */}
        <div className="w-1/3 h-full relative">
            <ListView todos={todos} onToggle={handleToggleTodo} onDelete={handleDeleteTodo} />
        </div>

        {/* VIEW 1: TODAY (MAIN) */}
        <div className="w-1/3 h-full relative flex flex-col">
          <div className="flex-1 overflow-y-auto touch-scroll px-4 pt-4 pb-48">
             <div className="mb-6 mt-2">
                 <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">Today</h1>
                 <p className="text-gray-500 dark:text-gray-400 font-medium text-sm mt-1 transition-colors">
                   {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                 </p>
             </div>
             
             {displayTodos.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-64 text-center">
                     <div className="w-16 h-16 bg-white dark:bg-[#1C1C1E] rounded-full flex items-center justify-center shadow-sm mb-4 transition-colors">
                        <Sun className="text-yellow-400" size={32} />
                     </div>
                     <p className="text-gray-400 dark:text-gray-500 font-medium">No tasks for today</p>
                     <p className="text-gray-400 dark:text-gray-600 text-sm">Add a task to get started</p>
                 </div>
             ) : (
                <>
                  {overdueTodos.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-xs font-bold text-red-500 uppercase tracking-wider mb-2 px-1">
                        已過期 ({overdueTodos.length})
                      </h3>
                      {overdueTodos.map(todo => (
                        <div key={todo.id} className="relative">
                           <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-l-xl z-10"></div>
                           <TodoItem 
                              todo={todo} 
                              onToggle={handleToggleTodo} 
                              onDelete={handleDeleteTodo} 
                              onEdit={handleEditClick}
                           />
                        </div>
                      ))}
                    </div>
                  )}

                  {currentTodayTodos.length > 0 && (
                     <div className="mb-4">
                        {overdueTodos.length > 0 && (
                           <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">
                              今天
                           </h3>
                        )}
                        {currentTodayTodos.map(todo => (
                           <TodoItem 
                              key={todo.id} 
                              todo={todo} 
                              onToggle={handleToggleTodo} 
                              onDelete={handleDeleteTodo} 
                              onEdit={handleEditClick}
                           />
                        ))}
                     </div>
                  )}
                </>
             )}
          </div>
        </div>

        {/* VIEW 2: CALENDAR */}
        <div className="w-1/3 h-full relative">
            <CalendarView todos={todos} onUpdateTodo={handleUpdateTodo} />
        </div>
      </div>

      {/* --- Bottom Floating Action Bar & Input --- */}
      <div className="absolute bottom-0 left-0 right-0 z-50">
        
        {/* Input Field */}
        <div className={`
             mx-4 mb-4 bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-gray-200 dark:border-[#2C2C2E] shadow-lg rounded-[2rem] p-2
             transition-all duration-300 transform
             ${view === ViewMode.Today ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}
        `}>
          <form onSubmit={handleAddTodo} className="flex items-center gap-2">
             <div className="w-10 h-10 flex-shrink-0 bg-blue-500 rounded-full flex items-center justify-center text-white ml-1 shadow-md">
                <Plus size={24} />
             </div>
             <input 
                type="text" 
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="Add a task..." 
                className="flex-1 bg-transparent border-none outline-none px-2 text-lg placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-white h-12"
             />
             {newTaskText && (
                <button 
                  type="submit" 
                  className="w-10 h-10 flex items-center justify-center bg-blue-500 rounded-full text-white shadow-md hover:bg-blue-600 transition-colors mr-1"
                >
                  <ArrowUp size={24} />
                </button>
             )}
          </form>
        </div>

        {/* --- Navigation Bar --- */}
        <div className="bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-lg border-t border-gray-200 dark:border-[#2C2C2E] pb-safe pt-2 px-6 shadow-up transition-colors">
           <div className="flex justify-between items-center max-w-sm mx-auto h-12">
              
              <button 
                onClick={() => setView(ViewMode.History)}
                className={`flex flex-col items-center justify-center w-16 space-y-1 transition-colors ${view === ViewMode.History ? 'text-blue-500' : 'text-gray-400 dark:text-gray-600'}`}
              >
                 <List size={24} strokeWidth={view === ViewMode.History ? 2.5 : 2} />
                 <span className="text-[10px] font-medium">All Tasks</span>
              </button>

              <button 
                onClick={() => setView(ViewMode.Today)}
                className={`flex flex-col items-center justify-center w-16 space-y-1 transition-colors ${view === ViewMode.Today ? 'text-blue-500' : 'text-gray-400 dark:text-gray-600'}`}
              >
                 <Sun size={24} strokeWidth={view === ViewMode.Today ? 2.5 : 2} />
                 <span className="text-[10px] font-medium">Today</span>
              </button>

              <button 
                onClick={() => setView(ViewMode.Calendar)}
                className={`flex flex-col items-center justify-center w-16 space-y-1 transition-colors ${view === ViewMode.Calendar ? 'text-blue-500' : 'text-gray-400 dark:text-gray-600'}`}
              >
                 <Calendar size={24} strokeWidth={view === ViewMode.Calendar ? 2.5 : 2} />
                 <span className="text-[10px] font-medium">Calendar</span>
              </button>

           </div>
        </div>
      </div>

    </div>
  );
};

export default App;