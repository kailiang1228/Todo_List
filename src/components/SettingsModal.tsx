import React, { useRef } from 'react';
import { X, Moon, Sun, Download, Upload, Database, Settings, LogOut } from 'lucide-react';
import { Todo } from '../types';
import { saveTodos } from '../services/storage';
import { isFirebaseEnabled } from '../services/firebaseConfig';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  todos: Todo[];
  onImport: (todos: Todo[]) => void;
  onLogout?: () => void;
}

export const SettingsModal: React.FC<Props> = ({ isOpen, onClose, isDarkMode, toggleTheme, todos, onImport, onLogout }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const dataStr = JSON.stringify(todos, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zenflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (Array.isArray(importedData)) {
            // Basic validation check
            const valid = importedData.every(item => item.id && item.text);
            if (valid) {
                if (confirm(`確定要匯入 ${importedData.length} 筆任務嗎？這將會覆蓋現有資料（若使用 Local Mode）。`)) {
                    onImport(importedData);
                    alert('匯入成功！');
                    onClose();
                }
            } else {
                alert('檔案格式錯誤：內容不是有效的任務清單。');
            }
        }
      } catch (err) {
        alert('匯入失敗：檔案損毀或格式錯誤。');
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="bg-white dark:bg-[#1C1C1E] w-full max-w-sm rounded-3xl shadow-2xl p-6 relative z-10 animate-in fade-in zoom-in-95 duration-200 transition-colors">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-2">
            <Settings className="text-gray-900 dark:text-white" size={24} />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">設定</h2>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          
          {/* Theme Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl transition-colors">
            <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${isDarkMode ? 'bg-indigo-500 text-white' : 'bg-orange-400 text-white'}`}>
                    {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
                </div>
                <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">外觀模式</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{isDarkMode ? '深色模式' : '淺色模式'}</p>
                </div>
            </div>
            <button 
                onClick={toggleTheme}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isDarkMode ? 'bg-blue-500' : 'bg-gray-300'}`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          {/* Data Section */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">資料管理</h3>
            <div className="grid grid-cols-2 gap-3">
                <button 
                    onClick={handleExport}
                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                    <Download size={24} className="text-blue-500 mb-2" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">備份資料</span>
                    <span className="text-[10px] text-gray-400 mt-1">匯出 JSON</span>
                </button>

                <button 
                    onClick={handleImportClick}
                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                    <Upload size={24} className="text-green-500 mb-2" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">還原資料</span>
                    <span className="text-[10px] text-gray-400 mt-1">匯入 JSON</span>
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".json" 
                    onChange={handleFileChange} 
                />
            </div>
          </div>

          {/* Status Section */}
          <div>
             <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">系統狀態</h3>
             <div className="flex items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700">
                <Database size={16} className={`mr-2 ${isFirebaseEnabled ? 'text-green-500' : 'text-gray-400'}`} />
                <div className="flex-1">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {isFirebaseEnabled ? 'Firebase 雲端同步' : 'Local Storage 本機模式'}
                    </span>
                </div>
                <div className={`w-2 h-2 rounded-full ${isFirebaseEnabled ? 'bg-green-500' : 'bg-gray-400'}`}></div>
             </div>
          </div>

          {/* Account Section */}
          {onLogout && (
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">帳號</h3>
              <button 
                onClick={() => {
                  if (confirm('確定要登出嗎？')) {
                    onLogout();
                    onClose();
                  }
                }}
                className="w-full flex items-center justify-center p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors font-medium"
              >
                <LogOut size={18} className="mr-2" />
                登出帳號
              </button>
            </div>
          )}

        </div>
        
        <div className="mt-8 text-center">
            <p className="text-[10px] text-gray-300 dark:text-gray-600">ZenFlow Todo v1.0.0</p>
        </div>
      </div>
    </div>
  );
};