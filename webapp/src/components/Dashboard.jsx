import React from 'react';
import { motion } from 'framer-motion';
import { Download, Award, TrendingUp, Zap, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getGroups, getGroupExpenses } from '../services/groupService';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { useExpense } from '../context/ExpenseContext';
import { useSettings } from '../context/SettingsContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user } = useAuth();
  const { expenses } = useExpense();
  const { formatCurrency, currency } = useSettings();
  
  const [groupExpenses, setGroupExpenses] = React.useState([]);

  React.useEffect(() => {
    if (!user) return;
    const fetchGroupData = async () => {
      try {
        const groups = await getGroups(user.uid);
        let myGroupExpenses = [];
        
        for (const g of groups) {
          const groupExps = await getGroupExpenses(g.id);
          const me = g.members.find(m => m.name === (user.displayName || 'Me')) || g.members[0];
          
          if (me) {
            const paidByMe = groupExps.filter(e => e.paidBy === me.id);
            paidByMe.forEach(e => {
              myGroupExpenses.push({
                ...e,
                amount: Number(e.amount),
                category: 'Group',
                merchant: e.description || 'Group Expense',
                date: e.date ? e.date.split('T')[0] : new Date().toISOString().split('T')[0]
              });
            });
          }
        }
        setGroupExpenses(myGroupExpenses);
      } catch (err) {
        console.error(err);
      }
    };
    fetchGroupData();
  }, [user]);

  const allExpenses = [...expenses, ...groupExpenses];

  // Aggregate Data for Category Chart
  const categoryTotals = {};
  allExpenses.forEach(exp => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
  });

  const categories = Object.keys(categoryTotals);
  const categoryData = Object.values(categoryTotals);
  const bgColors = ['#10b981', '#38bdf8', '#8b5cf6', '#f59e0b', '#ec4899', '#f43f5e'];

  const doughnutData = {
    labels: categories.length ? categories : ['No Data'],
    datasets: [
      {
        data: categoryData.length ? categoryData : [1],
        backgroundColor: categoryData.length ? bgColors.slice(0, categories.length) : ['#334155'],
        borderWidth: 0,
        hoverOffset: 4
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20 } } },
    cutout: '75%',
  };

  // Aggregate Data for Line Chart (by Date)
  const dateTotals = {};
  allExpenses.forEach(exp => {
    dateTotals[exp.date] = (dateTotals[exp.date] || 0) + exp.amount;
  });

  const sortedDates = Object.keys(dateTotals).sort();
  const dateData = sortedDates.map(date => dateTotals[date]);

  const lineChartData = {
    labels: sortedDates.length ? sortedDates : ['No Data'],
    datasets: [
      {
        label: `Daily Spending (${currency})`,
        data: dateData.length ? dateData : [0],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, title: { display: false } },
    scales: {
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
    }
  };

  const exportData = () => {
    if (allExpenses.length === 0) return alert('No expenses to export.');
    let csvContent = "data:text/csv;charset=utf-8,Date,Amount,Merchant,Category\n";
    allExpenses.forEach(exp => {
      csvContent += `${exp.date},${exp.amount},"${exp.merchant}","${exp.category}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "expensely_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalSpent = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const getLevelInfo = (amount) => {
    if (amount < 100) return { level: 1, title: 'Starter', color: '#10b981' };
    if (amount < 500) return { level: 2, title: 'Saver', color: '#3b82f6' };
    if (amount < 1000) return { level: 3, title: 'Balanced', color: '#f59e0b' };
    if (amount < 2500) return { level: 4, title: 'Comfortable', color: '#8b5cf6' };
    if (amount < 5000) return { level: 5, title: 'Luxury Mode', color: '#ec4899' };
    return { level: 6, title: 'High Roller', color: '#f43f5e' };
  };

  const currentLevel = getLevelInfo(totalSpent);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      <div className="dashboard-header">
        <h2 className="text-gradient" style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>Dashboard Overview</h2>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={exportData} className="btn btn-primary">
          <Download size={18} /> Export CSV
        </motion.button>
      </div>

      {/* Gamification / Milestones */}
      <motion.div variants={itemVariants} className="metrics-grid">
        <div className="glass-panel metric-card">
          <div className="metric-icon-wrapper streak">
            <Award size={28} />
          </div>
          <div className="metric-info">
            <p className="label">Total Expenses</p>
            <p className="value">{allExpenses.length}</p>
          </div>
        </div>
        
        <div className="glass-panel metric-card">
          <div className="metric-icon-wrapper budget">
            <TrendingUp size={28} />
          </div>
          <div className="metric-info">
            <p className="label">Total Spent</p>
            <p className="value" style={{ color: 'var(--accent-secondary)' }}>{formatCurrency(totalSpent)}</p>
          </div>
        </div>
        
        <div className="glass-panel metric-card">
          <div className="metric-icon-wrapper level">
            <Zap size={28} style={{ color: currentLevel.color }} />
          </div>
          <div className="metric-info">
            <p className="label">Level {currentLevel.level}</p>
            <p className="value" style={{ color: currentLevel.color }}>{currentLevel.title}</p>
          </div>
        </div>
      </motion.div>
      
      <motion.div variants={itemVariants} className="charts-grid">
        <div className="glass-panel chart-card">
          <h3>Spending Trend</h3>
          <div className="chart-container">
            {allExpenses.length > 0 ? (
               <Line data={lineChartData} options={lineChartOptions} />
            ) : (
               <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--text-muted)' }}>
                 <FileText size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                 <p>No expenses logged yet. Scan a receipt!</p>
               </div>
            )}
          </div>
        </div>
        
        <div className="glass-panel chart-card">
          <h3>By Category</h3>
          <div className="chart-container">
            {allExpenses.length > 0 ? (
              <Doughnut data={doughnutData} options={doughnutOptions} />
            ) : (
               <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--text-muted)' }}>
                 <div style={{ width: '150px', height: '150px', borderRadius: '50%', border: '10px solid var(--border-subtle)' }}></div>
                 <p style={{ marginTop: '1rem' }}>No data</p>
               </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
