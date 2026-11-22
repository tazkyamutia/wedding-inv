/**
 * Isi panel tiap stasiun desa. Gaya papan kayu & perkamen ada di village.css.
 */
import React, { useEffect, useState } from 'react';
import { CalendarDays, Check, Clock, Copy, Gift, Instagram, MapPin, Send } from 'lucide-react';
import { SKData, SKWish } from '../sekar-kencana/data';
import { formatTanggalLengkap, formatWaktuRelatif } from '../../lib/date';
import { salinTeks } from '../../lib/clipboard';
import { usePrefilledGuestName } from '../../hooks/usePrefilledGuestName';

export const SambutanPanel: React.FC<{ data: SKData; guest: string }> = ({ data, guest }) => (
  <div className="dbv-stack">
    <p className="dbv-eyebrow">Halo, {guest}!</p>
    <p className="dbv-lead">{data.salam}</p>
    <p>{data.pembuka}</p>
    {data.kutipan.teks && (
      <blockquote className="dbv-quote">
        “{data.kutipan.teks}”
        {data.kutipan.sumber && <cite>— {data.kutipan.sumber}</cite>}
      </blockquote>
    )}
    <div className="dbv-tip">
      Jelajahi desa dan datangi setiap tempat berlingkaran emas untuk melihat kabar bahagia kami.
    </div>
    <p className="dbv-muted">{data.penutup}</p>
  </div>
);

const Person: React.FC<{ p: SKData['wanita'] }> = ({ p }) => (
  <div className="dbv-person">
    <div className="dbv-portrait">
      <img src={p.foto} alt={`Foto ${p.namaPanggilan}`} loading="lazy" />
    </div>
    <h3 className="dbv-name">{p.namaLengkap}</h3>
    <p className="dbv-muted">
      {p.keterangan}
      <br />
      <b>{p.orangTua}</b>
    </p>
    {p.instagram && (
      <a className="dbv-chip" href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer">
        <Instagram size={14} /> @{p.instagram}
      </a>
    )}
  </div>
);

export const PelaminanPanel: React.FC<{ data: SKData }> = ({ data }) => (
  <div className="dbv-stack">
    <p className="dbv-center dbv-muted">Dengan penuh syukur, kami yang berbahagia:</p>
    <Person p={data.wanita} />
    <div className="dbv-amp">&amp;</div>
    <Person p={data.pria} />
  </div>
);

