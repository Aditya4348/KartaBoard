import React, { useState, useMemo, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyArchivedLetters } from '../utils/dummyData';
import { ArchivedLetter } from '../types';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';

// Icons
const ViewIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;
const PdfIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>;


const ArsipSurat: React.FC = () => {
    const [archivedLetters, setArchivedLetters] = useLocalStorage<ArchivedLetter[]>('archivedLetters', dummyArchivedLetters);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewingLetter, setViewingLetter] = useState<ArchivedLetter | null>(null);
    const letterPreviewRef = useRef<HTMLDivElement>(null);

    const handleViewLetter = (letter: ArchivedLetter) => {
        setViewingLetter(letter);
    };

    const handleCloseModal = () => {
        setViewingLetter(null);
    };

    const handleDeleteLetter = (id: string) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus surat ini dari arsip?')) {
            setArchivedLetters(archivedLetters.filter(l => l.id !== id));
        }
    };
    
    const handleDownloadPdf = () => {
        const letterElement = letterPreviewRef.current;
        if (letterElement && viewingLetter) {
            html2canvas(letterElement, { scale: 3, useCORS: true }).then(canvas => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pdfWidth = 210; // A4 width in mm
                const margin = 15;
                const contentWidth = pdfWidth - (margin * 2);
                const imgProps= pdf.getImageProperties(imgData);
                const ratio = imgProps.height / imgProps.width;
                const contentHeight = contentWidth * ratio;
                pdf.addImage(imgData, 'PNG', margin, margin, contentWidth, contentHeight);
                pdf.save(`${viewingLetter.type.replace(/\s/g, '_')}-${viewingLetter.letterNumber.replace(/\//g, '-')}.pdf`);
            });
        }
    };

    const filteredLetters = useMemo(() => {
        return archivedLetters
            .filter(letter =>
                letter.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                letter.letterNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                letter.type.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime());
    }, [archivedLetters, searchTerm]);

    return (
        <div className="animate-fadeIn">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                     <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Arsip Surat</h2>
                        <p className="text-sm text-slate-500">Kelola semua surat yang telah dibuat dan disimpan.</p>
                    </div>
                    <div className="w-full md:w-1/3">
                        <input
                            type="text"
                            placeholder="Cari surat..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <Table headers={['No. Surat', 'Perihal', 'Tanggal Dibuat', 'Tipe Surat', 'Aksi']}>
                        {filteredLetters.map(letter => (
                            <tr key={letter.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600 dark:text-primary-400">{letter.letterNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-800 dark:text-slate-200">{letter.subject}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(letter.dateCreated).toLocaleDateString('id-ID')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{letter.type}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex items-center">
                                    <button onClick={() => handleViewLetter(letter)} className="text-blue-600 hover:text-blue-800 p-1.5 rounded-full hover:bg-blue-100 dark:hover:bg-slate-700" title="Lihat & Cetak Ulang"><ViewIcon /></button>
                                    <button onClick={() => handleDeleteLetter(letter.id)} className="text-red-600 hover:text-red-800 p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-slate-700" title="Hapus"><DeleteIcon /></button>
                                </td>
                            </tr>
                        ))}
                    </Table>
                </div>
            </div>

            <Modal isOpen={!!viewingLetter} onClose={handleCloseModal} title={`Pratinjau: ${viewingLetter?.letterNumber}`}>
                {viewingLetter && (
                    <div>
                        <div className="bg-slate-200 dark:bg-slate-900/50 p-4 rounded-lg overflow-auto h-[60vh] mb-6 shadow-inner">
                            <div ref={letterPreviewRef} className="w-[210mm] min-h-[297mm] p-8 bg-white shadow-lg mx-auto" dangerouslySetInnerHTML={{ __html: viewingLetter.htmlContent }} />
                        </div>
                         <div className="flex justify-end">
                            <Button onClick={handleDownloadPdf} icon={<PdfIcon/>}>Unduh PDF Ulang</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default ArsipSurat;