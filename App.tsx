import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Activities from './pages/Activities';
import Finance from './pages/Finance';
import ArsipSurat from './pages/ArsipSurat';
import Surat from './pages/Surat';
import Pengaturan from './pages/Pengaturan';
import StrukturOrganisasi from './pages/StrukturOrganisasi';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Profil from './pages/Profil';
import ProtectedRoute from './components/auth/ProtectedRoute';
import NotulenRapat from './pages/NotulenRapat';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route 
          path="/*"
          element={
            <ProtectedRoute>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="anggota" element={<Members />} />
                  <Route path="kegiatan" element={<Activities />} />
                  <Route path="keuangan" element={<Finance />} />
                  <Route path="arsip-surat" element={<ArsipSurat />} />
                  <Route path="surat" element={<Surat />} />
                  <Route path="notulen" element={<NotulenRapat />} />
                  <Route path="struktur" element={<StrukturOrganisasi />} />
                  <Route path="pengaturan" element={<Pengaturan />} />
                  <Route path="profil" element={<Profil />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </ProtectedRoute>
          }
        />
      </Routes>
    </HashRouter>
  );
};

export default App;