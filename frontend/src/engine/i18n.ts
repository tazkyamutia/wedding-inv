export interface EngineDictionary {
  theWeddingOf: string;
  kepadaYth: string;
  tamuDefault: string;
  bukaUndangan: string;
  sudahDibuka: string;
  ketukBukaGerbang: string;
  mempelaiJudul: string;
  dan: string;
  hitungMundurJudul: string;
  hari: string;
  jam: string;
  menit: string;
  detik: string;
  acaraTelahBerlangsung: string;
  rangkaianAcara: string;
  bukaPeta: string;
  simpanKalender: string;
  kisahCintaJudul: string;
  galeriJudul: string;
  galeriSubjudul: string;
  rsvpJudul: string;
  rsvpSubjudul: string;
  namaAnda: string;
  statusKehadiran: string;
  hadir: string;
  ragu: string;
  tidakHadir: string;
  jumlahTamu: string;
  orang: string;
  catatanTambahan: string;
  catatanPlaceholder: string;
  kirimRsvp: string;
  rsvpTerkirimJudul: string;
  rsvpTerkirimPesan: string;
  ubahKonfirmasi: string;
  amplopDigitalJudul: string;
  amplopDigitalSubjudul: string;
  salinRekening: string;
  rekeningTersalin: string;
  atasNama: string;
  qrisJudul: string;
  kirimKadoFisik: string;
  salinAlamat: string;
  alamatTersalin: string;
  ucapanDoaJudul: string;
  ucapanDoaSubjudul: string;
  tulisUcapanLabel: string;
  tulisUcapanPlaceholder: string;
  kirimUcapan: string;
  muatLebihBanyak: string;
  belumAdaUcapan: string;
  navSampul: string;
  navMempelai: string;
  navAcara: string;
  navKisah: string;
  navGaleri: string;
  navRsvp: string;
  navAmplop: string;
  navUcapan: string;
  musikPutar: string;
  musikJeda: string;
}

