import { Todo } from '../types';
import { loadTodos, saveTodos } from './storage';
import { db, auth, isFirebaseEnabled } from './firebaseConfig';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, where, getDocs, setDoc } from 'firebase/firestore';
import { generateId, getLocalDateString } from '../utils';

// Local state cache
let currentTodos: Todo[] = [];

export const subscribeTodos = (callback: (todos: Todo[]) => void, userId?: string) => {
  if (isFirebaseEnabled && userId) {
    const q = query(collection(db, `users/${userId}/todos`));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const todos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Todo));
      // Sort by completed (false first), then time (if exists), then creation date
      todos.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        if (a.time && b.time) return a.time.localeCompare(b.time);
        return b.createdAt - a.createdAt;
      });
      currentTodos = todos;
      callback(todos);
    }, (error) => {
      console.error("Error subscribing to todos:", error);
      // Fallback to local if error (e.g. offline) - optional
    });
    return unsubscribe;
  } else {
    // Local storage mode
    const todos = loadTodos();
    currentTodos = todos;
    callback(todos);
    return () => {};
  }
};

export const addTodoItem = async (text: string, currentList: Todo[], userId?: string): Promise<Todo[]> => {
  const newTodo: Todo = {
    id: generateId(),
    text,
    completed: false,
    date: getLocalDateString(),
    createdAt: Date.now()
  };

  if (isFirebaseEnabled && userId) {
    // Optimistic update
    const updated = [newTodo, ...currentList];
    try {
      await setDoc(doc(db, `users/${userId}/todos`, newTodo.id), newTodo);
    } catch (e: any) {
      console.error("Error adding todo to firebase", e);
      alert(`Failed to save task to cloud.\nError: ${e.message || e}`);
    }
    return updated;
  } else {
    const updated = [newTodo, ...currentList];
    saveTodos(updated);
    return updated;
  }
};

export const toggleTodoItem = async (id: string, currentList: Todo[], userId?: string): Promise<Todo[]> => {
  const todoIndex = currentList.findIndex(t => t.id === id);
  if (todoIndex === -1) return currentList;

  const updatedTodo = { ...currentList[todoIndex], completed: !currentList[todoIndex].completed };
  const updatedList = [...currentList];
  updatedList[todoIndex] = updatedTodo;

  if (isFirebaseEnabled && userId) {
    try {
      await updateDoc(doc(db, `users/${userId}/todos`, id), { completed: updatedTodo.completed });
    } catch (e) {
      console.error("Error toggling todo in firebase", e);
    }
  } else {
    saveTodos(updatedList);
  }
  return updatedList;
};

export const deleteTodoItem = async (id: string, currentList: Todo[], userId?: string): Promise<Todo[]> => {
  const updatedList = currentList.filter(t => t.id !== id);

  if (isFirebaseEnabled && userId) {
    try {
      await deleteDoc(doc(db, `users/${userId}/todos`, id));
    } catch (e) {
      console.error("Error deleting todo in firebase", e);
    }
  } else {
    saveTodos(updatedList);
  }
  return updatedList;
};

export const updateTodoItem = async (updatedTodo: Todo, currentList: Todo[], userId?: string): Promise<Todo[]> => {
  const updatedList = currentList.map(t => t.id === updatedTodo.id ? updatedTodo : t);

  if (isFirebaseEnabled && userId) {
    try {
      await setDoc(doc(db, `users/${userId}/todos`, updatedTodo.id), updatedTodo);
    } catch (e: any) {
      console.error("Error updating todo in firebase", e);
      alert(`Failed to update task.\nError: ${e.message || e}`);
    }
  } else {
    saveTodos(updatedList);
  }
  return updatedList;
};