import React from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Member, OrganizationRole } from '../types';
import { dummyMembers } from '../utils/dummyData';

const initialRoles: OrganizationRole[] = [
  { role: 'Ketua', memberId: null },
  { role: 'Wakil Ketua', memberId: null },
  { role: 'Sekretaris I', memberId: null },
  { role: 'Sekretaris II', memberId: null },
  { role: 'Bendahara I', memberId: null },
  { role: 'Bendahara II', memberId: null },
  { role: 'Seksi Pendidikan & Pelatihan', memberId: null },
  { role: 'Seksi Usaha Kesejahteraan Sosial', memberId: null },
  { role: 'Seksi Olahraga & Seni Budaya', memberId: null },
  { role: 'Seksi Lingkungan Hidup', memberId: null },
  { role: 'Seksi Humas & Publikasi', memberId: null },
];

const StrukturOrganisasi: React.FC = () => {
  const [members] = useLocalStorage<Member[]>('members', dummyMembers);
  const [structure, setStructure] = useLocalStorage<OrganizationRole[]>('organizationStructure', initialRoles);

  const handleRoleChange = (index: number, memberId: string) => {
    const newStructure = [...structure];
    newStructure[index].memberId = memberId === '' ? null : memberId;
    setStructure(newStructure);
  };

  const getMember = (memberId: string | null) => {
    if (!memberId) return null;
    return members.find(m => m.id === memberId) || null;
  };

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Struktur Organisasi</h2>
        <p className="text-sm text-slate-500">Atur dan tetapkan anggota pada setiap jabatan fungsional.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {structure.map((item, index) => {
          const member = getMember(item.memberId);
          return (
            <div key={index} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-primary-600 dark:text-primary-400">{item.role}</h3>
                <div className="mt-3 mb-4 flex items-center space-x-3">
                  <img 
                    src={`https://i.pravatar.cc/100?u=${member?.id || 'empty'}`} 
                    alt={member?.name || 'Jabatan Kosong'}
                    className={`w-14 h-14 rounded-full object-cover ${!member && 'grayscale opacity-50'}`} 
                  />
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white">{member?.name || 'Jabatan Kosong'}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{member?.occupation || 'Pilih anggota untuk posisi ini'}</p>
                  </div>
                </div>
              </div>
              <div>
                <label htmlFor={`role-${index}`} className="sr-only">Pilih Anggota</label>
                <select
                  id={`role-${index}`}
                  value={item.memberId || ''}
                  onChange={(e) => handleRoleChange(index, e.target.value)}
                  className="mt-1 block w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                >
                  <option value="">-- Kosongkan Jabatan --</option>
                  {members.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
};

export default StrukturOrganisasi;