export const engineDictionaries: Record<'id' | 'en', EngineDictionary> = {
  id: {
    theWeddingOf: 'Pernikahan',
    kepadaYth: 'Kepada Yth. Bapak/Ibu/Saudara/i',
    tamuDefault: 'Tamu Undangan',
    bukaUndangan: 'Buka Undangan',
    sudahDibuka: 'Gulir untuk melihat rangkaian acara',
    ketukBukaGerbang: 'Ketuk untuk membuka',
    mempelaiJudul: 'Pasangan Mempelai',
    dan: '&',
    hitungMundurJudul: 'Menghitung Hari Bahagia',
    hari: 'Hari',
    jam: 'Jam',
    menit: 'Menit',
    detik: 'Detik',
    acaraTelahBerlangsung: 'Hari bahagia telah tiba',
    rangkaianAcara: 'Rangkaian Acara',
    bukaPeta: 'Buka Peta',
    simpanKalender: 'Simpan ke Kalender',
    kisahCintaJudul: 'Perjalanan Cinta Kami',
    galeriJudul: 'Galeri Momen Bahagia',
    galeriSubjudul: 'Ketuk foto untuk memperbesar tampilan',
    rsvpJudul: 'Konfirmasi Kehadiran',
    rsvpSubjudul: 'Mohon konfirmasi kehadiran Anda untuk membantu persiapan kami.',
    namaAnda: 'Nama Lengkap Anda',
    statusKehadiran: 'Konfirmasi Kehadiran',
    hadir: 'Ya, Saya Akan Hadir',
    ragu: 'Masih Ragu-ragu',
    tidakHadir: 'Maaf, Belum Bisa Hadir',
    jumlahTamu: 'Jumlah Tamu yang Hadir',
    orang: 'Orang',
    catatanTambahan: 'Pesan atau Catatan (Opsional)',
    catatanPlaceholder: 'Contoh: Hadir bersama pasangan pada sesi malam...',
    kirimRsvp: 'Kirim Konfirmasi',
    rsvpTerkirimJudul: 'Terima Kasih atas Konfirmasi Anda',
    rsvpTerkirimPesan:
      'Data kehadiran Anda telah kami terima. Kami sangat menantikan kehadiran dan doa restu Anda.',
    ubahKonfirmasi: 'Perbarui Konfirmasi',
    amplopDigitalJudul: 'Tanda Kasih & Amplop Digital',
    amplopDigitalSubjudul:
      'Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat mengirimkannya melalui:',
    salinRekening: 'Salin Nomor',
    rekeningTersalin: 'Nomor rekening berhasil disalin',
    atasNama: 'a.n.',
    qrisJudul: 'Pindai Kode QRIS',
    kirimKadoFisik: 'Alamat Pengiriman Kado',
    salinAlamat: 'Salin Alamat',
    alamatTersalin: 'Alamat pengiriman kado berhasil disalin',
    ucapanDoaJudul: 'Ucapan & Doa Restu',
    ucapanDoaSubjudul: 'Tinggalkan pesan hangat dan doa terbaik untuk kedua mempelai.',
    tulisUcapanLabel: 'Ucapan & Doa Anda',
    tulisUcapanPlaceholder: 'Tuliskan doa terbaik untuk mempelai...',
    kirimUcapan: 'Kirim Ucapan',
    muatLebihBanyak: 'Muat lebih banyak ucapan',
    belumAdaUcapan: 'Jadilah yang pertama menuliskan ucapan doa untuk mempelai.',
    navSampul: 'Sampul',
    navMempelai: 'Mempelai',
    navAcara: 'Acara',
    navKisah: 'Kisah',
    navGaleri: 'Galeri',
    navRsvp: 'RSVP',
    navAmplop: 'Amplop',
    navUcapan: 'Ucapan',
    musikPutar: 'Putar musik latar',
    musikJeda: 'Jeda musik latar',
  },
  en: {
    theWeddingOf: 'The Wedding Of',
    kepadaYth: 'Dear Honored Guest',
    tamuDefault: 'Honored Guest',
    bukaUndangan: 'Open Invitation',
    sudahDibuka: 'Scroll down to view wedding details',
    ketukBukaGerbang: 'Tap to open',
    mempelaiJudul: 'The Bride & Groom',
    dan: '&',
    hitungMundurJudul: 'Counting Down to Forever',
    hari: 'Days',
    jam: 'Hours',
    menit: 'Minutes',
    detik: 'Seconds',
    acaraTelahBerlangsung: 'The wedding day has arrived',
    rangkaianAcara: 'Wedding Events',
    bukaPeta: 'Open Map',
    simpanKalender: 'Save to Calendar',
    kisahCintaJudul: 'Our Love Story',
    galeriJudul: 'Captured Moments',
    galeriSubjudul: 'Tap any photo to view full screen',
    rsvpJudul: 'RSVP Confirmation',
    rsvpSubjudul: 'Kindly confirm your attendance to help us prepare.',
    namaAnda: 'Your Full Name',
    statusKehadiran: 'Attendance Status',
    hadir: 'Joyfully Attending',
    ragu: 'Undecided',
    tidakHadir: 'Regretfully Declining',
    jumlahTamu: 'Number of Guests',
    orang: 'Person(s)',
    catatanTambahan: 'Note or Dietary Request (Optional)',
    catatanPlaceholder: 'E.g., Attending the evening reception...',
    kirimRsvp: 'Submit RSVP',
    rsvpTerkirimJudul: 'Thank You for Your Confirmation',
    rsvpTerkirimPesan:
      'Your RSVP has been recorded. We look forward to celebrating with you.',
    ubahKonfirmasi: 'Update RSVP',
    amplopDigitalJudul: 'Wedding Gift & Digital Envelope',
    amplopDigitalSubjudul:
      'Your presence and prayers are the greatest gift of all. Should you wish to honor us with a gift, you may use the details below:',
    salinRekening: 'Copy Number',
    rekeningTersalin: 'Account number copied to clipboard',
    atasNama: 'Account Holder:',
    qrisJudul: 'Scan QRIS Code',
    kirimKadoFisik: 'Physical Gift Delivery Address',
    salinAlamat: 'Copy Address',
    alamatTersalin: 'Delivery address copied to clipboard',
    ucapanDoaJudul: 'Wishes & Prayers',
    ucapanDoaSubjudul: 'Share your warmest wishes and prayers for the couple.',
    tulisUcapanLabel: 'Your Wish & Prayer',
    tulisUcapanPlaceholder: 'Write a heartfelt message for the bride and groom...',
    kirimUcapan: 'Send Wish',
    muatLebihBanyak: 'Load more wishes',
    belumAdaUcapan: 'Be the first to leave a wish for the couple.',
    navSampul: 'Cover',
    navMempelai: 'Couple',
    navAcara: 'Events',
    navKisah: 'Story',
    navGaleri: 'Gallery',
    navRsvp: 'RSVP',
    navAmplop: 'Gift',
    navUcapan: 'Wishes',
    musikPutar: 'Play background music',
    musikJeda: 'Pause background music',
  },
};
