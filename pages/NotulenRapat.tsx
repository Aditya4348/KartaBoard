import React, { useState, useMemo, useRef, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyNotulen, dummyMembers } from '../utils/dummyData';
import { Notulen, Member, Settings, OrganizationRole } from '../types';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import NotulenPDF from '../components/ui/NotulenPDF';

// Icons
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;


const defaultSettings: Settings = {
  organizationName: 'Karang Taruna Tunas Bangsa',
  address: 'Desa Konoha, Kecamatan Cikelet',
  contact: 'katar.tunasbangsa@email.com | 0812-3456-7890',
  logoUrl: 'https://cdn-icons-png.flaticon.com/512/9901/9901844.png',
};


const NotulenForm: React.FC<{ notulen: Partial<Notulen> | null, members: Member[], onSave: (notulen: Notulen) => void, onCancel: () => void }> = ({ notulen, members, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partial<Notulen>>(notulen || { title: '', date: new Date().toISOString().split('T')[0], location: '', leader: '', attendees: [], agenda: '', decisions: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAttendeeChange = (memberId: string) => {
        setFormData(prev => {
            const currentAttendees = prev.attendees || [];
            const newAttendees = currentAttendees.includes(memberId)
                ? currentAttendees.filter(id => id !== memberId)
                : [...currentAttendees, memberId];
            return { ...prev, attendees: newAttendees };
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newNotulen: Notulen = {
            id: notulen?.id || `NOT${Date.now()}`,
            ...formData,
        } as Notulen;
        onSave(newNotulen);
    };

    const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="title" className="block text-sm font-medium">Judul Rapat</label>
                    <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className={inputClass} required />
                </div>
                <div>
                    <label htmlFor="date" className="block text-sm font-medium">Tanggal</label>
                    <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className={inputClass} required />
                </div>
                <div>
                    <label htmlFor="location" className="block text-sm font-medium">Lokasi</label>
                    <input type="text" name="location" id="location" value={formData.location} onChange={handleChange} className={inputClass} required />
                </div>
                 <div>
                    <label htmlFor="leader" className="block text-sm font-medium">Pimpinan Rapat</label>
                    <input type="text" name="leader" id="leader" value={formData.leader} onChange={handleChange} className={inputClass} required />
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium">Daftar Hadir</label>
                <div className="mt-2 p-3 border border-slate-300 dark:border-slate-600 rounded-lg max-h-40 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-2">
                        {members.map(member => (
                             <label key={member.id} className="flex items-center space-x-2">
                                <input type="checkbox"
                                    checked={(formData.attendees || []).includes(member.id)}
                                    onChange={() => handleAttendeeChange(member.id)}
                                    className="h-4 w-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                                />
                                <span className="text-sm">{member.name}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
            <div>
                <label htmlFor="agenda" className="block text-sm font-medium">Agenda Pembahasan</label>
                <textarea name="agenda" id="agenda" value={formData.agenda} onChange={handleChange} rows={4} className={inputClass} required placeholder="Gunakan baris baru untuk setiap poin agenda..." />
            </div>
            <div>
                <label htmlFor="decisions" className="block text-sm font-medium">Hasil Keputusan</label>
                <textarea name="decisions" id="decisions" value={formData.decisions} onChange={handleChange} rows={4} className={inputClass} required placeholder="Gunakan baris baru untuk setiap poin keputusan..." />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
                <Button type="submit">Simpan</Button>
            </div>
        </form>
    );
};

const AddNotulenCard: React.FC<{onClick: () => void}> = ({ onClick }) => (
    <button onClick={onClick} className="w-full h-full min-h-[180px] bg-transparent border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex flex-col items-center justify-center text-slate-500 hover:border-primary-500 hover:text-primary-500 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <AddIcon/>
        <span className="mt-2 font-semibold">Tambah Notulen Baru</span>
    </button>
);

const NotulenCard: React.FC<{notulen: Notulen, onEdit: (notulen: Notulen) => void, onDelete: (id: string) => void, onDownload: (notulen: Notulen) => void}> = ({ notulen, onEdit, onDelete, onDownload }) => {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-5 border border-slate-200 dark:border-slate-700 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">{notulen.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{new Date(notulen.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Lokasi: {notulen.location}</p>
                 <p className="text-sm text-slate-500 dark:text-slate-400">Dihadiri: {notulen.attendees.length} orang</p>
            </div>
            <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <button onClick={() => onDownload(notulen)} className="text-green-600 hover:text-green-800 p-1.5 rounded-full hover:bg-green-100 dark:hover:bg-slate-700" title="Unduh PDF"><DownloadIcon /></button>
                <button onClick={() => onEdit(notulen)} className="text-primary-600 hover:text-primary-800 p-1.5 rounded-full hover:bg-primary-100 dark:hover:bg-slate-700" title="Edit"><EditIcon /></button>
                <button onClick={() => onDelete(notulen.id)} className="text-red-600 hover:text-red-800 p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-slate-700" title="Hapus"><DeleteIcon /></button>
            </div>
        </div>
    );
};

const NotulenRapat: React.FC = () => {
    const [notulenList, setNotulenList] = useLocalStorage<Notulen[]>('notulen', dummyNotulen);
    const [members] = useLocalStorage<Member[]>('members', dummyMembers);
    const [settings] = useLocalStorage<Settings>('settings', defaultSettings);
    const [structure] = useLocalStorage<OrganizationRole[]>('organizationStructure', []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingNotulen, setEditingNotulen] = useState<Notulen | null>(null);
    const [notulenToPrint, setNotulenToPrint] = useState<Notulen | null>(null);
    const pdfRef = useRef<HTMLDivElement>(null);

    const handleOpenModal = (notulen: Notulen | null = null) => {
        setEditingNotulen(notulen);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingNotulen(null);
        setIsModalOpen(false);
    };

    const handleSaveNotulen = (notulen: Notulen) => {
        if (editingNotulen) {
            setNotulenList(notulenList.map(n => n.id === notulen.id ? notulen : n));
        } else {
            setNotulenList([...notulenList, notulen]);
        }
        handleCloseModal();
    };

    const handleDeleteNotulen = (id: string) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus notulen ini?')) {
            setNotulenList(notulenList.filter(n => n.id !== id));
        }
    };

    const handleDownloadPdf = (notulen: Notulen) => {
        setNotulenToPrint(notulen);
    };

    useEffect(() => {
        if (notulenToPrint && pdfRef.current) {
            html2canvas(pdfRef.current, { scale: 3, useCORS: true }).then(canvas => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pdfWidth = 210;
                const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                pdf.save(`Notulen-${notulenToPrint.title.replace(/\s/g, '_')}.pdf`);
                setNotulenToPrint(null);
            });
        }
    }, [notulenToPrint]);

    const sortedNotulen = useMemo(() => {
        return notulenList.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [notulenList]);

    return (
        <div className="animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Notulen Rapat</h2>
                    <p className="text-sm text-slate-500">Arsip digital semua hasil dan keputusan rapat.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AddNotulenCard onClick={() => handleOpenModal()} />
                {sortedNotulen.map(notulen => (
                    <NotulenCard key={notulen.id} notulen={notulen} onEdit={handleOpenModal} onDelete={handleDeleteNotulen} onDownload={handleDownloadPdf} />
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingNotulen ? 'Edit Notulen Rapat' : 'Tambah Notulen Baru'}>
                <NotulenForm notulen={editingNotulen} members={members} onSave={handleSaveNotulen} onCancel={handleCloseModal} />
            </Modal>

            {/* Hidden component for generating PDF */}
            {notulenToPrint && (
                <div style={{ position: 'fixed', left: '-9999px', top: '-9999px', width: '210mm' }}>
                    <div ref={pdfRef}>
                        <NotulenPDF notulen={notulenToPrint} settings={settings} structure={structure} members={members} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotulenRapat;