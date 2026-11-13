/**
 * Jembatan antara engine undangan (InvitationRenderer) dan template
 * Desa Bahagia 3D. Polanya sama dengan Sekar Kencana:
 * - Halaman publik (mode live, tidak tertanam) → dirender langsung.
 * - Pratinjau di panel (editor, detail template) → di dalam iframe, karena
 *   template memakai lapisan `fixed` layar penuh dan kanvas WebGL sendiri.
 *   Data editor dikirim lewat postMessage setiap kali berubah.
 */
import React, { useEffect, useMemo, useRef } from 'react';
import { InvitationConfig } from '../../types';
import { useIframeGreeting } from '../../engine/greetingBridge';
import { DESA_BAHAGIA_SLUG } from '../../themes/desa-bahagia-3d/theme';
import { configToSKData } from '../sekar-kencana/adapter';
import { DesaBahagiaInvitation } from './DesaBahagiaInvitation';

export const DB_MSG_READY = 'desa-bahagia:ready';
export const DB_MSG_DATA = 'desa-bahagia:data';

export interface DesaBahagiaHostProps {
  config: InvitationConfig;
  mode?: 'live' | 'preview';
  embedded?: boolean;
  guestName?: string;
  invitationId?: string;
}

const DesaBahagiaHost: React.FC<DesaBahagiaHostProps> = ({ config, mode = 'preview', embedded = false, guestName, invitationId }) => {
  const data = useMemo(() => configToSKData(config, { invitationId }), [config, invitationId]);
  const guest = guestName || 'Tamu Undangan';
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  const direct = mode === 'live' && !embedded;
  const iframeGreeting = useIframeGreeting(frameRef, {
    sambutan: data.sambutan,
    namaPasangan: `${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`,
    foto: data.fotoSampul || data.wanita.foto,
    themeSlug: DESA_BAHAGIA_SLUG,
    guestName: guest,
  });

  const src = useMemo(() => {
    const q = new URLSearchParams({ embed: '1', to: guest });
    return `${window.location.pathname}${window.location.search}#/premium/desa-bahagia?${q.toString()}`;
  }, [guest]);

  useEffect(() => {
    if (direct) return;
    const post = () =>
      frameRef.current?.contentWindow?.postMessage({ type: DB_MSG_DATA, data: dataRef.current }, window.location.origin);
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.type === DB_MSG_READY) post();
    };
    window.addEventListener('message', onMsg);
    post();
    return () => window.removeEventListener('message', onMsg);
  }, [direct, data]);

  if (direct)
    return (
      <DesaBahagiaInvitation
        data={data}
        guest={guest}
        autoPlayMusic={config.musik?.mulaiOtomatis ?? true}
      />
    );

  return (
    <>
      <iframe
      ref={frameRef}
      src={src}
      title={`Pratinjau undangan ${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`}
      className="block h-full w-full flex-1 border-0"
      style={{ minHeight: 480 }}
      allow="autoplay; clipboard-write"
    />
      {iframeGreeting}
    </>
  );
};

export default DesaBahagiaHost;
