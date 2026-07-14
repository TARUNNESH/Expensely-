import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import Groups from './components/Groups';
import './index.css';

import Settings from './components/Settings';
import Chatbot from './components/Chatbot';
import { ExpenseProvider } from './context/ExpenseContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import Login from './components/Login';
import { Toaster } from 'react-hot-toast';

const AppContent = () => {
  const { user } = useAuth();

  if (!user) {
    return <Login />;
  }

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
      <Chatbot />
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            backdropFilter: 'blur(12px)',
          }
        }} 
      />
    </div>
  );
};

function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <ExpenseProvider>
          <Router>
            <AppContent />
          </Router>
        </ExpenseProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}

export default App;
