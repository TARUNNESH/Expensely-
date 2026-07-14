import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
  // Load initial state from localStorage or use defaults
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('expensely_darkMode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('expensely_currency') || 'USD';
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('expensely_notifications');
    return saved !== null ? JSON.parse(saved) : {
      budgetAlerts: true,
      groupUpdates: false,
      monthlyReports: true
    };
  });

  // Effect to apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.remove('light-mode');
    } else {
      document.documentElement.classList.add('light-mode');
    }
    localStorage.setItem('expensely_darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Effect to persist currency
  useEffect(() => {
    localStorage.setItem('expensely_currency', currency);
  }, [currency]);

  // Effect to persist notifications
  useEffect(() => {
    localStorage.setItem('expensely_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const formatCurrency = (amount) => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    });
    return formatter.format(amount);
  };

  const value = {
    darkMode,
    setDarkMode,
    currency,
    setCurrency,
    notifications,
    toggleNotification,
    formatCurrency
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
