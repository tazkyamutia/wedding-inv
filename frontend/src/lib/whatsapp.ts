export function buatPesanWhatsApp(params: {
  namaTamu: string;
  namaPasangan: string;
  linkUndangan: string;
  tanggalAcara?: string;
}): string {
  const { namaTamu, namaPasangan, linkUndangan, tanggalAcara } = params;
  return [
    `Kepada Yth. *${namaTamu}*`,
    '',
    'Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:',
    '',
    `*${namaPasangan}*`,
    tanggalAcara ? `Waktu: ${tanggalAcara}` : '',
    '',
    'Info lengkap acara dan konfirmasi kehadiran dapat diakses melalui tautan berikut:',
    linkUndangan,
    '',
    'Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
    '',
    'Terima kasih.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buatLinkWaMe(nomorTelepon: string | undefined, pesan: string): string {
  const bersih = (nomorTelepon || '').replace(/[^0-9]/g, '');
  const nomorNormal = bersih.startsWith('0') ? `62${bersih.slice(1)}` : bersih;
  const encoded = encodeURIComponent(pesan);
  return nomorNormal
    ? `https://wa.me/${nomorNormal}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}
