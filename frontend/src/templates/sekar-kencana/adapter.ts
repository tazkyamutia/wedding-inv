/**
 * Menerjemahkan InvitationConfig (data editor) menjadi SKData, sehingga
 * undangan yang dibuat di editor bisa tampil dengan template Sekar Kencana.
 * Kolom yang tidak ada di editor diisi dari data contoh.
 */
import { InvitationConfig, SectionId } from '../../types';
import { SKData, SKSectionKey, SKStory, sekarKencanaData as fallback } from './data';

const TZ_OFFSET: Record<InvitationConfig['zonaWaktu'], string> = {
  WIB: '+07:00',
  WITA: '+08:00',
  WIT: '+09:00',
};

const STORY_ICONS: SKStory['ikon'][] = ['pertemuan', 'surat', 'cincin', 'janji'];
const EWALLET = /gopay|ovo|dana|shopee|linkaja|qris/i;
const SECTION_KEYS: SKSectionKey[] = ['couple', 'countdown', 'events', 'gallery', 'loveStory', 'rsvp', 'gift', 'wishes', 'closing'];

/** "Putri pertama dari Bapak X & Ibu Y" → keterangan + nama orang tua. */
function splitOrangTua(raw: string, defaultKet: string) {
  const m = raw.match(/^(.*?\bdari)\s+(.+)$/i);
  if (m) return { keterangan: m[1], orangTua: m[2] };
  return { keterangan: defaultKet, orangTua: raw };
}

const hhmm = (s: string) => (s || '').replace(':', '.');

export function configToSKData(config: InvitationConfig, opts: { invitationId?: string } = {}): SKData {
  const { wanita, pria } = config.mempelai;
  const tz = config.zonaWaktu || 'WIB';
  const first = config.acara[0];
  const waktuUtama = first?.tanggal
    ? `${first.tanggal}T${(first.jamMulai || '08:00').replace('.', ':')}:00${TZ_OFFSET[tz]}`
    : fallback.waktuUtama;

  const w = splitOrangTua(wanita.orangTua || '', 'Putri dari');
  const p = splitOrangTua(pria.orangTua || '', 'Putra dari');
  const ig = (h?: string) => (h ? h.replace(/^@/, '').trim() || undefined : undefined);
  const musikNadin = /nadin/i.test(config.musik?.judul || '') || /akhir-perang/.test(config.musik?.url || '');

  return {
    inisial: [
      (wanita.namaPanggilan || 'A').charAt(0).toUpperCase(),
      (pria.namaPanggilan || 'R').charAt(0).toUpperCase(),
    ],
    wanita: {
      namaPanggilan: wanita.namaPanggilan || fallback.wanita.namaPanggilan,
      namaLengkap: wanita.namaLengkap || wanita.namaPanggilan,
      keterangan: w.keterangan,
      orangTua: w.orangTua,
      foto: wanita.foto || fallback.wanita.foto,
      instagram: ig(wanita.instagram),
    },
    pria: {
      namaPanggilan: pria.namaPanggilan || fallback.pria.namaPanggilan,
      namaLengkap: pria.namaLengkap || pria.namaPanggilan,
      keterangan: p.keterangan,
      orangTua: p.orangTua,
      foto: pria.foto || fallback.pria.foto,
      instagram: ig(pria.instagram),
    },
    waktuUtama,
    zonaWaktu: tz,
    salam: config.teksKustom?.salamPembuka || fallback.salam,
    pembuka: fallback.pembuka,
    kutipan: {
      teks: config.teksKustom?.kutipan || fallback.kutipan.teks,
      sumber: config.teksKustom?.sumberKutipan || (config.teksKustom?.kutipan ? '' : fallback.kutipan.sumber),
    },
    acara: config.acara.map(a => ({
      id: a.id,
      jenis: /resepsi|walimah|syukuran|ngunduh/i.test(a.nama) ? 'resepsi' : 'akad',
      nama: a.nama,
      tanggal: a.tanggal,
      jamMulai: hhmm(a.jamMulai),
      jamSelesai: hhmm(a.jamSelesai),
      lokasi: a.lokasi,
      alamat: a.alamat,
      petaQuery: [a.lokasi, a.alamat].filter(Boolean).join(', '),
      linkPeta: a.linkPeta || undefined,
    })),
    kisah: config.kisahCinta.map((k, i) => ({
      tahun: k.tahun,
      judul: k.judul,
      cerita: k.cerita,
      ikon: STORY_ICONS[Math.min(i, STORY_ICONS.length - 1)],
    })),
    galeri: config.galeri.map((g, i) => ({ url: g.url, caption: g.caption || `Momen ${i + 1}` })),
    hadiah: {
      rekening: config.amplopDigital.rekening.map(r => ({
        jenis: EWALLET.test(r.bank) ? 'ewallet' : 'bank',
        penyedia: r.bank,
        nomor: r.nomor,
        atasNama: r.atasNama,
      })),
      alamatKado: config.amplopDigital.alamatKado || '',
    },
    ucapanAwal: [],
    penutup: config.teksKustom?.penutup || fallback.penutup,
    musik: {
      url: config.musik?.url && !config.musik.url.includes('pixabay') ? config.musik.url : fallback.musik.url,
      judul: config.musik?.judul || fallback.musik.judul,
      mulaiDetik: config.musik?.mulaiDetik ?? (musikNadin || !config.musik?.url ? fallback.musik.mulaiDetik : 0),
    },
    sembunyikan: SECTION_KEYS.filter(k => {
      const s = config.sections.find(x => x.id === (k as SectionId));
      return s ? !s.aktif : false;
    }),
    invitationId: opts.invitationId,
    sambutan: config.sambutan,
    fotoSampul: config.fotoSampul,
  };
}
