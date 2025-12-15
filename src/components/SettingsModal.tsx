import React from 'react';
import { Todo } from '../types';
import { X, Moon, Sun, Download, LogOut } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  todos: Todo[];
  onImport: (todos: Todo[]) => void;
  onLogout: () => void;
  isFirebaseEnabled?: boolean;
  user?: any;
}

export const SettingsModal: React.FC<Props> = ({ 
  isOpen, onClose, isDarkMode, toggleTheme, todos, onImport, onLogout, isFirebaseEnabled = false, user
}) => {
  if (!isOpen) return null;

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(todos));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "zenflow_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (e) => {
        if (e.target?.result) {
          try {
            const parsed = JSON.parse(e.target.result as string);
            onImport(parsed);
            alert("Data imported successfully!");
          } catch (err) {
            alert("Invalid JSON file");
          }
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative bg-white dark:bg-[#1C1C1E] w-full max-w-sm rounded-3xl shadow-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h2>
            <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-500">
                <X size={20} />
            </button>
        </div>

        <div className="space-y-4">
            {/* Theme Toggle */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="flex items-center gap-3">
                    {isDarkMode ? <Moon className="text-purple-500" size={20} /> : <Sun className="text-orange-500" size={20} />}
                    <span className="font-medium text-gray-700 dark:text-gray-200">Dark Mode</span>
                </div>
                <button 
                  onClick={toggleTheme}
                  className={`w-12 h-7 rounded-full transition-colors relative ${isDarkMode ? 'bg-purple-500' : 'bg-gray-300'}`}
                >
                    <div className={`absolute top-1 left-1 bg-white w-5 h-5 rounded-full shadow-sm transition-transform ${isDarkMode ? 'translate-x-5' : ''}`}></div>
                </button>
            </div>

            {/* Data Management */}
            <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide ml-1">Data</p>
                <button 
                    onClick={handleExport}
                    className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                    <span className="flex items-center gap-3 font-medium text-gray-700 dark:text-gray-200">
                        <Download size={20} className="text-blue-500" /> Export JSON
                    </span>
                </button>
                
                <label className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <span className="flex items-center gap-3 font-medium text-gray-700 dark:text-gray-200">
                        <Download size={20} className="text-green-500 rotate-180" /> Import JSON
                    </span>
                    <input type="file" className="hidden" accept=".json" onChange={handleFileChange} />
                </label>
            </div>

            {/* Logout - Only show if Firebase is enabled */}
            {isFirebaseEnabled && (
              <div className="mt-4 space-y-2">
                {user && (
                  <div className="text-center text-xs text-gray-500 dark:text-gray-400">
                    Logged in as: <br/>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{user.email || user.uid || 'User'}</span>
                  </div>
                )}
                <button 
                    onClick={() => { onLogout(); onClose(); }}
                    className="w-full flex items-center justify-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                    <LogOut size={20} /> Log Out
                </button>
              </div>
            )}
        </div>
        
        <div className="text-center">
            <p className="text-xs text-gray-400">ZenFlow Todo v1.0.0 {isFirebaseEnabled ? '(Cloud)' : '(Local)'}</p>
        </div>
      </div>
    </div>
  );
};