import React, { useState, useMemo, useRef, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyMembers } from '../utils/dummyData';
import { Member, Settings } from '../types';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import IdCard from '../components/ui/IdCard';

// Icons
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;

const MemberForm: React.FC<{ member: Partial<Member> | null, onSave: (member: Member) => void, onCancel: () => void }> = ({ member, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partial<Member>>(member || { name: '', address: '', dob: '', phone: '', occupation: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newMember: Member = {
            id: member?.id || `MEM${Date.now()}`,
            joinDate: member?.joinDate || new Date().toISOString().split('T')[0],
            ...formData,
        } as Member;
        onSave(newMember);
    };

    const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nama Lengkap</label>
                <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="address" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Alamat</label>
                <input type="text" name="address" id="address" value={formData.address} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="dob" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Tanggal Lahir</label>
                <input type="date" name="dob" id="dob" value={formData.dob} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nomor Telepon</label>
                <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
                <label htmlFor="occupation" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Pekerjaan/Pendidikan</label>
                <input type="text" name="occupation" id="occupation" value={formData.occupation} onChange={handleChange} className={inputClass} required />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
                <Button type="submit">Simpan</Button>
            </div>
        </form>
    );
};

const defaultSettings: Settings = {
  organizationName: 'Karang Taruna Tunas Bangsa',
  address: 'Desa Konoha, Kecamatan Cikelet',
  contact: 'katar.tunasbangsa@email.com | 0812-3456-7890',
  logoUrl: 'https://cdn-icons-png.flaticon.com/512/9901/9901844.png',
};


const Members: React.FC = () => {
    const [members, setMembers] = useLocalStorage<Member[]>('members', dummyMembers);
    const [settings] = useLocalStorage<Settings>('settings', defaultSettings);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState<Member | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [cardMember, setCardMember] = useState<Member | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    const handleOpenModal = (member: Member | null = null) => {
        setEditingMember(member);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingMember(null);
        setIsModalOpen(false);
    };

    const handleSaveMember = (member: Member) => {
        if (editingMember) {
            setMembers(members.map(m => m.id === member.id ? member : m));
        } else {
            setMembers([...members, member]);
        }
        handleCloseModal();
    };

    const handleDeleteMember = (id: string) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus anggota ini?')) {
            setMembers(members.filter(m => m.id !== id));
        }
    };
    
    const handleDownloadIdCard = (member: Member) => {
        setCardMember(member);
    };

    useEffect(() => {
        if (cardMember && cardRef.current) {
            html2canvas(cardRef.current, { scale: 3, useCORS: true, backgroundColor: null }).then(canvas => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({
                    orientation: 'landscape',
                    unit: 'mm',
                    format: [85.60, 53.98] // credit card size
                });
                pdf.addImage(imgData, 'PNG', 0, 0, 85.60, 53.98);
                pdf.save(`ID-Card-${cardMember.name.replace(/\s/g, '_')}.pdf`);
                setCardMember(null); // Reset after download
            }).catch(err => {
                console.error("Error generating PDF:", err);
                setCardMember(null);
            });
        }
    }, [cardMember]);

    const filteredMembers = useMemo(() => {
        return members.filter(member =>
            member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.occupation.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [members, searchTerm]);

    return (
        <div className="animate-fadeIn">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Daftar Anggota</h2>
                        <p className="text-sm text-slate-500">Kelola semua anggota karang taruna di sini.</p>
                    </div>
                    <Button onClick={() => handleOpenModal()} icon={<AddIcon/>}>Anggota Baru</Button>
                </div>
                <div className="mb-4">
                    <input
                        type="text"
                        placeholder="Cari anggota..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-1/3 px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                </div>
                <div className="overflow-x-auto">
                    <Table headers={['Nama', 'Alamat', 'Tanggal Lahir', 'Telepon', 'Pekerjaan', 'Aksi']}>
                        {filteredMembers.map(member => (
                            <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{member.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{member.address}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(member.dob).toLocaleDateString('id-ID')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{member.phone}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{member.occupation}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex items-center">
                                    <button onClick={() => handleDownloadIdCard(member)} className="text-green-600 hover:text-green-800 p-1.5 rounded-full hover:bg-green-100 dark:hover:bg-slate-700 transition-colors" title="Unduh Kartu"><DownloadIcon/></button>
                                    <button onClick={() => handleOpenModal(member)} className="text-primary-600 hover:text-primary-800 p-1.5 rounded-full hover:bg-primary-100 dark:hover:bg-slate-700 transition-colors" title="Edit"><EditIcon/></button>
                                    <button onClick={() => handleDeleteMember(member.id)} className="text-red-600 hover:text-red-800 p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-slate-700 transition-colors" title="Hapus"><DeleteIcon/></button>
                                </td>
                            </tr>
                        ))}
                    </Table>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingMember ? 'Edit Anggota' : 'Tambah Anggota Baru'}>
                <MemberForm member={editingMember} onSave={handleSaveMember} onCancel={handleCloseModal} />
            </Modal>
            
            {cardMember && (
                <div style={{ position: 'fixed', left: '-9999px', top: '-9999px' }}>
                    <div ref={cardRef}>
                        <IdCard member={cardMember} settings={settings} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Members;