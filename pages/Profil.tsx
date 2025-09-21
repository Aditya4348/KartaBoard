import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const AddressIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const PhoneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;
const CalendarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const BriefcaseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 21h14a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2z" /></svg>;

const ProfileInfo: React.FC<{ icon: React.ReactNode, label: string, value: string }> = ({ icon, label, value }) => (
    <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 pt-1">{icon}</div>
        <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
            <p className="text-md font-semibold text-slate-800 dark:text-slate-200">{value}</p>
        </div>
    </div>
);

const Profil: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
        <div className="bg-white dark:bg-slate-800 shadow-xl rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left">
                <img 
                    className="w-32 h-32 rounded-full object-cover border-4 border-primary-500 shadow-lg"
                    src={`https://i.pravatar.cc/150?u=${currentUser.id}`}
                    alt="Profile"
                />
                <div className="mt-4 md:mt-2 md:ml-6">
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{currentUser.name}</h1>
                    <p className="text-primary-600 dark:text-primary-400 font-semibold">{currentUser.occupation}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">ID Anggota: {currentUser.id}</p>
                </div>
            </div>

            <div className="mt-8 border-t border-slate-200 dark:border-slate-700 pt-6">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-6">Informasi Detail</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
                    <ProfileInfo icon={<UserIcon/>} label="Nama Lengkap" value={currentUser.name} />
                    <ProfileInfo icon={<AddressIcon/>} label="Alamat" value={currentUser.address} />
                    <ProfileInfo icon={<PhoneIcon/>} label="Nomor Telepon" value={currentUser.phone} />
                    <ProfileInfo icon={<CalendarIcon/>} label="Tanggal Lahir" value={new Date(currentUser.dob).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })} />
                    <ProfileInfo icon={<BriefcaseIcon/>} label="Pekerjaan / Pendidikan" value={currentUser.occupation} />
                    <ProfileInfo icon={<CalendarIcon/>} label="Tanggal Bergabung" value={new Date(currentUser.joinDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })} />
                </div>
            </div>
        </div>
    </div>
  );
};

export default Profil;