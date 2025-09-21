
import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <h2 className="text-3xl font-semibold mt-4">Halaman Tidak Ditemukan</h2>
      <p className="mt-2 text-gray-500 dark:text-gray-400">
        Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan.
      </p>
      <Link
        to="/"
        className="mt-6 px-6 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-indigo-700"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
