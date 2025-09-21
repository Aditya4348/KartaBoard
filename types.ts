export interface Member {
  id: string;
  name: string;
  address: string;
  dob: string;
  phone: string;
  occupation: string;
  joinDate: string;
}

export enum ActivityStatus {
    PLANNED = 'Direncanakan',
    ACTIVE = 'Aktif',
    COMPLETED = 'Selesai'
}

export interface Activity {
  id: string;
  title: string;
  date: string;
  description: string;
  participants: number;
  budget: number;
  status: ActivityStatus;
}

export enum TransactionType {
    INCOME = 'Pemasukan',
    EXPENSE = 'Pengeluaran'
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: TransactionType;
  amount: number;
  category: string;
}

export interface Document {
  id: string;
  title: string;
  category: string;
  uploadDate: string;
  fileUrl: string; // In a real app, this would point to a storage URL
}

export interface Notulen {
  id: string;
  title: string;
  date: string;
  location: string;
  leader: string;
  attendees: string[]; // array of member IDs
  agenda: string;
  decisions: string;
}

export interface Settings {
  organizationName: string;
  address: string;
  contact: string;
  logoUrl: string;
}

export interface OrganizationRole {
  role: string;
  memberId: string | null;
}

export type TemplateKey = 'suratKeteranganAktif' | 'suratIzinKegiatan' | 'suratUndangan' | 'suratPemberitahuan';

export interface ArchivedLetter {
  id: string;
  letterNumber: string;
  subject: string;
  type: string;
  dateCreated: string;
  formData: any;
  templateKey: TemplateKey;
  htmlContent: string;
}

export interface AuthContextType {
  currentUser: Member | null;
  login: (memberId: string) => void;
  logout: () => void;
  loading: boolean;
}

export type Theme = 'light' | 'dark' | 'system';

export interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}