import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Member } from '../types';
import { dummyMembers } from '../utils/dummyData';
import Button from '../components/ui/Button';

const Login: React.FC = () => {
  const [members] = useLocalStorage<Member[]>('members', dummyMembers);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId) {
      setError('Silakan pilih nama Anda untuk masuk.');
      return;
    }
    setError('');
    login(selectedMemberId);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-8 space-y-6">
        <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">Selamat Datang!</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Sistem Manajemen Karang Taruna</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="member-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Pilih Nama Anda
            </label>
            <select
              id="member-select"
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
            >
              <option value="" disabled>-- Masuk Sebagai --</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
          
          {error && <p className="text-sm text-red-500">{error}</p>}

          <div>
            <Button type="submit" className="w-full">
              Masuk
            </Button>
          </div>
        </form>
         <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            Ini adalah sistem demo. Pilih nama untuk melanjutkan.
        </p>
      </div>
    </div>
  );
};

export default Login;