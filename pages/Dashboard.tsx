import React from 'react';
import Card from '../components/ui/Card';
import FinanceChart from '../components/FinanceChart';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyMembers, dummyActivities, dummyTransactions } from '../utils/dummyData';
import { Member, Activity, Transaction, TransactionType, ActivityStatus } from '../types';

const MembersIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A5.975 5.975 0 0112 13a5.975 5.975 0 013 5.197M15 21a6 6 0 00-9-5.197"></path></svg>;
const ActivitiesIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>;
const FinanceIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>;

const Dashboard: React.FC = () => {
    const [members] = useLocalStorage<Member[]>('members', dummyMembers);
    const [activities] = useLocalStorage<Activity[]>('activities', dummyActivities);
    const [transactions] = useLocalStorage<Transaction[]>('transactions', dummyTransactions);

    const activeActivities = activities.filter(a => a.status === ActivityStatus.ACTIVE).length;
    
    const totalIncome = transactions
        .filter(t => t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + t.amount, 0);
    
    const cashBalance = totalIncome - totalExpense;

    const recentActivities = activities.slice().sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3);

    const getStatusColor = (status: ActivityStatus) => {
        switch (status) {
            case ActivityStatus.ACTIVE: return 'green';
            case ActivityStatus.COMPLETED: return 'blue';
            case ActivityStatus.PLANNED: return 'yellow';
            default: return 'yellow';
        }
    };

    return (
        <div className="animate-fadeIn">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <Card title="Total Anggota" value={members.length} icon={<MembersIcon />} colorClass="bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300" />
                <Card title="Kegiatan Aktif" value={activeActivities} icon={<ActivitiesIcon />} colorClass="bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-300" />
                <Card title="Saldo Kas" value={`Rp ${cashBalance.toLocaleString('id-ID')}`} icon={<FinanceIcon />} colorClass="bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-300" />
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Finance Chart */}
                <div className="lg:col-span-2">
                    <FinanceChart data={transactions} />
                </div>

                {/* Recent Activities */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">Kegiatan Terbaru</h3>
                    <div className="overflow-x-auto">
                        <Table headers={['Kegiatan', 'Tanggal', 'Status']}>
                            {recentActivities.map(activity => (
                                <tr key={activity.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{activity.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(activity.date).toLocaleDateString('id-ID')}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <Badge text={activity.status} color={getStatusColor(activity.status)} />
                                    </td>
                                </tr>
                            ))}
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;