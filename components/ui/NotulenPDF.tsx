import React from 'react';
import { Notulen, Settings, Member, OrganizationRole } from '../../types';

interface NotulenPDFProps {
  notulen: Notulen;
  settings: Settings;
  members: Member[];
  structure: OrganizationRole[];
}

const NotulenPDF: React.FC<NotulenPDFProps> = ({ notulen, settings, members, structure }) => {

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
            <div style="display: flex; justify-content: space-around; text-align: center;">
                <div style="width: 45%;">
                    <p>Ketua,</p>
                    <br/><br/><br/>
                    <p style="font-weight: bold; text-decoration: underline;">${chairmanName}</p>
                </div>
                <div style="width: 45%;">
                    <p>${settings.address.split(',')[0]}, ${new Date(notulen.date).toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'})}</p>
                    <p>Sekretaris,</p>
                    <br/><br/><br/>
                    <p style="font-weight: bold; text-decoration: underline;">${secretaryName}</p>
                </div>
            </div>
        </div>
        `;
    };

    const formatText = (text: string) => {
        return text.replace(/\n/g, '<br/>');
    };

    const attendeesList = notulen.attendees.map(attendeeId => {
        const member = members.find(m => m.id === attendeeId);
        return member ? member.name : 'Anggota tidak dikenal';
    });

  const htmlContent = `
    <div style="padding: 2cm; font-family: 'Times New Roman', serif; background: white; color: black; font-size: 12pt; line-height: 1.5;">
      ${renderLetterhead(settings)}
      <div style="text-align: center; margin-bottom: 25px;">
        <h4 style="font-size: 16px; font-weight: bold; text-decoration: underline; margin: 0;">NOTULEN RAPAT</h4>
      </div>
      
      <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
        <tr>
            <td style="width: 25%; padding: 4px 0;"><strong>Judul Rapat</strong></td>
            <td style="width: 5%;">:</td>
            <td>${notulen.title}</td>
        </tr>
        <tr>
            <td style="padding: 4px 0;"><strong>Hari, Tanggal</strong></td>
            <td>:</td>
            <td>${new Date(notulen.date).toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</td>
        </tr>
        <tr>
            <td style="padding: 4px 0;"><strong>Tempat</strong></td>
            <td>:</td>
            <td>${notulen.location}</td>
        </tr>
         <tr>
            <td style="padding: 4px 0;"><strong>Pimpinan Rapat</strong></td>
            <td>:</td>
            <td>${notulen.leader}</td>
        </tr>
      </table>

      <h5 style="font-size: 14px; font-weight: bold; margin-top: 25px; margin-bottom: 10px;">DAFTAR HADIR</h5>
      <ol style="padding-left: 20px; margin: 0;">
        ${attendeesList.map(name => `<li>${name}</li>`).join('')}
      </ol>

      <h5 style="font-size: 14px; font-weight: bold; margin-top: 25px; margin-bottom: 10px;">AGENDA PEMBAHASAN</h5>
      <div style="padding-left: 20px;">
        <p>${formatText(notulen.agenda)}</p>
      </div>

      <h5 style="font-size: 14px; font-weight: bold; margin-top: 25px; margin-bottom: 10px;">HASIL KEPUTUSAN</h5>
      <div style="padding-left: 20px;">
         <p>${formatText(notulen.decisions)}</p>
      </div>
      
      ${renderSignature(settings, structure, members)}
    </div>
  `;

  return <div dangerouslySetInnerHTML={{ __html: htmlContent }} />;
};

export default NotulenPDF;