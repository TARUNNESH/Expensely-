import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, ChevronRight, QrCode, X, DollarSign, UserPlus, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { createGroup, getGroups, addGroupExpense, getGroupExpenses, deleteGroup, deleteGroupExpense } from '../services/groupService';
import toast from 'react-hot-toast';

const AddExpenseForm = ({ selectedGroup, onSubmit }) => {
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expensePaidBy, setExpensePaidBy] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!expenseDesc || !expenseAmount || !expensePaidBy) return;
    onSubmit({
      description: expenseDesc,
      amount: Number(expenseAmount),
      paidBy: expensePaidBy,
      date: new Date().toISOString()
    });
    setExpenseDesc('');
    setExpenseAmount('');
    setExpensePaidBy('');
  };

  return (
    <motion.form 
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-bg-primary border border-border-subtle p-4 rounded-xl mb-4 flex flex-col gap-3"
      onSubmit={handleSubmit}
    >
      <div>
        <input 
          type="text" 
          placeholder="What was this for? (e.g. Dinner)" 
          value={expenseDesc}
          onChange={(e) => setExpenseDesc(e.target.value)}
          required
          className="w-full bg-bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-primary"
        />
      </div>
      <div className="flex gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <DollarSign size={14} className="text-text-muted" />
          </div>
          <input 
            type="number" 
            step="0.01"
            placeholder="Amount" 
            value={expenseAmount}
            onChange={(e) => setExpenseAmount(e.target.value)}
            required
            className="w-full bg-bg-surface border border-border-subtle rounded-lg pl-8 pr-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-primary"
          />
        </div>
        <select 
          value={expensePaidBy}
          onChange={(e) => setExpensePaidBy(e.target.value)}
          required
          className="flex-1 bg-bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-primary"
        >
          <option value="" disabled>Paid by...</option>
          {selectedGroup.members.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-primary text-sm py-2 mt-1">
        Save Expense
      </button>
    </motion.form>
  );
};

