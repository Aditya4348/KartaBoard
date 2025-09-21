
import { Member, Activity, ActivityStatus, Transaction, TransactionType, Document, Notulen, ArchivedLetter } from '../types';

export const dummyMembers: Member[] = [
  { id: 'MEM001', name: 'Budi Santoso', address: 'Jl. Merdeka 1', dob: '1998-05-10', phone: '081234567890', occupation: 'Mahasiswa', joinDate: '2022-01-15' },
  { id: 'MEM002', name: 'Citra Lestari', address: 'Jl. Pahlawan 2', dob: '2000-08-22', phone: '081234567891', occupation: 'Karyawan Swasta', joinDate: '2022-02-20' },
  { id: 'MEM003', name: 'Doni Firmansyah', address: 'Jl. Kemerdekaan 3', dob: '1999-11-30', phone: '081234567892', occupation: 'Wirausaha', joinDate: '2022-03-05' },
  { id: 'MEM004', name: 'Eka Putri', address: 'Jl. Juanda 4', dob: '2001-01-15', phone: '081234567893', occupation: 'Pelajar', joinDate: '2023-01-10' },
  { id: 'MEM005', name: 'Fajar Nugraha', address: 'Jl. Sudirman 5', dob: '1997-03-25', phone: '081234567894', occupation: 'Karyawan BUMN', joinDate: '2023-02-11' },
];

export const dummyActivities: Activity[] = [
  { id: 'ACT001', title: 'Kerja Bakti Lingkungan', date: '2024-07-28', description: 'Membersihkan area sekitar balai desa.', participants: 25, budget: 500000, status: ActivityStatus.COMPLETED },
  { id: 'ACT002', title: 'Peringatan HUT RI ke-79', date: '2024-08-17', description: 'Lomba-lomba dan malam syukuran.', participants: 100, budget: 5000000, status: ActivityStatus.ACTIVE },
  { id: 'ACT003', title: 'Pelatihan Kewirausahaan', date: '2024-09-05', description: 'Pelatihan membuat produk kreatif untuk pemuda.', participants: 30, budget: 2000000, status: ActivityStatus.PLANNED },
  { id: 'ACT004', title: 'Bazar Ramadhan', date: '2024-03-15', description: 'Bazar takjil dan sembako murah.', participants: 40, budget: 3000000, status: ActivityStatus.COMPLETED },
];

export const dummyTransactions: Transaction[] = [
  { id: 'TRN001', date: '2024-07-01', description: 'Iuran Kas Anggota - Juli', type: TransactionType.INCOME, amount: 500000, category: 'Iuran' },
  { id: 'TRN002', date: '2024-07-05', description: 'Pembelian ATK Sekretariat', type: TransactionType.EXPENSE, amount: 150000, category: 'Operasional' },
  { id: 'TRN003', date: '2024-07-10', description: 'Donasi dari Bapak Lurah', type: TransactionType.INCOME, amount: 1000000, category: 'Donasi' },
  { id: 'TRN004', date: '2024-07-15', description: 'Biaya Konsumsi Rapat Kegiatan HUT RI', type: TransactionType.EXPENSE, amount: 250000, category: 'Kegiatan' },
  { id: 'TRN005', date: '2024-06-01', description: 'Iuran Kas Anggota - Juni', type: TransactionType.INCOME, amount: 450000, category: 'Iuran' },
  { id: 'TRN006', date: '2024-06-10', description: 'Biaya Fotokopi Proposal', type: TransactionType.EXPENSE, amount: 50000, category: 'Operasional' },
];

export const dummyDocuments: Document[] = [
    { id: 'DOC001', title: 'SK Pengurus 2024-2027', category: 'Surat Keputusan', uploadDate: '2024-01-10', fileUrl: '#' },
    { id: 'DOC002', title: 'Proposal Kegiatan HUT RI ke-79', category: 'Proposal', uploadDate: '2024-06-20', fileUrl: '#' },
    { id: 'DOC003', title: 'Notulen Rapat Pleno 1', category: 'Notulen', uploadDate: '2024-02-15', fileUrl: '#' },
    { id: 'DOC004', title: 'Surat Izin Kegiatan Bazar', category: 'Surat Izin', uploadDate: '2024-03-01', fileUrl: '#' },
];

export const dummyArchivedLetters: ArchivedLetter[] = [
  {
    id: 'Ltr1721724000000',
    letterNumber: '001/UND/KT-TB/VII/2024',
    subject: 'Rapat Persiapan HUT RI',
    type: 'Surat Undangan',
    dateCreated: '2024-07-23T10:00:00.000Z',
    formData: {
      namaKegiatan: 'Rapat Persiapan HUT RI',
      tanggalKegiatan: '2024-07-27',
      waktuKegiatan: '19:00',
      lokasiKegiatan: 'Balai Desa',
      tujuanUndangan: 'Seluruh Anggota'
    },
    templateKey: 'suratUndangan',
    htmlContent: ''
  }
];

export const dummyNotulen: Notulen[] = [
  {
    id: 'NOT001',
    title: 'Rapat Persiapan Peringatan HUT RI ke-79',
    date: '2024-07-20',
    location: 'Balai Desa',
    leader: 'Budi Santoso',
    attendees: ['MEM001', 'MEM002', 'MEM003'],
    agenda: '1. Pembentukan panitia.\n2. Pembahasan konsep acara dan lomba.\n3. Rencana Anggaran Biaya (RAB).',
    decisions: '1. Ketua panitia terpilih: Doni Firmansyah.\n2. Disetujui akan ada 5 jenis lomba untuk anak-anak dan 3 untuk dewasa.\n3. Anggaran disetujui sebesar Rp 5.000.000,- yang akan diajukan melalui proposal.'
  },
  {
    id: 'NOT002',
    title: 'Rapat Evaluasi Kegiatan Bazar Ramadhan',
    date: '2024-04-05',
    location: 'Sekretariat Karang Taruna',
    leader: 'Budi Santoso',
    attendees: ['MEM001', 'MEM002', 'MEM004', 'MEM005'],
    agenda: '1. Laporan pertanggungjawaban panitia.\n2. Evaluasi kekurangan dan kelebihan acara.\n3. Pembubaran panitia.',
    decisions: '1. Laporan keuangan diterima, terdapat surplus kas sebesar Rp 750.000,-.\n2. Perlu perbaikan di bagian promosi untuk kegiatan selanjutnya.\n3. Panitia resmi dibubarkan.'
  }
];