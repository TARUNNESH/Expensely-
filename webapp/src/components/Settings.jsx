import React from 'react';
import { User, Bell, Shield, Moon, Sun, LogOut, LogIn } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, logout, loginWithGoogle } = useAuth();
  const { 
    darkMode, 
    setDarkMode, 
    currency, 
    setCurrency, 
    notifications, 
    toggleNotification 
  } = useSettings();
  
  const isLoggedIn = !!user;

  const ToggleSwitch = ({ checked, onChange }) => (
    <div 
      className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors duration-300 ease-in-out ${checked ? 'bg-accent-primary' : 'bg-white/10'}`}
      onClick={onChange}
    >
      <div 
        className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${checked ? 'translate-x-6' : 'translate-x-0'}`}
      />
    </div>
  );

  return (
    <div className="animate-fade-in pb-8">
      <h2 className="text-gradient text-2xl font-bold mb-6">Settings</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Account Settings */}
        <div className="glass-panel p-6 flex flex-col gap-6">
          <div className="flex items-center gap-3 border-b border-border-glass pb-4">
            <User className="text-accent-primary" size={24} />
            <h3 className="text-lg font-medium text-text-primary">Account</h3>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-primary font-medium">Authentication Status</p>
              <p className="text-sm text-text-secondary">{isLoggedIn ? `Logged in as ${user.displayName || user.email}` : 'Currently signed out'}</p>
            </div>
            <button 
              className="btn btn-glass"
              style={{ width: '100%', marginTop: '0.5rem', color: isLoggedIn ? 'var(--danger)' : 'var(--text-primary)' }}
              onClick={async () => {
                try {
                  if (isLoggedIn) {
                    await logout();
                  } else {
                    await loginWithGoogle();
                  }
                } catch (err) {
                  toast.error(err.message || 'Action failed.');
                }
              }}
            >
              {isLoggedIn ? <><LogOut size={16} /> Sign Out</> : <><LogIn size={16} /> Sign In with Google</>}
            </button>
          </div>

          <div className="flex items-center justify-between mt-2">
            <div>
              <p className="text-text-primary font-medium">Default Currency</p>
              <p className="text-sm text-text-secondary">Base currency for tracking</p>
            </div>
            <select 
              className="bg-bg-primary border border-border-glass text-text-primary rounded-md p-2 outline-none focus:border-accent-primary transition-colors cursor-pointer"
              value={currency}
              onChange={(e) => {
                setCurrency(e.target.value);
                toast.success(`Currency changed to ${e.target.value}`);
              }}
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="JPY">JPY (¥)</option>
            </select>
          </div>
        </div>

        {/* Preferences */}
        <div className="glass-panel p-6 flex flex-col gap-6">
          <div className="flex items-center gap-3 border-b border-border-glass pb-4">
            <Shield className="text-accent-secondary" size={24} />
            <h3 className="text-lg font-medium text-text-primary">Preferences</h3>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {darkMode ? <Moon size={18} className="text-text-secondary" /> : <Sun size={18} className="text-warning" />}
              <div>
                <p className="text-text-primary font-medium">Theme</p>
                <p className="text-sm text-text-secondary">Toggle dark/light mode</p>
              </div>
            </div>
            <ToggleSwitch checked={darkMode} onChange={() => {
              setDarkMode(!darkMode);
              toast.success(`${!darkMode ? 'Dark' : 'Light'} mode enabled`);
            }} />
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-panel p-6 flex flex-col gap-6 lg:col-span-2">
          <div className="flex items-center gap-3 border-b border-border-glass pb-4">
            <Bell className="text-warning" size={24} />
            <h3 className="text-lg font-medium text-text-primary">Notifications</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-border-glass hover:bg-white/10 transition-colors">
              <div>
                <p className="text-text-primary font-medium">Budget Alerts</p>
                <p className="text-xs text-text-muted mt-1">When near limits</p>
              </div>
              <ToggleSwitch checked={notifications.budgetAlerts} onChange={() => {
                toggleNotification('budgetAlerts');
                toast.success(`Budget alerts ${!notifications.budgetAlerts ? 'enabled' : 'disabled'}`);
              }} />
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-border-glass hover:bg-white/10 transition-colors">
              <div>
                <p className="text-text-primary font-medium">Group Updates</p>
                <p className="text-xs text-text-muted mt-1">New shared expenses</p>
              </div>
              <ToggleSwitch checked={notifications.groupUpdates} onChange={() => {
                toggleNotification('groupUpdates');
                toast.success(`Group updates ${!notifications.groupUpdates ? 'enabled' : 'disabled'}`);
              }} />
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-border-glass hover:bg-white/10 transition-colors">
              <div>
                <p className="text-text-primary font-medium">Monthly Reports</p>
                <p className="text-xs text-text-muted mt-1">End of month summary</p>
              </div>
              <ToggleSwitch checked={notifications.monthlyReports} onChange={() => {
                toggleNotification('monthlyReports');
                toast.success(`Monthly reports ${!notifications.monthlyReports ? 'enabled' : 'disabled'}`);
              }} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
