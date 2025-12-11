import { Todo, RepeatType } from '../types';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, Timestamp, where } from 'firebase/firestore';
import { db, isFirebaseEnabled, auth } from './firebaseConfig';
import { loadTodos, saveTodos as saveLocal } from './storage';

// --- Initialize Firebase ---
// db is imported from firebaseConfig

// --- Helpers ---
const calculateNextDate = (dateStr: string, repeat: string): string => {
  const date = new Date(dateStr);
  if (repeat === 'daily') date.setDate(date.getDate() + 1);
  else if (repeat === 'weekly') date.setDate(date.getDate() + 7);
  else if (repeat === 'monthly') date.setMonth(date.getMonth() + 1);
  return date.toISOString().split('T')[0];
};

// --- Service Methods ---

export const subscribeTodos = (callback: (todos: Todo[]) => void) => {
  if (isFirebaseEnabled && db) {
    const user = auth?.currentUser;
    
    // 如果有登入，只抓該使用者的資料
    let q;
    if (user) {
        // Note: We removed orderBy('createdAt') to avoid needing a composite index in Firestore.
        // Sorting will be handled by the client.
        q = query(
            collection(db, 'todos'), 
            where('userId', '==', user.uid)
        );
    } else {
        // 沒登入時，為了相容舊版或單機測試，可能抓全部或不抓
        // 這裡建議：沒登入就只用 LocalStorage，或者抓一個公開的 (不建議)
        // 為了安全，我們假設沒登入就切回 LocalStorage 模式，或者回傳空陣列
        // 但為了讓使用者體驗好一點，如果沒登入，我們暫時不連線 Firestore，只用 Local
        console.log("No user logged in, skipping Firestore subscription");
        const localData = loadTodos();
        callback(localData);
        return () => {};
    }

    return onSnapshot(q, (snapshot: any) => {
      const todos = snapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data()
      })) as Todo[];
      callback(todos);
    }, (error) => {
        console.error("Error subscribing to todos:", error);
        // Fallback to local if permission denied or error
        callback(loadTodos());
    });
  } else {
    // LocalStorage fallback
    const localData = loadTodos();
    callback(localData);
    // Return dummy unsubscribe
    return () => {};
  }
};

export const addTodoItem = async (text: string, currentTodosLocal: Todo[]) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const newTodo: Omit<Todo, 'id'> & { createdAt: number, userId?: string } = {
    text,
    completed: false,
    date: todayStr,
    repeat: 'none',
    createdAt: Date.now()
  };

  if (isFirebaseEnabled && db && auth?.currentUser) {
    newTodo.userId = auth.currentUser.uid;
    await addDoc(collection(db, 'todos'), newTodo);
  } else {
    const todoWithId = { ...newTodo, id: crypto.randomUUID() };
    const updated = [...currentTodosLocal, todoWithId];
    saveLocal(updated);
    return updated; // Return for local state update
  }
};

export const updateTodoItem = async (todo: Todo, currentTodosLocal: Todo[]) => {
  if (isFirebaseEnabled && db) {
    const todoRef = doc(db, 'todos', todo.id);
    // Remove id from data payload
    const { id, ...data } = todo; 
    await updateDoc(todoRef, data);
  } else {
    const updated = currentTodosLocal.map(t => t.id === todo.id ? todo : t);
    saveLocal(updated);
    return updated;
  }
};

export const deleteTodoItem = async (id: string, currentTodosLocal: Todo[]) => {
  if (isFirebaseEnabled && db) {
    await deleteDoc(doc(db, 'todos', id));
  } else {
    const updated = currentTodosLocal.filter(t => t.id !== id);
    saveLocal(updated);
    return updated;
  }
};

export const toggleTodoItem = async (id: string, currentTodosLocal: Todo[]) => {
  const target = currentTodosLocal.find(t => t.id === id);
  if (!target) return currentTodosLocal;

  // Logic for recurring tasks
  let actionsToPerform = [];
  const updatedTarget = { ...target, completed: !target.completed };
  actionsToPerform.push({ type: 'update', payload: updatedTarget });

  // If completing a recurring task
  if (!target.completed && target.repeat && target.repeat !== 'none') {
    const nextDate = calculateNextDate(target.date, target.repeat);
    const newRecurringTodo = {
      text: target.text,
      completed: false,
      date: nextDate,
      time: target.time,
      endTime: target.endTime,
      duration: target.duration,
      description: target.description,
      repeat: target.repeat,
      createdAt: Date.now()
    };
    actionsToPerform.push({ type: 'add', payload: newRecurringTodo });
  }

  if (isFirebaseEnabled && db) {
    // Execute actions
    for (const action of actionsToPerform) {
      if (action.type === 'update') {
        const { id, ...data } = action.payload as Todo;
        await updateDoc(doc(db, 'todos', id), data);
      } else {
        await addDoc(todosCollection, action.payload);
      }
    }
  } else {
    // Local Update
    let newList = currentTodosLocal.map(t => t.id === id ? updatedTarget : t);
    const addAction = actionsToPerform.find(a => a.type === 'add');
    if (addAction) {
      newList.push({ ...addAction.payload, id: crypto.randomUUID() } as Todo);
    }
    saveLocal(newList);
    return newList;
  }
};