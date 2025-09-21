import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyTransactions } from '../utils/dummyData';
import { Transaction, TransactionType } from '../types';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import FinanceChart from '../components/FinanceChart';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

// Icons
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const IncomeIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>;
const ExpenseIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>;
const BalanceIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;

const TransactionForm: React.FC<{ transaction: Partial<Transaction> | null, onSave: (transaction: Transaction) => void, onCancel: () => void }> = ({ transaction, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partial<Transaction>>(transaction || { date: new Date().toISOString().split('T')[0], description: '', type: TransactionType.INCOME, amount: 0, category: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const parsedValue = name === 'amount' ? parseFloat(value) : value;
        setFormData(prev => ({ ...prev, [name]: parsedValue }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newTransaction: Transaction = {
            id: transaction?.id || `TRN${Date.now()}`,
            ...formData,
        } as Transaction;
        onSave(newTransaction);
    };

    const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="date" className="block text-sm font-medium">Tanggal</label>
                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="description" className="block text-sm font-medium">Keterangan</label>
                <input type="text" name="description" id="description" value={formData.description} onChange={handleChange} className={inputClass} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="type" className="block text-sm font-medium">Jenis</label>
                    <select name="type" id="type" value={formData.type} onChange={handleChange} className={inputClass}>
                        {Object.values(TransactionType).map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium">Jumlah (Rp)</label>
                    <input type="number" name="amount" id="amount" value={formData.amount} onChange={handleChange} className={inputClass} required min="0"/>
                </div>
            </div>
             <div>
                <label htmlFor="category" className="block text-sm font-medium">Kategori</label>
                <input type="text" name="category" id="category" value={formData.category} onChange={handleChange} className={inputClass} required placeholder="e.g., Iuran, Donasi, Operasional"/>
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
                <Button type="submit">Simpan</Button>
            </div>
        </form>
    );
};

const Finance: React.FC = () => {
    const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', dummyTransactions);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
    
    const handleSaveTransaction = (transaction: Transaction) => {
        setTransactions(prev => [...prev, transaction].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setIsModalOpen(false);
    };

    const filteredTransactions = useMemo(() => {
        return transactions
            .filter(t => {
                if (filterType === 'all') return true;
                return t.type === filterType;
            })
            .filter(t => 
                t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.category.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [transactions, searchTerm, filterType]);

    const { totalIncome, totalExpense, balance } = useMemo(() => {
        const income = transactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
        const expense = transactions.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);
        return {
            totalIncome: income,
            totalExpense: expense,
            balance: income - expense
        };
    }, [transactions]);
    
    return (
        <div className="animate-fadeIn space-y-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <Card title="Total Pemasukan" value={`Rp ${totalIncome.toLocaleString('id-ID')}`} icon={<IncomeIcon />} colorClass="bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-300" />
                <Card title="Total Pengeluaran" value={`Rp ${totalExpense.toLocaleString('id-ID')}`} icon={<ExpenseIcon />} colorClass="bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300" />
                <Card title="Saldo Akhir" value={`Rp ${balance.toLocaleString('id-ID')}`} icon={<BalanceIcon />} colorClass="bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-300" />
            </div>

            <div>
                <FinanceChart data={transactions} />
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Riwayat Transaksi</h3>
                        <p className="text-sm text-slate-500">Lacak semua pemasukan dan pengeluaran dana.</p>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)} icon={<AddIcon/>}>Transaksi Baru</Button>
                </div>

                <div className="flex flex-wrap gap-4 items-center mb-4">
                    <input
                        type="text"
                        placeholder="Cari transaksi..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-1/3 px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                     <select 
                        value={filterType} 
                        onChange={(e) => setFilterType(e.target.value as TransactionType | 'all')}
                        className="px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                        <option value="all">Semua Jenis</option>
                        <option value={TransactionType.INCOME}>Pemasukan</option>
                        <option value={TransactionType.EXPENSE}>Pengeluaran</option>
                    </select>
                </div>
                 <div className="overflow-x-auto">
                    <Table headers={['Tanggal', 'Keterangan', 'Kategori', 'Jenis', 'Jumlah']}>
                        {filteredTransactions.map(t => (
                            <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(t.date).toLocaleDateString('id-ID')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{t.description}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{t.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <Badge text={t.type} color={t.type === TransactionType.INCOME ? 'green' : 'red'} />
                                </td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${t.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'}`}>{`Rp ${t.amount.toLocaleString('id-ID')}`}</td>
                            </tr>
                        ))}
                    </Table>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Tambah Transaksi Baru">
                <TransactionForm transaction={null} onSave={handleSaveTransaction} onCancel={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
};

export default Finance;