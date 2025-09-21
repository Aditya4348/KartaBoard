import React, { useState, useMemo, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { dummyMembers, dummyArchivedLetters } from '../utils/dummyData';
import { Member, OrganizationRole, Settings, ArchivedLetter, TemplateKey } from '../types';
import Button from '../components/ui/Button';

// Icons
const PdfIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>;
const CopyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
const SaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" /></svg>;

const defaultSettings: Settings = {
  organizationName: 'Karang Taruna Tunas Bangsa',
  address: 'Desa Konoha, Kecamatan Cikelet',
  contact: 'katar.tunasbangsa@email.com | 0812-3456-7890',
  logoUrl: 'https://cdn-icons-png.flaticon.com/512/9901/9901844.png',
};

// Letterhead component
const renderLetterhead = (settings: Settings) => `
  <div style="display: flex; align-items: center; border-bottom: 3px solid black; padding-bottom: 10px; margin-bottom: 20px;">
    <img src="${settings.logoUrl}" alt="Logo" style="width: 70px; height: 70px; margin-right: 20px;" />
    <div style="text-align: center; flex-grow: 1;">
      <h3 style="margin: 0; font-size: 18px; font-weight: bold;">PENGURUS KARANG TARUNA</h3>
      <h2 style="margin: 0; font-size: 24px; font-weight: bold; text-transform: uppercase;">${settings.organizationName}</h2>
      <p style="margin: 0; font-size: 14px;">${settings.address}</p>
      <p style="margin: 0; font-size: 12px;">${settings.contact}</p>
    </div>
  </div>
`;

// Templates Definition
const templates: Record<TemplateKey, { title: string; fields: string[], template: (data: any, settings: Settings, letterNumber?: string) => string }> = {
  suratKeteranganAktif: {
    title: "Surat Keterangan Aktif",
    fields: ['memberId', 'keperluan'],
    template: (data: any, settings: Settings, letterNumber) => `
      <div style="text-align: center; margin-bottom: 20px;">
        <h4 style="font-size: 16px; font-weight: bold; text-decoration: underline; margin: 0;">SURAT KETERANGAN AKTIF</h4>
        <p style="margin: 0; font-size: 14px;">Nomor: ${letterNumber || '...'}</p>
      </div>
      <p>Yang bertanda tangan di bawah ini, pengurus Karang Taruna ${settings.organizationName}, dengan ini menerangkan bahwa:</p>
      <table style="width: 100%; margin: 15px 0;">
        <tr><td style="width: 150px;">Nama</td><td>: ${data.name || '[Nama Anggota]'}</td></tr>
        <tr><td>Tempat, Tgl. Lahir</td><td>: ${data.dob ? new Date(data.dob).toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'}) : '[Tanggal Lahir]'}</td></tr>
        <tr><td>Alamat</td><td>: ${data.address || '[Alamat]'}</td></tr>
      </table>
      <p>Adalah benar merupakan anggota aktif Karang Taruna ${settings.organizationName} sejak tanggal ${data.joinDate ? new Date(data.joinDate).toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'}) : '[Tanggal Bergabung]'}.</p>
      <p>Surat keterangan ini dibuat untuk keperluan ${data.keperluan || '[Keperluan]'}.</p>
      <p>Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>
    `,
  },
  suratIzinKegiatan: {
    title: "Surat Izin Kegiatan",
    fields: ['namaKegiatan', 'tanggalKegiatan', 'lokasiKegiatan', 'penanggungJawabId', 'tujuanSurat'],
    template: (data: any, settings: Settings, letterNumber) => `
      <p>Nomor&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: ${letterNumber || '...'}</p>
      <p>Lampiran&nbsp;&nbsp;: 1 (satu) Berkas Proposal</p>
      <p>Perihal&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <strong>Permohonan Izin Kegiatan</strong></p>
      <br/>
      <p>Kepada Yth.<br/>Bapak/Ibu ${data.tujuanSurat || '[Jabatan/Nama Tujuan]'}<br/>di Tempat</p>
      <br/>
      <p>Dengan hormat,</p>
      <p>Dalam rangka meningkatkan partisipasi pemuda, kami selaku pengurus Karang Taruna ${settings.organizationName} bermaksud untuk menyelenggarakan kegiatan:</p>
      <table style="width: 100%; margin: 15px 0;">
        <tr><td style="width: 150px;">Nama Kegiatan</td><td>: ${data.namaKegiatan || '[Nama Kegiatan]'}</td></tr>
        <tr><td>Tanggal</td><td>: ${data.tanggalKegiatan ? new Date(data.tanggalKegiatan).toLocaleDateString('id-ID', {weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'}) : '[Tanggal Kegiatan]'}</td></tr>
        <tr><td>Tempat</td><td>: ${data.lokasiKegiatan || '[Lokasi Kegiatan]'}</td></tr>
        <tr><td>Penanggung Jawab</td><td>: ${data.penanggungJawabName || '[Nama Penanggung Jawab]'}</td></tr>
      </table>
      <p>Sehubungan dengan hal tersebut, kami memohon izin dan dukungan dari Bapak/Ibu untuk dapat menyelenggarakan kegiatan tersebut. Sebagai bahan pertimbangan, kami lampirkan proposal kegiatan.</p>
      <p>Demikian surat permohonan ini kami sampaikan. Atas perhatian dan izin yang diberikan, kami ucapkan terima kasih.</p>
    `,
  },
   suratUndangan: {
    title: "Surat Undangan",
    fields: ['namaKegiatan', 'tanggalKegiatan', 'waktuKegiatan', 'lokasiKegiatan', 'tujuanUndangan'],
    template: (data: any, settings: Settings, letterNumber) => `
      <p>Nomor&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: ${letterNumber || '...'}</p>
      <p>Perihal&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <strong>Undangan</strong></p>
      <br/>
      <p>Kepada Yth.<br/>Bapak/Ibu/Sdr/i ${data.tujuanUndangan || '[Nama Tujuan Undangan]'}<br/>di Tempat</p>
      <br/>
      <p>Dengan hormat,</p>
      <p>Sehubungan dengan akan diselenggarakannya acara "${data.namaKegiatan || '[Nama Kegiatan]'}", kami dari Karang Taruna ${settings.organizationName} mengundang Bapak/Ibu/Sdr/i untuk dapat hadir pada:</p>
      <table style="width: 100%; margin: 15px 0;">
        <tr><td style="width: 150px;">Hari, Tanggal</td><td>: ${data.tanggalKegiatan ? new Date(data.tanggalKegiatan).toLocaleDateString('id-ID', {weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'}) : '[Hari, Tanggal]'}</td></tr>
        <tr><td>Waktu</td><td>: ${data.waktuKegiatan || '[Waktu]'} WIB - Selesai</td></tr>
        <tr><td>Tempat</td><td>: ${data.lokasiKegiatan || '[Lokasi Kegiatan]'}</td></tr>
        <tr><td>Acara</td><td>: ${data.namaKegiatan || '[Nama Kegiatan]'}</td></tr>
      </table>
      <p>Besar harapan kami agar Bapak/Ibu/Sdr/i dapat meluangkan waktu untuk hadir dalam acara tersebut.</p>
      <p>Atas perhatian dan kehadirannya, kami ucapkan terima kasih.</p>
    `,
  },
  suratPemberitahuan: {
    title: "Surat Pemberitahuan",
    fields: ['perihalPemberitahuan', 'tanggalPemberitahuan', 'isiPemberitahuan', 'tujuanPemberitahuan'],
    template: (data: any, settings: Settings, letterNumber) => `
      <p>Nomor&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: ${letterNumber || '...'}</p>
      <p>Perihal&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <strong>Pemberitahuan - ${data.perihalPemberitahuan || '[Perihal Pemberitahuan]'}</strong></p>
      <br/>
      <p>Kepada Yth.<br/>${data.tujuanPemberitahuan || '[Seluruh Anggota / Warga]'}<br/>di Tempat</p>
      <br/>
      <p>Dengan hormat,</p>
      <p>Dengan ini kami sampaikan pemberitahuan terkait ${data.perihalPemberitahuan || '[Perihal Pemberitahuan]'}. Adapun isi pemberitahuan tersebut adalah sebagai berikut:</p>
      <div style="margin: 15px 0; padding-left: 15px; border-left: 2px solid #ccc;">
        <p>${(data.isiPemberitahuan || '[Isi Pemberitahuan Lengkap]').replace(/\n/g, '<br/>')}</p>
      </div>
      <p>Pemberitahuan ini kami sampaikan agar menjadi perhatian bagi seluruh pihak terkait.</p>
      <p>Demikian surat pemberitahuan ini kami buat. Atas perhatiannya kami ucapkan terima kasih.</p>
    `,
  },
};

const renderSignature = (settings: Settings, structure: OrganizationRole[], members: Member[]) => {
    const getSignatoryName = (roleName: string) => {
        const role = structure.find(r => r.role === roleName);
        if (role && role.memberId) {
            const member = members.find(m => m.id === role.memberId);
            return member ? member.name.toUpperCase() : `( ${roleName.toUpperCase()} )`;
        }
        return `( ${roleName.toUpperCase()} )`;
    };

    const chairmanName = getSignatoryName('Ketua');
    const secretaryName = getSignatoryName('Sekretaris I');

    return `
    <div style="width: 100%; margin-top: 40px; font-size: 12pt;">
        <p style="text-align:center;">Hormat kami,</p>
        <p style="text-align:center; margin-bottom: 20px;">Pengurus Karang Taruna ${settings.organizationName}</p>
        <div style="display: flex; justify-content: space-around; text-align: center;">
            <div style="width: 45%;">
                <p>Ketua,</p>
                <br/><br/><br/>
                <p style="font-weight: bold; text-decoration: underline;">${chairmanName}</p>
            </div>
            <div style="width: 45%;">
                <p>${settings.address.split(',')[0]}, ${new Date().toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'})}</p>
                <p>Sekretaris,</p>
                <br/><br/><br/>
                <p style="font-weight: bold; text-decoration: underline;">${secretaryName}</p>
            </div>
        </div>
    </div>
    `;
};

const Surat: React.FC = () => {
    const [members] = useLocalStorage<Member[]>('members', dummyMembers);
    const [settings] = useLocalStorage<Settings>('settings', defaultSettings);
    const [structure] = useLocalStorage<OrganizationRole[]>('organizationStructure', []);
    const [archivedLetters, setArchivedLetters] = useLocalStorage<ArchivedLetter[]>('archivedLetters', dummyArchivedLetters);
    const [selectedTemplate, setSelectedTemplate] = useState<TemplateKey>('suratKeteranganAktif');
    const [formData, setFormData] = useState<any>({});
    const [copySuccess, setCopySuccess] = useState('');
    const [archiveSuccess, setArchiveSuccess] = useState('');
    const letterPreviewRef = useRef<HTMLDivElement>(null);
    
    const currentTemplate = templates[selectedTemplate];

    const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedTemplate(e.target.value as TemplateKey);
        setFormData({});
    };
    
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const generatedHtml = useMemo(() => {
        let fullData = {...formData};
        if (formData.memberId) {
            const member = members.find(m => m.id === formData.memberId);
            if (member) fullData = {...fullData, ...member};
        }
        if (formData.penanggungJawabId) {
            const pj = members.find(m => m.id === formData.penanggungJawabId);
            if(pj) fullData.penanggungJawabName = pj.name;
        }
        const body = currentTemplate.template(fullData, settings, 'Nomor Surat Akan Dibuat Saat Disimpan');
        return `
            <div style="font-family: 'Times New Roman', serif; background: white; color: black; font-size: 12pt; line-height: 1.5;">
                ${renderLetterhead(settings)}
                ${body}
                ${renderSignature(settings, structure, members)}
            </div>
        `;
    }, [formData, currentTemplate, members, settings, structure]);

    const handleDownloadPdf = () => {
        const letterElement = letterPreviewRef.current;
        if (letterElement) {
            html2canvas(letterElement, { scale: 3, useCORS: true }).then(canvas => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pdfWidth = 210; // A4 width in mm
                const pdfHeight = 297; // A4 height in mm
                const margin = 15;
                const contentWidth = pdfWidth - (margin * 2);
                const imgProps= pdf.getImageProperties(imgData);
                const ratio = imgProps.height / imgProps.width;
                const contentHeight = contentWidth * ratio;
                pdf.addImage(imgData, 'PNG', margin, margin, contentWidth, contentHeight);
                pdf.save(`${currentTemplate.title.replace(/\s/g, '_')}.pdf`);
            });
        }
    };
    
    const handleCopy = () => {
        if(letterPreviewRef.current) {
            navigator.clipboard.writeText(letterPreviewRef.current.innerText).then(() => {
                setCopySuccess('Teks berhasil disalin!');
                setTimeout(() => setCopySuccess(''), 2000);
            });
        }
    };
    
    const handleSaveToArchive = () => {
        const getRomanMonth = (month: number) => {
            const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
            return roman[month];
        }

        const templateCodes: Record<TemplateKey, string> = {
            suratKeteranganAktif: "SK-A",
            suratIzinKegiatan: "IZN",
            suratUndangan: "UND",
            suratPemberitahuan: "PBT"
        }

        const code = templateCodes[selectedTemplate];
        const year = new Date().getFullYear();
        const month = new Date().getMonth();

        const sameTypeLettersThisYear = archivedLetters.filter(l => 
            l.letterNumber.includes(`/${code}/`) && l.letterNumber.endsWith(`/${year}`)
        );
        
        const lastNumber = sameTypeLettersThisYear.reduce((max, l) => {
            const num = parseInt(l.letterNumber.split('/')[0], 10);
            return num > max ? num : max;
        }, 0);

        const newNumber = (lastNumber + 1).toString().padStart(3, '0');
        const orgInitial = settings.organizationName.split(' ').map(word => word[0]).join('').toUpperCase();
        const letterNumber = `${newNumber}/${code}/${orgInitial}/${getRomanMonth(month)}/${year}`;
        
        const getSubject = () => {
          switch(selectedTemplate) {
            case 'suratKeteranganAktif': return `Keterangan Aktif a.n. ${members.find(m => m.id === formData.memberId)?.name || ''}`;
            case 'suratIzinKegiatan': return `Izin Kegiatan: ${formData.namaKegiatan || ''}`;
            case 'suratUndangan': return `Undangan: ${formData.namaKegiatan || ''}`;
            case 'suratPemberitahuan': return `Pemberitahuan: ${formData.perihalPemberitahuan || ''}`;
            default: return 'Surat';
          }
        };
        
        let fullData = {...formData};
        if (formData.memberId) {
            const member = members.find(m => m.id === formData.memberId);
            if (member) fullData = {...fullData, ...member};
        }
        if (formData.penanggungJawabId) {
            const pj = members.find(m => m.id === formData.penanggungJawabId);
            if(pj) fullData.penanggungJawabName = pj.name;
        }

        const newArchivedLetter: ArchivedLetter = {
            id: `LTR${Date.now()}`,
            letterNumber,
            subject: getSubject(),
            type: templates[selectedTemplate].title,
            dateCreated: new Date().toISOString(),
            formData: formData,
            templateKey: selectedTemplate,
            htmlContent: `
                <div style="font-family: 'Times New Roman', serif; background: white; color: black; font-size: 12pt; line-height: 1.5;">
                    ${renderLetterhead(settings)}
                    ${templates[selectedTemplate].template(fullData, settings, letterNumber)}
                    ${renderSignature(settings, structure, members)}
                </div>
            `
        };

        setArchivedLetters([...archivedLetters, newArchivedLetter]);
        setArchiveSuccess('Surat berhasil diarsipkan!');
        setTimeout(() => setArchiveSuccess(''), 3000);
    };

    const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";
    
    const renderFormField = (field: string) => {
        if (field.includes('Id')) {
            const label = field === 'memberId' ? 'Pilih Anggota' : 'Penanggung Jawab';
            return (
                <div key={field}>
                    <label htmlFor={field} className="block text-sm font-medium">{label}</label>
                    <select id={field} name={field} onChange={handleFormChange} value={formData[field] || ''} className={inputClass} required>
                        <option value="" disabled>-- {label} --</option>
                        {members.map(member => ( <option key={member.id} value={member.id}>{member.name}</option> ))}
                    </select>
                </div>
            );
        }

        const labels: Record<string, string> = {
            keperluan: 'Keperluan Surat', namaKegiatan: 'Nama Kegiatan', tanggalKegiatan: 'Tanggal Kegiatan',
            lokasiKegiatan: 'Lokasi Kegiatan', tujuanSurat: 'Tujuan Surat (Jabatan/Nama)', waktuKegiatan: 'Waktu (cth: 19:00)',
            tujuanUndangan: 'Tujuan Undangan (Nama)', perihalPemberitahuan: 'Perihal Pemberitahuan',
            isiPemberitahuan: 'Isi Pemberitahuan', tanggalPemberitahuan: 'Tanggal Pemberitahuan',
            tujuanPemberitahuan: 'Tujuan (cth: Seluruh Anggota)',
        };
        const inputType = field.includes('tanggal') ? 'date' : 'text';
        
        if (field === 'isiPemberitahuan') {
            return (
                <div key={field}>
                    <label htmlFor={field} className="block text-sm font-medium">{labels[field] || field}</label>
                    <textarea id={field} name={field} onChange={handleFormChange} value={formData[field] || ''} className={inputClass} required rows={5} placeholder="Jelaskan isi pemberitahuan..."/>
                </div>
            );
        }

        return (
            <div key={field}>
                <label htmlFor={field} className="block text-sm font-medium">{labels[field] || field}</label>
                <input type={inputType} id={field} name={field} onChange={handleFormChange} value={formData[field] || ''} className={inputClass} required/>
            </div>
        );
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 animate-fadeIn">
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Pembuatan Surat</h2>
                <p className="text-sm text-slate-500 mb-6">Isi form untuk membuat surat secara otomatis.</p>
                <div className="mb-6">
                    <label htmlFor="template-select" className="block text-sm font-medium mb-1">Pilih Template Surat</label>
                    <select id="template-select" value={selectedTemplate} onChange={handleTemplateChange} className={inputClass}>
                        {Object.keys(templates).map(key => ( <option key={key as TemplateKey} value={key}>{(templates as any)[key].title}</option> ))}
                    </select>
                </div>
                <form className="space-y-4">{currentTemplate.fields.map(renderFormField)}</form>
            </div>
            
            <div className="lg:col-span-3">
                <div className="sticky top-24">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold">Pratinjau Surat</h3>
                         <div className="flex gap-2 items-center">
                            {copySuccess && <span className="text-sm text-green-600 animate-fadeIn">{copySuccess}</span>}
                            <Button variant="secondary" onClick={handleCopy} icon={<CopyIcon/>} title="Salin Teks" />
                            <Button onClick={handleDownloadPdf} icon={<PdfIcon/>} title="Unduh PDF" />
                        </div>
                    </div>
                    <div className="bg-slate-200 dark:bg-slate-900/50 p-4 rounded-lg overflow-auto h-[65vh] shadow-inner">
                       <div ref={letterPreviewRef} className="w-[210mm] min-h-[297mm] p-8 bg-white shadow-lg mx-auto" dangerouslySetInnerHTML={{ __html: generatedHtml }} />
                    </div>
                     <div className="mt-4 flex justify-end items-center gap-4">
                         {archiveSuccess && <span className="text-sm text-green-600 animate-fadeIn">{archiveSuccess}</span>}
                        <Button onClick={handleSaveToArchive} icon={<SaveIcon />}>Simpan ke Arsip</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Surat;