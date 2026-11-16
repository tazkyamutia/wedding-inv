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
import { Ornament } from '../components/Reveal';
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

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full flex flex-col lg:flex-row gap-10 items-start">
        {/* Left Sidebar */}
        <aside className="w-full lg:w-64 bg-white rounded-[1.75rem] p-6 border border-[#EBE0D3]/80 shrink-0">
          <div className="text-center pb-6 mb-5 border-b border-[#EBE0D3]/70">
            <div className="w-14 h-14 mx-auto rounded-full border border-[#D9773A]/30 flex items-center justify-center text-[#3B2418] font-serif-elegant italic text-xl">
              L&amp;B
            </div>
            <h4 className="mt-3 font-serif-elegant text-[1.2rem] leading-tight font-medium text-[#2B1A11]">
              Laras &amp; Bima
            </h4>
            <span className="mt-1 block text-[11px] sm:text-[10px] uppercase tracking-[0.14em] text-[#C4652A]">
              Paket Premium
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-[13px]">
            <button
              type="button"
              onClick={() => setActiveTab('ringkasan')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full transition-colors cursor-pointer ${
                activeTab === 'ringkasan'
                  ? 'bg-[#3B2418] text-[#FCF6EE]'
                  : 'text-[#7A6455] hover:bg-[#FCF6EE]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Ringkasan</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tamu')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full transition-colors cursor-pointer ${
                activeTab === 'tamu'
                  ? 'bg-[#3B2418] text-[#FCF6EE]'
                  : 'text-[#7A6455] hover:bg-[#FCF6EE]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>Daftar Tamu</span>
              </div>
              <span className={`text-[11px] sm:text-[10px] px-2 py-0.5 rounded-full ${
                activeTab === 'tamu' ? 'bg-white/20 text-white' : 'bg-[#FCF6EE] text-[#3B2418]'
              }`}>
                {totalGuests}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rsvp')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full transition-colors cursor-pointer ${
                activeTab === 'rsvp'
                  ? 'bg-[#3B2418] text-[#FCF6EE]'
                  : 'text-[#7A6455] hover:bg-[#FCF6EE]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4" />
                <span>RSVP &amp; Ucapan</span>
              </div>
              <span className={`text-[11px] sm:text-[10px] px-2 py-0.5 rounded-full ${
                activeTab === 'rsvp' ? 'bg-white/20 text-white' : 'bg-[#FCEBDD] text-[#3B2418]'
              }`}>
                {hadirCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('undangan')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full transition-colors cursor-pointer ${
                activeTab === 'undangan'
                  ? 'bg-[#3B2418] text-[#FCF6EE]'
                  : 'text-[#7A6455] hover:bg-[#FCF6EE]'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Undangan Saya</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pengaturan')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full transition-colors cursor-pointer ${
                activeTab === 'pengaturan'
                  ? 'bg-[#3B2418] text-[#FCF6EE]'
                  : 'text-[#7A6455] hover:bg-[#FCF6EE]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Pengaturan</span>
            </button>
          </nav>

          <div className="mt-6 pt-5 border-t border-[#EBE0D3]/70 space-y-2">
            <Link
              to="/u/laras-bima"
              target="_blank"
              className="w-full py-2.5 px-3 rounded-full bg-white hover:bg-[#FCEBDD] text-[#3B2418] text-xs font-medium flex items-center justify-center gap-2 border border-[#3B2418]/25 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Undangan</span>
            </Link>

            <Link
              to="/app/undangan/inv-laras-bima/editor"
              className="w-full py-2.5 px-3 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-[#FCF6EE] text-xs font-medium flex items-center justify-center gap-2 transition-colors"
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
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <Ornament align="left" />
                  <h1 className="type-elegant text-[#2B1A11]">Ringkasan</h1>
                  <p className="type-lead text-[#7A6455]">Sabtu, 20 Desember 2026 · Bandung</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddGuestModalOpen(true)}
                    className="px-5 py-2 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-[#FCF6EE] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Tamu</span>
                  </button>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                <StatCard
                  title="Total Tamu"
                  value={totalGuests}
                  subtitle="Terdaftar"
                  icon={<Users />}
                  colorTheme="charcoal"
                />
                <StatCard
                  title="Pasti Hadir"
                  value={hadirCount}
                  subtitle={`Estimasi ${totalPaxEst} orang`}
                  icon={<UserCheck />}
                  trend={`${totalPaxEst} orang · ${Math.round((hadirCount / totalGuests) * 100)}%`}
                  colorTheme="blush"
                />
                <StatCard
                  title="Belum Jawab"
                  value={belumMenjawabCount}
                  subtitle="Perlu dihubungi"
                  icon={<Clock />}
                  colorTheme="gold"
                />
                <StatCard
                  title="Tidak Hadir"
                  value={tidakHadirCount}
                  subtitle="Berhalangan"
                  icon={<UserX />}
                  colorTheme="blush"
                />
              </div>

              {/* Visual Breakdown Bar */}
              <div className="bg-white p-6 sm:p-7 rounded-[1.5rem] border border-[#EBE0D3]/80 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-elegant text-[1.2rem] font-medium text-[#2B1A11]">Respon Tamu</h3>
                  <span className="text-xs text-[#7A6455]">
                    {Math.round(((hadirCount + tidakHadirCount) / totalGuests) * 100)}% menjawab
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 rounded-full bg-[#FCEBDD] overflow-hidden flex">
                  <div
                    style={{ width: `${(hadirCount / totalGuests) * 100}%` }}
                    className="bg-[#3B2418] transition-all"
                    title={`Pasti Hadir: ${hadirCount}`}
                  />
                  <div
                    style={{ width: `${(tidakHadirCount / totalGuests) * 100}%` }}
                    className="bg-[#D9773A] transition-all"
                    title={`Tidak Hadir: ${tidakHadirCount}`}
                  />
                  <div
                    style={{ width: `${(belumMenjawabCount / totalGuests) * 100}%` }}
                    className="bg-[#F7C9A3] transition-all"
                    title={`Belum Menjawab: ${belumMenjawabCount}`}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#3B2418]" />
                    <span className="text-[#7A6455]">Hadir ({hadirCount})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#D9773A]" />
                    <span className="text-[#7A6455]">Tidak Hadir ({tidakHadirCount})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#F7C9A3]" />
                    <span className="text-[#7A6455]">Belum Menjawab ({belumMenjawabCount})</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DAFTAR TAMU */}
          {activeTab === 'tamu' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <Ornament align="left" />
                  <h2 className="type-elegant text-[#2B1A11]">Daftar Tamu</h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsImportModalOpen(true)}
                    className="px-4 py-2 rounded-full bg-white hover:bg-[#FCEBDD] text-[#3B2418] text-xs font-medium border border-[#3B2418]/25 flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px]"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Import Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddGuestModalOpen(true)}
                    className="px-5 py-2 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-[#FCF6EE] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px]"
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#EBE0D3] text-xs text-[#2B1A11] focus:outline-none focus:border-[#3B2418]/50"
                  />
                </div>

                <div className="w-full sm:w-auto flex items-center gap-2">
                                    <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                    className="px-4 py-2.5 rounded-full bg-white border border-[#EBE0D3] text-xs text-[#2B1A11] focus:outline-none focus:border-[#3B2418]/50"
                  >
                    <option value="all">Semua Status</option>
                    <option value="Hadir">Pasti Hadir</option>
                    <option value="Belum Menjawab">Belum Menjawab</option>
                    <option value="Tidak Hadir">Tidak Hadir</option>
                  </select>
                </div>
              </div>

              {/* Table of Guests */}
              <div className="overflow-x-auto border border-[#EBE0D3]/80 rounded-[1.5rem] bg-white">
                <table className="w-full text-left text-[13px] text-[#2B1A11]">
                  <thead className="text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455] border-b border-[#EBE0D3]/80">
                    <tr>
                      <th className="py-4 px-5 font-medium">Nama</th>
                      <th className="py-4 px-3 font-medium">Kategori</th>
                      <th className="py-4 px-3 font-medium">Pax</th>
                      <th className="py-4 px-3 font-medium">Status</th>
                      <th className="py-4 px-5 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE0D3]/60">
                    {filteredGuests.map(guest => {
                      const isCopied = copiedGuestId === guest.id;

                      return (
                        <tr key={guest.id} className="hover:bg-[#FFFDF9] transition-colors">
                          <td className="py-3.5 px-5 text-[#2B1A11]">
                            {guest.name}
                          </td>
                          <td className="py-3.5 px-3 text-[#7A6455]">
                            {guest.category}
                          </td>
                          <td className="py-3.5 px-3">
                            {guest.pax} Orang
                          </td>
                          <td className="py-3.5 px-3">
                            <span className={`inline-flex items-center gap-1.5 text-[11.5px] ${
                              guest.status === 'Hadir'
                                ? 'text-[#3B2418]'
                                : 'text-[#7A6455]'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                guest.status === 'Hadir'
                                  ? 'bg-[#3B2418]'
                                  : guest.status === 'Tidak Hadir'
                                  ? 'bg-[#D9773A]'
                                  : 'bg-[#F7C9A3]'
                              }`} />
                              {guest.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopyPersonalLink(guest)}
                                title="Salin Link Personal"
                                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FCEBDD] text-[#3B2418] border border-[#EBE0D3] transition-colors cursor-pointer"
                              >
                                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSendWhatsApp(guest)}
                                title="Kirim via WhatsApp"
                                className="h-8 px-3.5 rounded-full bg-[#1E7145] hover:bg-[#165634] text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                <span>WA</span>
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
              <div className="space-y-2">
                <Ornament align="left" />
                <h2 className="type-elegant text-[#2B1A11]">RSVP &amp; Ucapan</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'Aditya Pratama & Istri', status: 'Hadir (2 Orang)', msg: 'Selamat berbahagia Laras & Bima! Semoga sakinah, mawaddah, warahmah.', time: '10 menit lalu' },
                  { name: 'Keluarga Bpk. Wijaya', status: 'Hadir (4 Orang)', msg: 'Insya Allah kami hadir sekeluarga. Semoga lancar sampai hari H yaa!', time: '1 jam lalu' },
                  { name: 'Risa Amelia (Sahabat)', status: 'Hadir (1 Orang)', msg: 'Cantik banget Laras! Can’t wait to celebrate with you guys! ❤️', time: '3 jam lalu' },
                ].map((item, idx) => (
                  <div key={idx} className="p-6 rounded-[1.5rem] bg-white border border-[#EBE0D3]/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-serif-elegant font-medium text-[1.1rem] text-[#2B1A11]">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-[#7A6455]/70">{item.time}</span>
                    </div>
                    <span className="block text-[11px] sm:text-[10.5px] uppercase tracking-[0.12em] text-[#C4652A]">
                      {item.status}
                    </span>
                    <p className="font-serif-elegant italic text-[1rem] text-[#4A3427] leading-relaxed">
                      “{item.msg}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4 & 5: UNDANGAN & PENGATURAN */}
          {(activeTab === 'undangan' || activeTab === 'pengaturan') && (
            <div className="p-10 rounded-[1.75rem] bg-white border border-[#EBE0D3]/80 text-center space-y-5">
              <div className="w-12 h-12 rounded-full border border-[#D9773A]/30 text-[#3B2418] flex items-center justify-center mx-auto">
                <Settings className="w-5 h-5 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="font-serif-elegant text-[1.3rem] font-medium text-[#2B1A11]">Atur Undangan</h3>
                <p className="text-xs text-[#7A6455] mt-1">Ubah semuanya di editor.</p>
              </div>
              <Link
                to="/app/undangan/inv-laras-bima/editor"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B2418] text-[#FCF6EE] text-xs font-medium hover:bg-[#2E1C12] transition-colors"
              >
                <span>Buka Editor</span>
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
        subtitle="Setiap tamu mendapat link dengan namanya."
      >
        <form onSubmit={handleAddGuest} className="space-y-4 text-xs">
          <div>
            <label className="block mb-1.5 text-[#7A6455]">Nama Tamu</label>
            <input
              type="text"
              required
              value={newGuestName}
              onChange={e => setNewGuestName(e.target.value)}
              placeholder="Contoh: Bpk. Prof. Hendra & Istri"
              className="w-full px-4 py-2.5 rounded-full border border-[#EBE0D3] bg-white text-[#2B1A11] focus:outline-none focus:border-[#3B2418]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1.5 text-[#7A6455]">Kategori</label>
              <select
                value={newGuestCategory}
                onChange={e => setNewGuestCategory(e.target.value as Guest['category'])}
                className="w-full px-4 py-2.5 rounded-full border border-[#EBE0D3] bg-white text-[#2B1A11]"
              >
                <option value="Keluarga Besar">Keluarga Besar</option>
                <option value="Teman Kantor">Teman Kantor</option>
                <option value="Teman Kuliah">Teman Kuliah</option>
                <option value="Sahabat SMA">Sahabat SMA</option>
                <option value="VIP & Rekanan">VIP &amp; Rekanan</option>
              </select>
            </div>

            <div>
              <label className="block mb-1.5 text-[#7A6455]">Jumlah Orang</label>
              <select
                value={newGuestPax}
                onChange={e => setNewGuestPax(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-full border border-[#EBE0D3] bg-white text-[#2B1A11]"
              >
                <option value={1}>1 Orang</option>
                <option value={2}>2 Orang</option>
                <option value={3}>3 Orang</option>
                <option value={4}>4 Orang</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-[#7A6455]">Nomor WhatsApp</label>
            <input
              type="tel"
              value={newGuestPhone}
              onChange={e => setNewGuestPhone(e.target.value)}
              placeholder="6281234567890"
              className="w-full px-4 py-2.5 rounded-full border border-[#EBE0D3] bg-white text-[#2B1A11] focus:outline-none focus:border-[#3B2418]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={() => setIsAddGuestModalOpen(false)}
              className="px-5 py-2 rounded-full text-[#7A6455] hover:bg-[#FCEBDD] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-[#FCF6EE] font-medium cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL IMPORT EXCEL (DEMO) */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Import Tamu"
        subtitle="Link personal dibuat otomatis untuk setiap tamu."
      >
        <div className="space-y-4 text-xs text-center py-4">
          <div className="p-8 border border-dashed border-[#D9773A]/40 rounded-[1.5rem] bg-[#FFFDF9] space-y-2">
            <FileSpreadsheet className="w-8 h-8 text-[#3B2418] mx-auto stroke-[1.5]" />
            <p className="text-[#2B1A11]">Tarik file .xlsx atau .csv ke sini</p>
            <p className="text-[11px] text-[#7A6455]">Kolom: Nama, Kategori, No WA, Pax</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsImportModalOpen(false);
              showToast('Contoh 50 tamu dari spreadsheet berhasil diimpor!', 'success');
            }}
            className="w-full py-3 rounded-full bg-[#3B2418] text-[#FCF6EE] font-medium hover:bg-[#2E1C12] cursor-pointer"
          >
            Coba Impor Contoh (50 Tamu)
          </button>
        </div>
      </Modal>
    </div>
  );
};
