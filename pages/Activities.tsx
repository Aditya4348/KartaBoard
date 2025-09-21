import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyActivities } from '../utils/dummyData';
import { Activity, ActivityStatus } from '../types';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

// Icons
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;


const ActivityForm: React.FC<{ activity: Partial<Activity> | null, onSave: (activity: Activity) => void, onCancel: () => void }> = ({ activity, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partial<Activity>>(activity || { title: '', date: '', description: '', participants: 0, budget: 0, status: ActivityStatus.PLANNED });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const parsedValue = name === 'participants' || name === 'budget' ? parseInt(value, 10) : value;
        setFormData(prev => ({ ...prev, [name]: parsedValue }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newActivity: Activity = {
            id: activity?.id || `ACT${Date.now()}`,
            ...formData,
        } as Activity;
        onSave(newActivity);
    };

    const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="title" className="block text-sm font-medium">Judul Kegiatan</label>
                <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="date" className="block text-sm font-medium">Tanggal</label>
                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="description" className="block text-sm font-medium">Deskripsi</label>
                <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={3} className={inputClass} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="participants" className="block text-sm font-medium">Jumlah Peserta</label>
                    <input type="number" name="participants" id="participants" value={formData.participants} onChange={handleChange} className={inputClass} required />
                </div>
                <div>
                    <label htmlFor="budget" className="block text-sm font-medium">Anggaran (Rp)</label>
                    <input type="number" name="budget" id="budget" value={formData.budget} onChange={handleChange} className={inputClass} required />
                </div>
            </div>
            <div>
                <label htmlFor="status" className="block text-sm font-medium">Status</label>
                <select name="status" id="status" value={formData.status} onChange={handleChange} className={inputClass}>
                    {Object.values(ActivityStatus).map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
                <Button type="submit">Simpan</Button>
            </div>
        </form>
    );
};

const ActivityCard: React.FC<{activity: Activity, onEdit: (activity: Activity) => void, onDelete: (id: string) => void}> = ({ activity, onEdit, onDelete }) => {
    
    const getStatusColor = (status: ActivityStatus) => {
        switch (status) {
            case ActivityStatus.ACTIVE: return 'green';
            case ActivityStatus.COMPLETED: return 'blue';
            case ActivityStatus.PLANNED: return 'yellow';
            default: return 'yellow';
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-5 border border-slate-200 dark:border-slate-700 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div>
                <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white pr-2">{activity.title}</h3>
                    <Badge text={activity.status} color={getStatusColor(activity.status)} />
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{new Date(activity.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{activity.description}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400">
                    <span><span className="font-semibold">Budget:</span> Rp {activity.budget.toLocaleString('id-ID')}</span>
                    <span><span className="font-semibold">Peserta:</span> {activity.participants}</span>
                </div>
                 <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={() => onEdit(activity)} className="text-primary-600 hover:text-primary-800 p-1.5 rounded-full hover:bg-primary-100 dark:hover:bg-slate-700" title="Edit"><EditIcon /></button>
                    <button onClick={() => onDelete(activity.id)} className="text-red-600 hover:text-red-800 p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-slate-700" title="Hapus"><DeleteIcon /></button>
                </div>
            </div>
        </div>
    );
};

const AddActivityCard: React.FC<{onClick: () => void}> = ({ onClick }) => (
    <button onClick={onClick} className="w-full h-full bg-transparent border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex flex-col items-center justify-center text-slate-500 hover:border-primary-500 hover:text-primary-500 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <AddIcon/>
        <span className="mt-2 font-semibold">Tambah Kegiatan Baru</span>
    </button>
);


const Activities: React.FC = () => {
    const [activities, setActivities] = useLocalStorage<Activity[]>('activities', dummyActivities);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
    const [filter, setFilter] = useState<ActivityStatus | 'all'>('all');

    const handleOpenModal = (activity: Activity | null = null) => {
        setEditingActivity(activity);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingActivity(null);
        setIsModalOpen(false);
    };

    const handleSaveActivity = (activity: Activity) => {
        if (editingActivity) {
            setActivities(activities.map(a => a.id === activity.id ? activity : a));
        } else {
            setActivities([...activities, activity]);
        }
        handleCloseModal();
    };

    const handleDeleteActivity = (id: string) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus kegiatan ini?')) {
            setActivities(activities.filter(a => a.id !== id));
        }
    };
    
    const filteredActivities = useMemo(() => {
        const sorted = activities.slice().sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        if (filter === 'all') return sorted;
        return sorted.filter(activity => activity.status === filter);
    }, [activities, filter]);

    return (
        <div className="animate-fadeIn">
            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Manajemen Kegiatan</h2>
                    <p className="text-sm text-slate-500">Lihat dan kelola semua rencana kegiatan organisasi.</p>
                </div>
                <div className="flex items-center gap-4">
                     <select 
                        value={filter} 
                        onChange={(e) => setFilter(e.target.value as ActivityStatus | 'all')}
                        className="px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                        <option value="all">Semua Status</option>
                        {Object.values(ActivityStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <AddActivityCard onClick={() => handleOpenModal()} />
                {filteredActivities.map(activity => (
                    <ActivityCard key={activity.id} activity={activity} onEdit={handleOpenModal} onDelete={handleDeleteActivity} />
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingActivity ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}>
                <ActivityForm activity={editingActivity} onSave={handleSaveActivity} onCancel={handleCloseModal} />
            </Modal>
        </div>
    );
};

export default Activities;