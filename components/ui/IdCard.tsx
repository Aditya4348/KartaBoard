import React from 'react';
import QRCode from 'qrcode.react';
import { Member, Settings } from '../../types';

interface IdCardProps {
  member: Member;
  settings: Settings;
}

const IdCard: React.FC<IdCardProps> = ({ member, settings }) => {
  return (
    <div className="w-[325px] h-[204px] bg-white rounded-xl shadow-lg flex p-4 font-sans text-gray-800" style={{ fontFamily: 'sans-serif' }}>
        {/* Background Design */}
        <div className="absolute top-0 right-0 h-full w-2/3">
            <svg width="100%" height="100%" viewBox="0 0 216 204" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                <path d="M216 0H0V204L216 0Z" fill="#4f46e5" fillOpacity="0.1"/>
                <path d="M216 204H0V0L216 204Z" fill="#10b981" fillOpacity="0.05"/>
            </svg>
        </div>

        <div className="relative z-10 flex flex-col justify-between w-full">
            {/* Header */}
            <div className="flex items-center space-x-2">
                <img src={settings.logoUrl || "https://via.placeholder.com/40"} alt="Logo" className="w-10 h-10 rounded-full border-2 border-primary" />
                <div>
                    <h1 className="font-bold text-sm text-primary uppercase">{settings.organizationName || "Karang Taruna"}</h1>
                    <p className="text-xs text-gray-500">{settings.address || "Nama Desa"}</p>
                </div>
            </div>

            {/* Content */}
            <div className="flex items-end space-x-3">
                <div className="flex-shrink-0">
                     <img src={`https://i.pravatar.cc/100?u=${member.id}`} alt="Foto Anggota" className="w-16 h-20 object-cover rounded-md border-2 border-white shadow-md"/>
                </div>
                <div className="flex-grow">
                    <h2 className="font-bold text-lg leading-tight">{member.name}</h2>
                    <p className="text-xs text-gray-600">ID Anggota: {member.id}</p>
                    <p className="text-xs text-gray-600 mt-1">{member.address}</p>
                </div>
                <div className="flex-shrink-0">
                    <div className="bg-white p-1 rounded-md">
                         <QRCode value={member.id} size={56} level="H" />
                    </div>
                </div>
            </div>

             {/* Footer */}
            <div className="text-center text-xs text-gray-400 mt-1">Kartu Anggota Elektronik</div>
        </div>
    </div>
  );
};

export default IdCard;