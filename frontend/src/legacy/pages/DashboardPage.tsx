import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, UserCheck, UserX, Clock, Plus, Search, Share2, 
  Copy, Check, FileSpreadsheet, Send, MessageSquare, 
  Settings, LayoutDashboard, Heart, ExternalLink, Edit3, 
  ChevronRight, Filter, Download, ArrowUpRight 
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { StatCard } from '../components/StatCard';
import { Modal } from '../components/Modal';
import { INITIAL_GUESTS, Guest } from '../data/guests';
import { APP_CONFIG } from '../data/constants';
import { useToast } from '../components/Toast';

export const DashboardPage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'ringkasan' | 'undangan' | 'tamu' | 'rsvp' | 'pengaturan'>('ringkasan');
  const [guests, setGuests] = useState<Guest[]>(INITIAL_GUESTS);
  const [searchGuest, setSearchGuest] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Modals state
  const [isAddGuestModalOpen, setIsAddGuestModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

  // New guest form state
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestCategory, setNewGuestCategory] = useState<Guest['category']>('Teman Kuliah');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestPax, setNewGuestPax] = useState<number>(2);

  // Compute stats
  const totalGuests = guests.length;
  const hadirCount = guests.filter(g => g.status === 'Hadir').length;
  const tidakHadirCount = guests.filter(g => g.status === 'Tidak Hadir').length;
  const belumMenjawabCount = guests.filter(g => g.status === 'Belum Menjawab').length;
  const totalPaxEst = guests.reduce((acc, g) => acc + (g.status === 'Hadir' ? g.pax : 0), 0);

  const filteredGuests = guests.filter(g => {
    if (searchGuest.trim() && !g.name.toLowerCase().includes(searchGuest.toLowerCase())) {
      return false;
    }
    if (filterStatus !== 'all' && g.status !== filterStatus) {
      return false;
    }
    return true;
  });

  const handleCopyPersonalLink = (guest: Guest) => {
    const personalUrl = `${window.location.origin}${window.location.pathname}#/u/laras-bima?to=${encodeURIComponent(guest.name)}`;
    navigator.clipboard?.writeText(personalUrl);
    setCopiedGuestId(guest.id);
    showToast(`Tautan personal untuk "${guest.name}" berhasil disalin!`, 'success');
    setTimeout(() => setCopiedGuestId(null), 2500);
  };

  const handleSendWhatsApp = (guest: Guest) => {
    const personalUrl = `${window.location.origin}${window.location.pathname}#/u/laras-bima?to=${encodeURIComponent(guest.name)}`;
    const text = encodeURIComponent(
      `Yth. ${guest.name},\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Anda untuk hadir dan memberikan doa restu pada pernikahan kami:\n\nLaras Wulandari & Bima Pratama\nSabtu, 20 Desember 2026\n\nUntuk informasi acara lengkap silakan buka tautan undangan digital Anda berikut:\n${personalUrl}\n\nMerupakan suatu kehormatan bagi kami atas kehadiran Anda.`
    );
    const cleanPhone = guest.phone.replace(/[^0-9]/g, '');
    const waUrl = `https://wa.me/${cleanPhone}?text=${text}`;
    window.open(waUrl, '_blank');
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuestName.trim()) {
      showToast('Nama tamu tidak boleh kosong', 'error');
      return;
    }

    const newGuest: Guest = {
      id: `gst-${Date.now()}`,
      name: newGuestName.trim(),
      category: newGuestCategory,
      phone: newGuestPhone.trim() || '6281234567890',
      pax: newGuestPax,
      status: 'Belum Menjawab',
    };

    setGuests([newGuest, ...guests]);
    setIsAddGuestModalOpen(false);
    setNewGuestName('');
    setNewGuestPhone('');
    showToast(`Tamu "${newGuest.name}" berhasil ditambahkan!`, 'success');
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Sidebar */}
        <aside className="w-full lg:w-64 bg-[#FFFFFF] rounded-3xl p-5 border border-[#F5D9E5] shadow-xs shrink-0">
          <div className="flex items-center gap-3 pb-5 mb-5 border-b border-[#F5D9E5]">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF9E8] flex items-center justify-center text-[#850F37] font-['Cormorant_Garamond'] font-bold text-lg border border-[#F5D9E5]">
              L&amp;B
            </div>
            <div>
              <h4 className="font-['Cormorant_Garamond'] text-base font-bold text-[#300715] tracking-tight">
                Laras &amp; Bima
              </h4>
              <span className="text-[11px] font-semibold text-[#850F37] bg-[#FFF9E8] px-2 py-0.5 rounded-full inline-block mt-0.5 border border-[#F5D9E5]">
                Paket Premium Aktif
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs sm:text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('ringkasan')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                activeTab === 'ringkasan'
                  ? 'bg-[#850F37] text-[#FFF9E8] font-semibold shadow-xs'
                  : 'text-[#784453] hover:bg-[#FFF9E8]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Ringkasan</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tamu')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                activeTab === 'tamu'
                  ? 'bg-[#850F37] text-[#FFF9E8] font-semibold shadow-xs'
                  : 'text-[#784453] hover:bg-[#FFF9E8]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>Daftar Tamu</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                activeTab === 'tamu' ? 'bg-white/20 text-white' : 'bg-[#FFF9E8] text-[#850F37]'
              }`}>
                {totalGuests}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rsvp')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                activeTab === 'rsvp'
                  ? 'bg-[#850F37] text-[#FFF9E8] font-semibold shadow-xs'
                  : 'text-[#784453] hover:bg-[#FFF9E8]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4" />
                <span>RSVP &amp; Ucapan</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                activeTab === 'rsvp' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {hadirCount} Hadir
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('undangan')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                activeTab === 'undangan'
                  ? 'bg-[#850F37] text-[#FFF9E8] font-semibold shadow-xs'
                  : 'text-[#784453] hover:bg-[#FFF9E8]'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Undangan Saya</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pengaturan')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                activeTab === 'pengaturan'
                  ? 'bg-[#850F37] text-[#FFF9E8] font-semibold shadow-xs'
                  : 'text-[#784453] hover:bg-[#FFF9E8]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Pengaturan</span>
            </button>
          </nav>

          <div className="mt-8 pt-5 border-t border-[#F5D9E5] space-y-2">
            <Link
              to="/u/laras-bima"
              target="_blank"
              className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-[#FFF9E8] text-[#850F37] text-xs font-semibold flex items-center justify-center gap-2 border border-[#F5D9E5] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka Website Publik</span>
            </Link>

            <Link
              to="/app/undangan/inv-laras-bima/editor"
              className="w-full py-2.5 px-3 rounded-xl bg-[#FFF9E8] hover:bg-[#F5D9E5]/50 text-[#850F37] text-xs font-semibold flex items-center justify-center gap-2 border border-[#F5D9E5] transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Undangan</span>
            </Link>
          </div>
        </aside>

        {/* Right Main Content Panel */}
        <main className="flex-1 w-full space-y-6">
          {/* TAB 1: RINGKASAN */}
          {activeTab === 'ringkasan' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight leading-snug">
                    Ringkasan Acara &amp; Kehadiran
                  </h1>
                  <p className="text-xs sm:text-[13px] text-[#784453] mt-0.5 leading-relaxed">
                    Sabtu, 20 Desember 2026 • Sabuga &amp; Masjid Agung Bandung
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddGuestModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer min-h-[40px]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Tamu</span>
                  </button>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Tamu"
                  value={totalGuests}
                  subtitle="Terdaftar di sistem"
                  icon={<Users className="w-5 h-5 text-[#850F37]" />}
                  colorTheme="charcoal"
                />
                <StatCard
                  title="Pasti Hadir"
                  value={hadirCount}
                  subtitle={`Estimasi ${totalPaxEst} orang`}
                  icon={<UserCheck className="w-5 h-5 text-[#850F37]" />}
                  trend={`${Math.round((hadirCount / totalGuests) * 100)}% kehadiran`}
                  trendType="positive"
                  colorTheme="blush"
                />
                <StatCard
                  title="Belum Jawab"
                  value={belumMenjawabCount}
                  subtitle="Perlu dihubungi"
                  icon={<Clock className="w-5 h-5 text-amber-700" />}
                  colorTheme="gold"
                />
                <StatCard
                  title="Tidak Hadir"
                  value={tidakHadirCount}
                  subtitle="Berhalangan hadir"
                  icon={<UserX className="w-5 h-5 text-[#850F37]" />}
                  colorTheme="blush"
                />
              </div>

              {/* Visual Breakdown Bar */}
              <div className="bg-[#FFFFFF] p-6 rounded-3xl border border-[#F5D9E5] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-['Cormorant_Garamond'] font-bold text-base sm:text-lg text-[#300715] tracking-tight">
                    Distribusi Respon Undangan
                  </h3>
                  <span className="text-xs text-[#784453]">
                    {Math.round(((hadirCount + tidakHadirCount) / totalGuests) * 100)}% Respon
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-3 rounded-full bg-[#FFF9E8] overflow-hidden flex border border-[#F5D9E5]">
                  <div
                    style={{ width: `${(hadirCount / totalGuests) * 100}%` }}
                    className="bg-[#850F37] transition-all"
                    title={`Pasti Hadir: ${hadirCount}`}
                  />
                  <div
                    style={{ width: `${(tidakHadirCount / totalGuests) * 100}%` }}
                    className="bg-[#E7627D] transition-all"
                    title={`Tidak Hadir: ${tidakHadirCount}`}
                  />
                  <div
                    style={{ width: `${(belumMenjawabCount / totalGuests) * 100}%` }}
                    className="bg-[#FDBEC0] transition-all"
                    title={`Belum Menjawab: ${belumMenjawabCount}`}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#850F37]" />
                    <span className="text-[#300715] font-medium">Hadir ({hadirCount})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#E7627D]" />
                    <span className="text-[#300715] font-medium">Tidak Hadir ({tidakHadirCount})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#FDBEC0]" />
                    <span className="text-[#300715] font-medium">Belum Menjawab ({belumMenjawabCount})</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DAFTAR TAMU */}
          {activeTab === 'tamu' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                    Manajemen Tamu Undangan
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
                    Kelola nama personal, salin link undangan spesifik, dan kirim via WhatsApp.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsImportModalOpen(true)}
                    className="px-3 py-2 rounded-xl bg-[#FFF9E8] hover:bg-[#F5D9E5]/40 text-[#300715] text-xs font-medium border border-[#F5D9E5] flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px]"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-[#850F37]" />
                    <span>Import Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddGuestModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer min-h-[40px]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Tamu</span>
                  </button>
                </div>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchGuest}
                    onChange={e => setSearchGuest(e.target.value)}
                    placeholder="Cari nama tamu..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-xs text-[#300715] focus:bg-white"
                  />
                </div>

                <div className="w-full sm:w-auto flex items-center gap-2">
                  <span className="text-xs text-[#784453]">Status:</span>
                  <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-xs text-[#300715]"
                  >
                    <option value="all">Semua Status</option>
                    <option value="Hadir">Pasti Hadir</option>
                    <option value="Belum Menjawab">Belum Menjawab</option>
                    <option value="Tidak Hadir">Tidak Hadir</option>
                  </select>
                </div>
              </div>

              {/* Table of Guests */}
              <div className="overflow-x-auto border border-[#F5D9E5] rounded-2xl bg-white shadow-xs">
                <table className="w-full text-left text-xs text-[#300715]">
                  <thead className="bg-[#FFF9E8] text-[#300715] font-semibold border-b border-[#F5D9E5]">
                    <tr>
                      <th className="py-3 px-4">Nama Tamu</th>
                      <th className="py-3 px-3">Kategori</th>
                      <th className="py-3 px-3">Pax</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4 text-right">Aksi Undangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5D9E5]">
                    {filteredGuests.map(guest => {
                      const isCopied = copiedGuestId === guest.id;

                      return (
                        <tr key={guest.id} className="hover:bg-[#FFF9E8]/40 transition-colors">
                          <td className="py-3 px-4 font-semibold text-[#300715]">
                            {guest.name}
                          </td>
                          <td className="py-3 px-3 text-[#784453]">
                            {guest.category}
                          </td>
                          <td className="py-3 px-3">
                            {guest.pax} Orang
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              guest.status === 'Hadir'
                                ? 'bg-emerald-50 text-emerald-700'
                                : guest.status === 'Tidak Hadir'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}>
                              {guest.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopyPersonalLink(guest)}
                                title="Salin Link Personal"
                                className="p-2 rounded-lg bg-[#FFF9E8] hover:bg-[#F5D9E5]/60 text-[#850F37] border border-[#F5D9E5] transition-colors cursor-pointer"
                              >
                                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSendWhatsApp(guest)}
                                title="Kirim via WhatsApp"
                                className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white font-medium flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                <span>Kirim WA</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: RSVP & UCAPAN */}
          {activeTab === 'rsvp' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                  Daftar RSVP &amp; Doa Restu
                </h2>
                <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
                  Pesan hangat dan konfirmasi kehadiran yang dikirimkan para tamu langsung dari website Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'Aditya Pratama & Istri', status: 'Hadir (2 Orang)', msg: 'Selamat berbahagia Laras & Bima! Semoga sakinah, mawaddah, warahmah.', time: '10 menit lalu' },
                  { name: 'Keluarga Bpk. Wijaya', status: 'Hadir (4 Orang)', msg: 'Insya Allah kami hadir sekeluarga. Semoga lancar sampai hari H yaa!', time: '1 jam lalu' },
                  { name: 'Risa Amelia (Sahabat)', status: 'Hadir (1 Orang)', msg: 'Cantik banget Laras! Can’t wait to celebrate with you guys! ❤️', time: '3 jam lalu' },
                ].map((item, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#F5D9E5] shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-['Cormorant_Garamond'] font-bold text-sm sm:text-base text-[#850F37] tracking-tight">
                        {item.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#784453]">{item.time}</span>
                    </div>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                      {item.status}
                    </span>
                    <p className="text-xs text-[#300715] leading-relaxed pt-1">
                      "{item.msg}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4 & 5: UNDANGAN & PENGATURAN */}
          {(activeTab === 'undangan' || activeTab === 'pengaturan') && (
            <div className="p-8 rounded-3xl bg-[#FFFFFF] border border-[#F5D9E5] text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#FFF9E8] text-[#850F37] flex items-center justify-center mx-auto">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-['Cormorant_Garamond'] text-lg sm:text-xl font-semibold text-[#300715] tracking-tight">
                  Pengaturan Undangan Aktif
                </h3>
                <p className="text-xs text-[#784453] mt-1 max-w-sm mx-auto">
                  Anda dapat mengubah domain kustom, musik latar, integrasi Google Calendar, dan data rekening kapan saja.
                </p>
              </div>
              <Link
                to="/app/undangan/inv-laras-bima/editor"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#850F37] text-[#FFF9E8] text-xs font-semibold hover:bg-[#700C2E] transition-colors"
              >
                <span>Buka Studio Editor Lengkap</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </main>
      </div>

      {/* MODAL TAMBAH TAMU */}
      <Modal
        isOpen={isAddGuestModalOpen}
        onClose={() => setIsAddGuestModalOpen(false)}
        title="Tambah Tamu Baru"
        subtitle="Buatkan tautan undangan unik personal untuk tamu Anda."
      >
        <form onSubmit={handleAddGuest} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1 text-[#300715]">Nama Tamu Lengkap:</label>
            <input
              type="text"
              required
              value={newGuestName}
              onChange={e => setNewGuestName(e.target.value)}
              placeholder="Contoh: Bpk. Prof. Hendra & Istri"
              className="w-full px-3 py-2.5 rounded-xl border border-[#F5D9E5] bg-[#FFF9E8] text-[#300715] focus:outline-none focus:border-[#850F37]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1 text-[#300715]">Kategori Tamu:</label>
              <select
                value={newGuestCategory}
                onChange={e => setNewGuestCategory(e.target.value as Guest['category'])}
                className="w-full px-3 py-2.5 rounded-xl border border-[#F5D9E5] bg-[#FFF9E8] text-[#300715]"
              >
                <option value="Keluarga Besar">Keluarga Besar</option>
                <option value="Teman Kantor">Teman Kantor</option>
                <option value="Teman Kuliah">Teman Kuliah</option>
                <option value="Sahabat SMA">Sahabat SMA</option>
                <option value="VIP & Rekanan">VIP &amp; Rekanan</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[#300715]">Estimasi Pax (Orang):</label>
              <select
                value={newGuestPax}
                onChange={e => setNewGuestPax(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-[#F5D9E5] bg-[#FFF9E8] text-[#300715]"
              >
                <option value={1}>1 Orang</option>
                <option value={2}>2 Orang</option>
                <option value={3}>3 Orang</option>
                <option value={4}>4 Orang</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1 text-[#300715]">Nomor WhatsApp (Diawali 62):</label>
            <input
              type="tel"
              value={newGuestPhone}
              onChange={e => setNewGuestPhone(e.target.value)}
              placeholder="6281234567890"
              className="w-full px-3 py-2.5 rounded-xl border border-[#F5D9E5] bg-[#FFF9E8] text-[#300715] focus:outline-none focus:border-[#850F37]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#F5D9E5]">
            <button
              type="button"
              onClick={() => setIsAddGuestModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-white font-semibold"
            >
              Simpan &amp; Buat Link
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL IMPORT EXCEL (DEMO) */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Import Tamu dari Excel / CSV"
        subtitle="Unggah spreadsheet buku tamu Anda untuk membuat ratusan tautan otomatis."
      >
        <div className="space-y-4 text-xs text-center py-4">
          <div className="p-8 border-2 border-dashed border-[#F5D9E5] rounded-3xl bg-[#FFF9E8] space-y-2">
            <FileSpreadsheet className="w-10 h-10 text-[#850F37] mx-auto" />
            <p className="font-semibold text-stone-700">Tarik &amp; lepas file .xlsx atau .csv di sini</p>
            <p className="text-[11px] text-[#784453]">Format kolom: Nama, Kategori, No WA, Pax</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsImportModalOpen(false);
              showToast('Contoh 50 tamu dari spreadsheet berhasil diimpor!', 'success');
            }}
            className="w-full py-3 rounded-xl bg-[#850F37] text-white font-semibold hover:bg-[#700C2E]"
          >
            Simulasi Impor Contoh Excel (50 Tamu)
          </button>
        </div>
      </Modal>
    </div>
  );
};