function useCountdown(iso: string) {
  const calc = () => {
    const diff = new Date(iso).getTime() - Date.now();
    if (!(diff > 0)) return null;
    return {
      hari: Math.floor(diff / 864e5),
      jam: Math.floor((diff / 36e5) % 24),
      menit: Math.floor((diff / 6e4) % 60),
      detik: Math.floor((diff / 1e3) % 60),
    };
  };
  const [v, setV] = useState(calc);
  useEffect(() => {
    const id = window.setInterval(() => setV(calc()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso]);
  return v;
}

export const AcaraPanel: React.FC<{ data: SKData; showCountdown: boolean; showEvents: boolean }> = ({ data, showCountdown, showEvents }) => {
  const cd = useCountdown(data.waktuUtama);
  return (
    <div className="dbv-stack">
      {showCountdown && (
        <div>
          <p className="dbv-eyebrow dbv-center">Menuju hari bahagia</p>
          {cd ? (
            <div className="dbv-countdown">
              {(
                [
                  ['hari', 'Hari'],
                  ['jam', 'Jam'],
                  ['menit', 'Menit'],
                  ['detik', 'Detik'],
                ] as const
              ).map(([k, l]) => (
                <div key={k} className="dbv-cd-cell">
                  <b>{String(cd[k]).padStart(2, '0')}</b>
                  <span>{l}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="dbv-center dbv-lead">Hari bahagia telah tiba 🎉</p>
          )}
        </div>
      )}
      {showEvents &&
        data.acara.map(a => {
          const maps = a.linkPeta || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.petaQuery)}`;
          return (
            <article key={a.id} className="dbv-card">
              <h3 className="dbv-card-title">{a.nama}</h3>
              <p className="dbv-row">
                <CalendarDays size={16} /> {formatTanggalLengkap(a.tanggal)}
              </p>
              <p className="dbv-row">
                <Clock size={16} /> {a.jamMulai} – {a.jamSelesai || 'selesai'} {data.zonaWaktu}
              </p>
              <p className="dbv-row">
                <MapPin size={16} />
                <span>
                  <b>{a.lokasi}</b>
                  <br />
                  {a.alamat}
                </span>
              </p>
              <a className="dbv-btn dbv-btn-sm" href={maps} target="_blank" rel="noreferrer">
                <MapPin size={14} /> Petunjuk Arah
              </a>
            </article>
          );
        })}
    </div>
  );
};

export const GaleriPanel: React.FC<{ data: SKData; showStory: boolean; showGallery: boolean }> = ({ data, showStory, showGallery }) => {
  const [zoom, setZoom] = useState<number | null>(null);
  return (
    <div className="dbv-stack">
      {showStory && data.kisah.length > 0 && (
        <ol className="dbv-timeline">
          {data.kisah.map((k, i) => (
            <li key={i}>
              <span className="dbv-year">{k.tahun}</span>
              <h4>{k.judul}</h4>
              <p>{k.cerita}</p>
            </li>
          ))}
        </ol>
      )}
      {showGallery && data.galeri.length > 0 && (
        <div className="dbv-gallery">
          {data.galeri.map((g, i) => (
            <button key={i} type="button" onClick={() => setZoom(i)} aria-label={`Perbesar ${g.caption}`}>
              <img src={g.url} alt={g.caption} loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {zoom !== null && (
        <button type="button" className="dbv-lightbox" onClick={() => setZoom(null)} aria-label="Tutup foto">
          <img src={data.galeri[zoom].url} alt={data.galeri[zoom].caption} />
          <span>{data.galeri[zoom].caption}</span>
        </button>
      )}
    </div>
  );
};

export const RsvpPanel: React.FC<{ guest: string; onSubmit: (w: SKWish, jumlah: number) => void }> = ({ guest, onSubmit }) => {
  const [nama, setNama] = usePrefilledGuestName(guest);
  const [hadir, setHadir] = useState<NonNullable<SKWish['hadir']>>('hadir');
  const [jumlah, setJumlah] = useState(1);
  const [pesan, setPesan] = useState('');
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div className="dbv-stack dbv-center">
        <div className="dbv-done">
          <Check size={28} />
        </div>
        <p className="dbv-lead">Terima kasih, {nama}!</p>
        <p className="dbv-muted">Konfirmasi kehadiranmu sudah kami catat di buku tamu.</p>
      </div>
    );

  return (
    <form
      className="dbv-stack"
      onSubmit={e => {
        e.preventDefault();
        if (!nama.trim()) return;
        onSubmit(
          { id: `w-${Date.now()}`, nama: nama.trim(), hadir, pesan: pesan.trim(), waktu: new Date().toISOString() },
          hadir === 'hadir' ? jumlah : 0
        );
        setDone(true);
      }}
    >
      <label className="dbv-field">
        <span>Nama</span>
        <input value={nama} onChange={e => setNama(e.target.value)} placeholder="Nama lengkap" required maxLength={60} />
      </label>
      <fieldset className="dbv-field">
        <span>Kehadiran</span>
        <div className="dbv-seg">
          {(
            [
              ['hadir', 'Hadir'],
              ['ragu', 'Masih ragu'],
              ['tidak', 'Tidak hadir'],
            ] as const
          ).map(([v, l]) => (
            <button key={v} type="button" className={hadir === v ? 'is-on' : ''} onClick={() => setHadir(v)} aria-pressed={hadir === v}>
              {l}
            </button>
          ))}
        </div>
      </fieldset>
      {hadir === 'hadir' && (
        <label className="dbv-field">
          <span>Jumlah tamu</span>
          <select value={jumlah} onChange={e => setJumlah(Number(e.target.value))}>
            {[1, 2, 3, 4].map(n => (
              <option key={n} value={n}>
                {n} orang
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="dbv-field">
        <span>Ucapan &amp; doa (opsional)</span>
        <textarea value={pesan} onChange={e => setPesan(e.target.value)} rows={3} maxLength={400} />
      </label>
      <button type="submit" className="dbv-btn">
        <Send size={16} /> Kirim Konfirmasi
      </button>
    </form>
  );
};

export const UcapanPanel: React.FC<{ guest: string; wishes: SKWish[]; onSubmit: (w: SKWish) => void }> = ({ guest, wishes, onSubmit }) => {
  const [nama, setNama] = usePrefilledGuestName(guest);
  const [pesan, setPesan] = useState('');
  return (
    <div className="dbv-stack">
      <form
        className="dbv-stack dbv-card"
        onSubmit={e => {
          e.preventDefault();
          if (!nama.trim() || !pesan.trim()) return;
          onSubmit({ id: `w-${Date.now()}`, nama: nama.trim(), pesan: pesan.trim(), waktu: new Date().toISOString() });
          setPesan('');
        }}
      >
        <input className="dbv-input" value={nama} onChange={e => setNama(e.target.value)} placeholder="Nama kamu" required maxLength={60} />
        <textarea className="dbv-input" value={pesan} onChange={e => setPesan(e.target.value)} placeholder="Tulis ucapan & doa…" rows={3} required maxLength={400} />
        <button type="submit" className="dbv-btn dbv-btn-sm">
          <Send size={14} /> Masukkan ke Kotak
        </button>
      </form>
      {wishes.length === 0 ? (
        <p className="dbv-center dbv-muted">Belum ada ucapan. Jadilah yang pertama!</p>
      ) : (
        <ul className="dbv-wishes">
          {wishes.map(w => (
            <li key={w.id}>
              <div className="dbv-wish-head">
                <b>{w.nama}</b>
                <span>{formatWaktuRelatif(w.waktu)}</span>
              </div>
              <p>{w.pesan}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const KadoPanel: React.FC<{ data: SKData }> = ({ data }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (t: string) => {
    if (await salinTeks(t)) {
      setCopied(t);
      window.setTimeout(() => setCopied(c => (c === t ? null : c)), 1800);
    }
  };
  return (
    <div className="dbv-stack">
      <p className="dbv-center dbv-muted">
        Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:
      </p>
      {data.hadiah.rekening.map(r => (
        <div key={r.nomor} className="dbv-card dbv-account">
          <div>
            <p className="dbv-eyebrow">{r.penyedia}</p>
            <p className="dbv-acc-no">{r.nomor}</p>
            <p className="dbv-muted">a.n. {r.atasNama}</p>
          </div>
          <button type="button" className="dbv-btn dbv-btn-sm" onClick={() => copy(r.nomor)}>
            {copied === r.nomor ? <Check size={14} /> : <Copy size={14} />} {copied === r.nomor ? 'Tersalin' : 'Salin'}
          </button>
        </div>
      ))}
      {data.hadiah.alamatKado && (
        <div className="dbv-card">
          <p className="dbv-row">
            <Gift size={16} /> <b>Kirim kado</b>
          </p>
          <p>{data.hadiah.alamatKado}</p>
          <button type="button" className="dbv-btn dbv-btn-sm" onClick={() => copy(data.hadiah.alamatKado)}>
            {copied === data.hadiah.alamatKado ? <Check size={14} /> : <Copy size={14} />} Salin Alamat
          </button>
        </div>
      )}
    </div>
  );
};
