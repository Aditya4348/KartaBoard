import React, { useState, useRef } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Settings } from '../types';
import Button from '../components/ui/Button';

const defaultSettings: Settings = {
  organizationName: 'Karang Taruna Tunas Bangsa',
  address: 'Desa Konoha, Kecamatan Cikelet',
  contact: 'katar.tunasbangsa@email.com | 0812-3456-7890',
  logoUrl: 'https://cdn-icons-png.flaticon.com/512/9901/9901844.png',
};

// Icons
const SaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" /></svg>;
const ExportIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const ImportIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;


const Pengaturan: React.FC = () => {
  const [settings, setSettings] = useLocalStorage<Settings>('settings', defaultSettings);
  const [formData, setFormData] = useState<Settings>(settings);
  const [saveStatus, setSaveStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings(formData);
    setSaveStatus('Pengaturan berhasil disimpan!');
    setTimeout(() => setSaveStatus(''), 3000);
  };

  const handleExport = () => {
    try {
      const dataToExport: { [key: string]: any } = {};
      const keys = ['members', 'activities', 'transactions', 'archivedLetters', 'notulen', 'settings', 'organizationStructure', 'theme'];
      
      keys.forEach(key => {
        const item = localStorage.getItem(key);
        if (item) {
          dataToExport[key] = JSON.parse(item);
        }
      });

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(dataToExport, null, 2))}`;
      const link = document.createElement('a');
      link.href = jsonString;
      link.download = `karang_taruna_backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
    } catch (error) {
      console.error("Error exporting data:", error);
      alert("Gagal mengekspor data.");
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("File is not valid text");
        
        const data = JSON.parse(text);
        
        if (window.confirm("Apakah Anda yakin ingin mengimpor data ini? Semua data saat ini akan ditimpa.")) {
          Object.keys(data).forEach(key => {
            localStorage.setItem(key, JSON.stringify(data[key]));
          });
          alert("Data berhasil diimpor. Aplikasi akan dimuat ulang.");
          window.location.reload();
        }
      } catch (error) {
        console.error("Error importing data:", error);
        alert("Gagal mengimpor data. Pastikan file JSON valid.");
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fadeIn">
      {/* Settings Form */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Informasi Kop Surat</h2>
            <p className="mt-1 text-sm text-slate-500">
              Informasi ini akan ditampilkan pada Kop Surat yang dibuat secara otomatis.
            </p>
          </div>
          
          <div>
            <label htmlFor="organizationName" className="block text-sm font-medium">Nama Organisasi</label>
            <input type="text" name="organizationName" id="organizationName" value={formData.organizationName} onChange={handleChange} className={inputClass} required />
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium">Alamat Sekretariat</label>
            <input type="text" name="address" id="address" value={formData.address} onChange={handleChange} className={inputClass} required />
          </div>

          <div>
            <label htmlFor="contact" className="block text-sm font-medium">Kontak (Email/Telepon)</label>
            <input type="text" name="contact" id="contact" value={formData.contact} onChange={handleChange} className={inputClass} required />
          </div>
          
          <div>
            <label htmlFor="logoUrl" className="block text-sm font-medium">URL Logo</label>
            <input type="text" name="logoUrl" id="logoUrl" value={formData.logoUrl} onChange={handleChange} className={inputClass} />
            <p className="mt-2 text-xs text-slate-500">Gunakan link gambar online. Anda bisa mencari ikon di flaticon.com atau situs sejenis.</p>
          </div>
          
          <div className="flex justify-end items-center space-x-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            {saveStatus && <span className="text-sm text-green-600 animate-fadeIn">{saveStatus}</span>}
            <Button type="submit" icon={<SaveIcon/>}>Simpan Pengaturan</Button>
          </div>
        </form>
      </div>

      {/* Data Management */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Manajemen Data</h2>
        <p className="mt-1 text-sm text-slate-500">
          Cadangkan seluruh data aplikasi atau pulihkan dari file cadangan.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Button onClick={handleExport} icon={<ExportIcon/>} variant="secondary">Ekspor Seluruh Data</Button>
          <Button onClick={handleImportClick} icon={<ImportIcon/>} variant="secondary">Impor dari Cadangan</Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
};

export default Pengaturan;