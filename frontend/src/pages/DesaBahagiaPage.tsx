import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { sanitizeGuestName } from '../lib/date';
import { ParentGreetingBridge } from '../engine/greetingBridge';
import { hasPlayableGreeting } from '../engine/VoiceGreeting';
import { SKData } from '../templates/sekar-kencana/data';
import { DesaBahagiaInvitation } from '../templates/desa-bahagia/DesaBahagiaInvitation';
import { desaBahagiaData } from '../templates/desa-bahagia/data';
import { DB_MSG_DATA, DB_MSG_READY } from '../templates/desa-bahagia/Host';

/**
 * Halaman template Desa Bahagia 3D.
 * - Pratinjau mandiri dengan data contoh: #/premium/desa-bahagia?to=Nama+Tamu
 * - Mode tertanam (?embed=1): data diterima dari jendela induk lewat postMessage.
 */
export const DesaBahagiaPage: React.FC = () => {
  const [params] = useSearchParams();
  const guest = useMemo(() => sanitizeGuestName(params.get('to'), 'Tamu Undangan'), [params]);
  const embed = params.get('embed') === '1' && window.parent !== window;
  const [data, setData] = useState<SKData | null>(embed ? null : desaBahagiaData);

  useEffect(() => {
    if (!embed) return;
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === DB_MSG_DATA && e.data.data) setData(e.data.data as SKData);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: DB_MSG_READY }, window.location.origin);
    const fallback = window.setTimeout(() => setData(d => d ?? desaBahagiaData), 2500);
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

  if (!data) return <div className="min-h-screen" style={{ background: '#7fd0e6' }} aria-busy="true" />;
  // Di iframe pratinjau, sambutan suara ditampilkan layar penuh oleh halaman induk.
  const greeting =
    embed && hasPlayableGreeting(data.sambutan)
      ? (onDone: () => void) => <ParentGreetingBridge onDone={onDone} />
      : undefined;
  return <DesaBahagiaInvitation data={data} guest={guest} greeting={greeting} />;
};

export default DesaBahagiaPage;
