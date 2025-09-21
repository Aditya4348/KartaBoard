
import React from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyDocuments } from '../utils/dummyData';
import { Document } from '../types';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';

// Icons
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;

const Documents: React.FC = () => {
    const [documents] = useLocalStorage<Document[]>('documents', dummyDocuments);

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold">Manajemen Dokumen & Surat</h2>
                <Button onClick={() => alert('Fungsi upload akan segera tersedia.')} icon={<UploadIcon/>}>
                    Upload Dokumen
                </Button>
            </div>
            
            <p className="mb-6 text-gray-600 dark:text-gray-400">
                Arsipkan surat masuk, surat keluar, dan dokumen penting lainnya. Anda juga bisa mengunduh template surat resmi di bawah ini.
            </p>

            <div className="overflow-x-auto">
                <Table headers={['Nama Dokumen', 'Kategori', 'Tanggal Upload', 'Aksi']}>
                    {documents.map(doc => (
                        <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-no-wrap text-sm font-medium">{doc.title}</td>
                            <td className="px-6 py-4 whitespace-no-wrap text-sm text-gray-500 dark:text-gray-400">{doc.category}</td>
                            <td className="px-6 py-4 whitespace-no-wrap text-sm text-gray-500 dark:text-gray-400">{new Date(doc.uploadDate).toLocaleDateString('id-ID')}</td>
                            <td className="px-6 py-4 whitespace-no-wrap text-sm">
                                <a href={doc.fileUrl} download onClick={(e) => { e.preventDefault(); alert('Ini adalah demo. File tidak akan terunduh.'); }}>
                                    <Button variant="secondary" icon={<DownloadIcon/>}>
                                        Unduh
                                    </Button>
                                </a>
                            </td>
                        </tr>
                    ))}
                </Table>
            </div>
        </div>
    );
};

export default Documents;
