import React, { createContext, useContext, useState, useEffect } from 'react';

const ExpenseContext = createContext();

export const useExpense = () => useContext(ExpenseContext);

export const ExpenseProvider = ({ children }) => {
  const [expenses, setExpenses] = useState(() => {
    // Try to load expenses from localStorage on initial render
    const saved = localStorage.getItem('expensely_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse expenses from local storage", e);
        return [];
      }
    }
    return [];
  });

  // Save to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem('expensely_data', JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (expense) => {
    setExpenses(prev => [
      ...prev, 
      { 
        ...expense, 
        id: Date.now().toString(),
        date: expense.date || new Date().toISOString().split('T')[0]
      }
    ]);
  };

  const deleteExpense = (id) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  return (
    <ExpenseContext.Provider value={{ expenses, addExpense, deleteExpense }}>
      {children}
    </ExpenseContext.Provider>
  );
};
