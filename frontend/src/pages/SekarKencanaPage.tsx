import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { sanitizeGuestName } from '../lib/date';
import { SekarKencanaInvitation } from '../templates/sekar-kencana/SekarKencanaInvitation';
import { SKData, sekarKencanaData } from '../templates/sekar-kencana/data';
import { SK_MSG_DATA, SK_MSG_READY } from '../templates/sekar-kencana/Host';

/**
 * Halaman template Sekar Kencana.
 * - Pratinjau mandiri dengan data contoh: #/premium/sekar-kencana?to=Nama+Tamu
 * - Mode tertanam (?embed=1): dipakai iframe pratinjau editor; data undangan
 *   diterima dari jendela induk lewat postMessage (origin yang sama saja).
 */
export const SekarKencanaPage: React.FC = () => {
  const [params] = useSearchParams();
  const guest = useMemo(() => sanitizeGuestName(params.get('to'), 'Tamu Undangan'), [params]);
  const embed = params.get('embed') === '1' && window.parent !== window;
  const [data, setData] = useState<SKData | null>(embed ? null : sekarKencanaData);

  useEffect(() => {
    if (!embed) return;
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === SK_MSG_DATA && e.data.data) setData(e.data.data as SKData);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: SK_MSG_READY }, window.location.origin);
    // Bila induk tidak mengirim data, tampilkan data contoh.
    const fallback = window.setTimeout(() => setData(d => d ?? sekarKencanaData), 2500);
    return () => {
      window.removeEventListener('message', onMsg);
      window.clearTimeout(fallback);
    };
  }, [embed]);

  useEffect(() => {
    if (!data) return;
    const prev = document.title;
    document.title = `The Wedding of ${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`;
    return () => {
      document.title = prev;
    };
  }, [data]);

  if (!data) return <div className="min-h-screen" style={{ background: '#fbf7ef' }} aria-busy="true" />;
  return <SekarKencanaInvitation data={data} guest={guest} />;
};

export default SekarKencanaPage;
