import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Transaction, TransactionType } from '../types';
import { useTheme } from '../context/ThemeContext';

interface FinanceChartProps {
  data: Transaction[];
}

const FinanceChart: React.FC<FinanceChartProps> = ({ data }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  // Process data to group by month
  const monthlyData = data.reduce((acc, transaction) => {
    const month = new Date(transaction.date).toLocaleString('default', { month: 'short', year: 'numeric' });
    if (!acc[month]) {
      acc[month] = { name: month, Pemasukan: 0, Pengeluaran: 0 };
    }
    if (transaction.type === TransactionType.INCOME) {
      acc[month].Pemasukan += transaction.amount;
    } else {
      acc[month].Pengeluaran += transaction.amount;
    }
    return acc;
  }, {} as Record<string, { name: string; Pemasukan: number; Pengeluaran: number }>);

  const chartData = Object.values(monthlyData).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());

  const tickColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 h-96">
      <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">Grafik Keuangan Bulanan</h3>
        <ResponsiveContainer width="100%" height="90%">
        <BarChart
            data={chartData}
            margin={{
            top: 5,
            right: 20,
            left: 10,
            bottom: 20,
            }}
        >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#334155' : '#e2e8f0'} />
            <XAxis dataKey="name" angle={-30} textAnchor="end" height={50} tick={{ fill: tickColor, fontSize: 12 }} />
            <YAxis tickFormatter={(value) => new Intl.NumberFormat('id-ID').format(value as number)} tick={{ fill: tickColor, fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#1e293b' : '#ffffff',
                borderColor: isDark ? '#334155' : '#e2e8f0',
                borderRadius: '0.75rem',
              }}
              formatter={(value) => `Rp ${new Intl.NumberFormat('id-ID').format(value as number)}`}
              cursor={{ fill: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(203, 213, 225, 0.3)' }}
            />
            <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
            <Bar dataKey="Pemasukan" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Pengeluaran" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
        </ResponsiveContainer>
    </div>
  );
};

export default FinanceChart;