const CreateGroupForm = ({ onCancel, onSubmit, currentUser }) => {
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupMembers, setNewGroupMembers] = useState([
    { id: Date.now().toString(), name: currentUser?.displayName || 'Me' }
  ]);

  const handleUpdateMemberName = (id, name) => {
    setNewGroupMembers(newGroupMembers.map(m => m.id === id ? { ...m, name } : m));
  };
  
  const handleRemoveMember = (id) => {
    setNewGroupMembers(newGroupMembers.filter(m => m.id !== id));
  };

  const handleAddMemberInput = () => {
    setNewGroupMembers([...newGroupMembers, { id: Date.now().toString(), name: '' }]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newGroupName.trim() || newGroupMembers.length === 0) return;
    const validMembers = newGroupMembers.filter(m => m.name.trim() !== '');
    if (validMembers.length === 0) return;
    onSubmit(newGroupName, validMembers);
  };

  return (
    <motion.div 
      initial={{ scale: 0.9, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.9, y: 20 }}
      className="bg-bg-surface border border-border-subtle rounded-xl p-6 shadow-2xl w-full max-w-md relative flex flex-col"
    >
      <button 
        onClick={onCancel}
        className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors"
      >
        <X size={20} />
      </button>
      
      <h3 className="text-xl font-bold text-text-primary mb-4">Create New Group</h3>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Group Name</label>
          <input 
            type="text" 
            placeholder="e.g. Miami Trip 🌴" 
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            required
            className="w-full bg-bg-primary border border-border-subtle rounded-lg px-4 py-2 text-text-primary focus:outline-none focus:border-accent-primary"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">Members</label>
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
            {newGroupMembers.map((member) => (
              <div key={member.id} className="flex items-center gap-2">
                <input 
                  type="text" 
                  placeholder="Member Name" 
                  value={member.name}
                  onChange={(e) => handleUpdateMemberName(member.id, e.target.value)}
                  required
                  className="flex-1 bg-bg-primary border border-border-subtle rounded-lg px-4 py-2 text-text-primary focus:outline-none focus:border-accent-primary"
                />
                {newGroupMembers.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => handleRemoveMember(member.id)}
                    className="p-2 text-text-muted hover:text-error transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button 
            type="button"
            onClick={handleAddMemberInput}
            className="mt-2 text-accent-secondary text-sm flex items-center gap-1 hover:underline"
          >
            <UserPlus size={14} /> Add another member
          </button>
        </div>

        <button type="submit" className="btn btn-primary mt-2">
          Create Group
        </button>
      </form>
    </motion.div>
  );
};

const Groups = () => {
  const { user } = useAuth();
  const { formatCurrency } = useSettings();
  
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  
  // Selected Group Expenses
  const [selectedGroupExpenses, setSelectedGroupExpenses] = useState([]);

  useEffect(() => {
    if (user) {
      loadGroups();
    }
  }, [user]);

  const loadGroups = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const fetchedGroups = await getGroups(user.uid);
      
      const groupsWithBalances = await Promise.all(fetchedGroups.map(async (g) => {
        const expenses = await getGroupExpenses(g.id);
        let totalSpent = 0;
        let mySpent = 0;
        
        // Find if user is in this group (by name matching, or just the first member)
        const me = g.members.find(m => m.name === (user?.displayName || 'Me')) || g.members[0];
        
        expenses.forEach(e => {
          totalSpent += Number(e.amount);
          if (me && e.paidBy === me.id) {
            mySpent += Number(e.amount);
          }
        });
        
        const myShare = g.members.length > 0 ? (totalSpent / g.members.length) : 0;
        const myBalance = mySpent - myShare;
        
        return { ...g, myBalance, expenses };
      }));
      
      setGroups(groupsWithBalances);
    } catch (err) {
      console.error(err);
    }
    if (!silent) setLoading(false);
  };

  const handleCreateGroup = async (name, members) => {
    // Optimistic UI Update
    setIsCreatingGroup(false);
    
    // Add temporary group to UI
    const tempGroup = {
      id: 'temp-' + Date.now(),
      name,
      members,
      myBalance: 0,
      expenses: []
    };
    setGroups(prev => [...prev, tempGroup]);
    
    // Run API call in background
    createGroup(name, members, user.uid)
      .then(() => {
        toast.success('Group created successfully!');
        loadGroups(true);
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to create group');
        // Revert optimistic update
        setGroups(prev => prev.filter(g => g.id !== tempGroup.id));
      });
  };

  const handleAddExpense = async (expenseData) => {
    try {
      await addGroupExpense(selectedGroup.id, expenseData);
      setIsAddingExpense(false);
      
      // Reload groups to update balances (silently)
      await loadGroups(true);
      
      // Update selected group in modal
      const expenses = await getGroupExpenses(selectedGroup.id);
      setSelectedGroupExpenses(expenses);
      toast.success('Expense added to group');
      
    } catch (err) {
      console.error(err);
      toast.error('Failed to add expense');
    }
  };

  const openGroupDetails = (group) => {
    setSelectedGroup(group);
    setSelectedGroupExpenses(group.expenses || []);
  };

  const handleDeleteExpense = async (expenseId) => {
    if (window.confirm('Delete this expense?')) {
      // Optimistic UI update
      setSelectedGroupExpenses(prev => prev.filter(e => e.id !== expenseId));
      
      // Background API call
      deleteGroupExpense(selectedGroup.id, expenseId)
        .then(() => {
          toast.success('Expense deleted');
          loadGroups(true); // reload to update balances
        })
        .catch(err => {
          console.error(err);
          toast.error('Failed to delete expense');
          // Revert if needed (or just reload)
          loadGroups(true);
        });
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (window.confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
      // Optimistic UI update
      setSelectedGroup(null);
      setGroups(prevGroups => prevGroups.filter(g => g.id !== groupId));
      
      // Run API call in background
      deleteGroup(groupId)
        .then(() => {
          toast.success('Group removed');
          loadGroups(true);
        })
        .catch((err) => {
          console.error('Error deleting group:', err);
          toast.error('Failed to remove group');
          loadGroups(true); // reload to get it back
        });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="pb-8 relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-gradient text-2xl font-bold">Group Expenses</h2>
        <motion.button 
          whileHover={{ scale: 1.05 }} 
          whileTap={{ scale: 0.95 }} 
          className="btn btn-primary text-sm py-2"
          onClick={() => setIsCreatingGroup(true)}
        >
          <Plus size={16} /> New Group
        </motion.button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-text-secondary">Loading groups...</div>
      ) : groups.length === 0 ? (
        <div className="text-center py-10 text-text-secondary glass-panel">
          No groups yet. Create one to start splitting expenses!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {groups.map((group) => (
            <motion.div 
              key={group.id}
              variants={itemVariants}
              className="glass-panel p-5 flex items-center justify-between cursor-pointer hover:border-accent-primary transition-colors"
              onClick={() => openGroupDetails(group)}
            >
              <div className="flex items-center gap-4">
                <div className="bg-accent-primary/10 p-3 rounded-full text-accent-secondary">
                  <Users size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-text-primary">{group.name}</h3>
                  <p className="text-sm text-text-secondary">{group.members.length} members</p>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-xs text-text-secondary mb-1">My Balance</p>
                  <p className={`font-bold ${group.myBalance > 0 ? 'text-success' : group.myBalance < 0 ? 'text-error' : 'text-text-primary'}`}>
                    {group.myBalance > 0 ? '+' : ''}{group.myBalance === 0 ? formatCurrency(0) : formatCurrency(Math.abs(group.myBalance))}
                  </p>
                </div>
                
                <ChevronRight className="text-text-muted" size={20} />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Group Modal Overlay */}
      <AnimatePresence>
        {isCreatingGroup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          >
            <CreateGroupForm 
              onCancel={() => setIsCreatingGroup(false)}
              onSubmit={handleCreateGroup}
              currentUser={user}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Group Details / Expense Modal Overlay */}
      <AnimatePresence>
        {selectedGroup && !isCreatingGroup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-bg-surface border border-border-subtle rounded-xl p-6 shadow-2xl w-full max-w-lg relative flex flex-col max-h-[90vh]"
            >
              <button 
                onClick={() => {
                  setSelectedGroup(null);
                  setIsAddingExpense(false);
                }}
                className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors"
              >
                <X size={20} />
              </button>
              
              <div className="flex justify-between items-center mb-1 pr-8">
                <h3 className="text-2xl font-bold text-accent-secondary">{selectedGroup.name}</h3>
                <button 
                  onClick={() => handleDeleteGroup(selectedGroup.id)}
                  className="text-text-muted hover:text-error transition-colors p-2"
                  title="Delete Group"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <p className="text-text-secondary text-sm mb-6">
                Members: {selectedGroup.members.map(m => m.name).join(', ')}
              </p>
              
              <div className="flex justify-between items-center bg-bg-primary p-4 rounded-xl border border-border-subtle mb-6">
                <div>
                  <p className="text-sm text-text-secondary">My Balance</p>
                  <p className={`text-xl font-bold ${selectedGroup.myBalance > 0 ? 'text-success' : selectedGroup.myBalance < 0 ? 'text-error' : 'text-text-primary'}`}>
                    {selectedGroup.myBalance > 0 ? '+' : ''}{selectedGroup.myBalance === 0 ? formatCurrency(0) : formatCurrency(Math.abs(selectedGroup.myBalance))}
                  </p>
                </div>
                
                {selectedGroup.myBalance < 0 && (
                  <button className="bg-white/5 p-3 rounded-full hover:bg-accent-primary/20 text-accent-primary transition-colors" title="Settle Up via QR">
                    <QrCode size={24} />
                  </button>
                )}
              </div>

              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-text-primary">Expenses</h4>
                <button 
                  onClick={() => setIsAddingExpense(!isAddingExpense)}
                  className="text-sm bg-accent-primary text-white px-3 py-1 rounded-lg hover:bg-accent-secondary transition-colors"
                >
                  {isAddingExpense ? 'Cancel' : 'Add Expense'}
                </button>
              </div>

              {isAddingExpense && (
                <AddExpenseForm 
                  selectedGroup={selectedGroup} 
                  onSubmit={handleAddExpense} 
                />
              )}

              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {selectedGroupExpenses.length === 0 ? (
                  <p className="text-center text-text-muted text-sm py-4">No expenses yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {selectedGroupExpenses.map(expense => {
                      const payer = selectedGroup.members.find(m => m.id === expense.paidBy);
                      return (
                        <div key={expense.id} className="flex justify-between items-center p-3 bg-bg-primary rounded-lg border border-border-subtle">
                          <div>
                            <p className="font-medium text-text-primary text-sm">{expense.description}</p>
                            <p className="text-xs text-text-secondary">Paid by {payer?.name || 'Unknown'}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <p className="font-bold text-text-primary">{formatCurrency(Number(expense.amount))}</p>
                            <button 
                              onClick={() => handleDeleteExpense(expense.id)}
                              className="text-text-muted hover:text-error transition-colors p-1"
                              title="Delete Expense"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
              
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Groups;
