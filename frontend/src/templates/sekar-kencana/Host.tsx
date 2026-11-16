/**
 * Jembatan antara engine undangan (InvitationRenderer) dan template
 * Sekar Kencana.
 *
 * - Halaman publik (mode live, tidak tertanam) → dirender langsung.
 * - Pratinjau di dalam panel (editor, detail template, riwayat versi) →
 *   dirender di dalam iframe, karena template ini memakai gulir jendela,
 *   lapisan `fixed`, dan viewport sendiri. Data editor dikirim lewat
 *   postMessage setiap kali berubah, jadi pratinjau ikut ter-update langsung.
 */
import React, { useEffect, useMemo, useRef } from 'react';
import { InvitationConfig } from '../../types';
import { useIframeGreeting } from '../../engine/greetingBridge';
import { SEKAR_KENCANA_SLUG } from '../../themes/sekar-kencana/theme';
import { configToSKData } from './adapter';
import { SekarKencanaInvitation } from './SekarKencanaInvitation';

export const SK_MSG_READY = 'sekar-kencana:ready';
export const SK_MSG_DATA = 'sekar-kencana:data';

export interface SekarKencanaHostProps {
  config: InvitationConfig;
  mode?: 'live' | 'preview';
  embedded?: boolean;
  guestName?: string;
  invitationId?: string;
}

const SekarKencanaHost: React.FC<SekarKencanaHostProps> = ({
  config,
  mode = 'preview',
  embedded = false,
  guestName,
  invitationId,
}) => {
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
    themeSlug: SEKAR_KENCANA_SLUG,
    guestName: guest,
  });

  const src = useMemo(() => {
    const q = new URLSearchParams({ embed: '1', to: guest });
    return `${window.location.pathname}${window.location.search}#/premium/sekar-kencana?${q.toString()}`;
  }, [guest]);

  // Kirim data saat iframe siap, dan setiap kali data berubah.
  useEffect(() => {
    if (direct) return;
    const post = () =>
      frameRef.current?.contentWindow?.postMessage({ type: SK_MSG_DATA, data: dataRef.current }, window.location.origin);
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.type === SK_MSG_READY) post();
    };
    window.addEventListener('message', onMsg);
    post();
    return () => window.removeEventListener('message', onMsg);
  }, [direct, data]);

  if (direct)
    return (
      <SekarKencanaInvitation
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

export default SekarKencanaHost;
