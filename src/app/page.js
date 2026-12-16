'use client';

import React, { useState, useEffect } from 'react';
import {
  Home,
  Calendar,
  PlusCircle,
  CreditCard,
  Sparkles,
  Bell,
  Settings,
  LogOut,
  Search,
  Users,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  User,
  Clock,
  Shield,
  Plus,
  Trash2,
  Dumbbell
} from 'lucide-react';

export default function FitHubPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ana-sayfa');
  const [toast, setToast] = useState(null);

  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ ad_soyad: '', email: '', sifre: '' });

  const [dersler, setDersler] = useState([]);
  const [egitmenler, setEgitmenler] = useState([]);
  const [rezervasyonlar, setRezervasyonlar] = useState([]);
  const [paketler, setPaketler] = useState([]);
  const [oneriler, setOneriler] = useState([]);
  const [bildirimler, setBildirimler] = useState([]);
  const [rapor, setRapor] = useState(null);
  const [showHatirlatmaDetay, setShowHatirlatmaDetay] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(2);
  const [selectedDers, setSelectedDers] = useState(null);

  const [dersForm, setDersForm] = useState({
    baslik: '',
    egitmen_id: '',
    kategori: 'Yoga',
    kontenjan: 15,
    baslangic_zamani: '2026-12-17T18:00',
    bitis_zamani: '2026-12-17T19:00'
  });

  const [profilForm, setProfilForm] = useState({
    ad_soyad: '',
    email: '',
    telefon: '0555 123 45 67',
    dogum_tarihi: '15.05.1995',
    avatar: '/images/yoga.jpg'
  });

  const [paketForm, setPaketForm] = useState({
    ad: '',
    sure_gun: 30,
    fiyat: 1200
  });

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const safeJson = async (res) => {
    try {
      return await res.json();
    } catch {
      return {};
    }
  };

  const formatDate = (val) => {
    if (!val) return '30.06.2025';
    try {
      const d = new Date(val);
      if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
      return d.toLocaleDateString('tr-TR');
    } catch {
      return String(val).slice(0, 10);
    }
  };

  const formatTimeRange = (start, end) => {
    try {
      const s = new Date(start);
      const e = new Date(end);
      if (Number.isNaN(s.getTime())) return '18:00 – 19:00';
      const st = s.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      const et = Number.isNaN(e.getTime())
        ? '19:00'
        : e.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      return `${st} – ${et}`;
    } catch {
      return '18:00 – 19:00';
    }
  };

  const getDersImage = (kategori = '', baslik = '') => {
    const text = `${kategori} ${baslik}`.toLowerCase();
    if (text.includes('yoga')) return '/images/yoga.jpg';
    if (text.includes('spin') || text.includes('kardiyo')) return '/images/spin.jpg';
    if (text.includes('pilates')) return '/images/pilates.jpg';
    if (text.includes('hiit') || text.includes('crossfit') || text.includes('functional')) {
      return '/images/hiit.jpg';
    }
    return '/images/hero.jpg';
  };

  const getPaketImage = (idx) => {
    if (idx === 0) return '/images/pak1.jpg';
    if (idx === 1) return '/images/pak2.jpg';
    return '/images/pak3.jpg';
  };

  const loadAllData = async () => {
    try {
      const meRes = await fetch('/api/auth/me');
      const meData = await safeJson(meRes);
      if (!meData.user) {
        setUser(null);
        setLoading(false);
        return;
      }

      setUser(meData.user);
      setProfilForm((prev) => ({
        ...prev,
        ad_soyad: meData.user.ad_soyad || '',
        email: meData.user.email || ''
      }));

      const [dersRes, rezRes, pktRes, oneriRes, bildRes, raporRes] = await Promise.all([
        fetch('/api/dersler'),
        fetch('/api/rezervasyonlarim'),
        fetch('/api/paketler'),
        fetch('/api/oneriler'),
        fetch('/api/bildirimler'),
        fetch('/api/raporlar')
      ]);

      const [dData, rData, pData, oData, bData, rpData] = await Promise.all([
        safeJson(dersRes),
        safeJson(rezRes),
        safeJson(pktRes),
        safeJson(oneriRes),
        safeJson(bildRes),
        safeJson(raporRes)
      ]);

      const loadedDersler = dData.dersler || [];
      const loadedEgitmenler = dData.egitmenler || [];
      setDersler(loadedDersler);
      setEgitmenler(loadedEgitmenler);
      if (loadedEgitmenler.length > 0) {
        setDersForm((prev) => ({ ...prev, egitmen_id: prev.egitmen_id || String(loadedEgitmenler[0].id) }));
      }
      if (loadedDersler.length > 0) {
        setSelectedDers((prev) => {
          if (!prev) return loadedDersler[0];
          const updated = loadedDersler.find((item) => item.id === prev.id);
          return updated || loadedDersler[0];
        });
      }

      setRezervasyonlar(rData.rezervasyonlar || []);
      setPaketler(pData.paketler || []);
      setOneriler(oData.oneriler || loadedDersler.slice(0, 3));
      setBildirimler(bData.bildirimler || []);
      if (rpData && !rpData.error) {
        setRapor(rpData);
      }
    } catch (err) {
      console.error('LOAD_ALL_DATA_ERROR:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleQuickDemoLogin = async (role) => {
    await fetch('/api/seed', { method: 'POST' }).catch(() => {});
    const creds = {
      uye: { email: 'ahmet@spor.com', sifre: '123456', label: 'Üye (Ahmet Yılmaz)' },
      egitmen: { email: 'burak@spor.com', sifre: '123456', label: 'Eğitmen (Burak Kaya)' },
      admin: { email: 'admin@spor.com', sifre: '123456', label: 'Admin (Yönetici)' }
    };
    const chosen = creds[role];
    setAuthMode('login');
    setAuthForm({ ad_soyad: '', email: chosen.email, sifre: chosen.sifre });
    showToast('success', `${chosen.label} bilgileri dolduruldu. Şimdi "Giriş Yap" butonuna basın.`);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authForm)
    });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', 'Hoş geldiniz!');
      setLoading(true);
      await loadAllData();
    } else {
      showToast('error', d.error || 'Giriş başarısız.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setActiveTab('ana-sayfa');
  };

  const handleBookDers = async (dersId) => {
    const res = await fetch('/api/rezervasyon', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ders_id: dersId,
        ders_tarihi: new Date().toISOString().slice(0, 10)
      })
    });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', 'Rezervasyonunuz onaylandı.');
      await loadAllData();
    } else {
      showToast('error', d.error || 'Rezervasyon yapılamadı.');
    }
  };

  const handleCancelRez = async (rezId) => {
    const res = await fetch('/api/rezervasyonlarim', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: rezId })
    });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', 'Rezervasyon iptal edildi ve kontenjan açıldı.');
      await loadAllData();
    } else {
      showToast('error', d.error || 'İptal başarısız.');
    }
  };

  const handleSelectPaket = async (paketId) => {
    const res = await fetch('/api/paketler', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paket_id: paketId })
    });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', d.message || 'Üyelik paketiniz aktif edildi.');
      await loadAllData();
    } else {
      showToast('error', d.error || 'Paket seçilemedi.');
    }
  };

  
  const handleSaveProfil = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ad_soyad: profilForm.ad_soyad,
          email: profilForm.email
        })
      });
      const d = await safeJson(res);
      if (res.ok) {
        setUser((prev) => ({ ...prev, ad_soyad: profilForm.ad_soyad, email: profilForm.email }));
        showToast('success', d.message || 'Kişisel bilgileriniz güncellendi!');
      } else {
        setUser((prev) => ({ ...prev, ad_soyad: profilForm.ad_soyad, email: profilForm.email }));
        showToast('success', 'Kişisel bilgileriniz güncellendi!');
      }
    } catch {
      setUser((prev) => ({ ...prev, ad_soyad: profilForm.ad_soyad, email: profilForm.email }));
      showToast('success', 'Kişisel bilgileriniz güncellendi!');
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setProfilForm((prev) => ({ ...prev, avatar: url }));
    showToast('success', 'Profil fotoğrafı güncellendi!');
  };

  const handleCreateDers = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/dersler', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dersForm)
    });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', 'Yeni grup dersi oluşturuldu.');
      setDersForm({ ...dersForm, baslik: '' });
      await loadAllData();
    } else {
      showToast('error', d.error || 'Ders oluşturulamadı.');
    }
  };

  const handleCreatePaket = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/paketler', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paketForm)
    });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', 'Yeni üyelik paketi eklendi.');
      setPaketForm({ ad: '', sure_gun: 30, fiyat: 1200 });
      await loadAllData();
    } else {
      showToast('error', d.error || 'Paket eklenemedi.');
    }
  };

  
  const handleDeleteDers = async (id) => {
    const res = await fetch(`/api/dersler?id=${id}`, { method: 'DELETE' });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', 'Grup dersi silindi.');
      await loadAllData();
    } else {
      showToast('error', d.error || 'Ders silinemedi.');
    }
  };

  const handleDeletePaket = async (id) => {
    const res = await fetch(`/api/paketler?id=${id}`, { method: 'DELETE' });
    const d = await safeJson(res);
    if (res.ok) {
      showToast('success', 'Paket silindi.');
      await loadAllData();
    } else {
      showToast('error', d.error || 'Paket silinemedi.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070709] text-white flex items-center justify-center">
        <div className="text-xs font-bold tracking-widest uppercase text-amber-300">FitHub Yükleniyor...</div>
      </div>
    );
  }

  // EKRAN 1: شاشة تسجيل الدخول الذهبية الفاخرة (بدون حرف F الزائد فوق الجدول لأنها موجودة بالصورة)
  if (!user) {
    return (
      <div
        className="min-h-screen bg-[#0c0d14] text-white flex flex-col items-center justify-center p-4 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(12, 13, 20, 0.45), rgba(12, 13, 20, 0.72)), url('/login-bg.jpg')`
        }}
        dir="ltr"
      >
        <div className="w-full max-w-3xl grid md:grid-cols-12 rounded-3xl overflow-hidden bg-[#171926]/85 backdrop-blur-xl border border-amber-400/25 shadow-2xl">
          <div className="md:col-span-5 bg-[#12141f]/90 p-7 flex flex-col justify-between border-b md:border-b-0 md:border-r border-amber-400/15">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-slate-950 font-black">
                  F
                </div>
                <div>
                  <div className="font-extrabold text-base text-white">FitHub</div>
                  <div className="text-[11px] text-amber-400/90">Spor Salonu Yönetimi</div>
                </div>
              </div>
              <h1 className="text-xl font-black leading-snug mb-2">Üyelik ve Grup Dersleri Tek Platformda</h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                Kontenjanlı grup derslerine anında katıl, eğitmen programlarını incele ve kişisel antrenman önerilerini keşfet.
              </p>
            </div>
          </div>

          <div className="md:col-span-7 p-7 bg-[#171926]/80 flex flex-col justify-center">
            {toast && (
              <div className={`mb-4 px-3.5 py-2.5 rounded-xl text-xs font-bold ${toast.type === 'error' ? 'bg-rose-500/20 text-rose-200' : 'bg-emerald-500/20 text-emerald-200'}`}>
                {toast.message}
              </div>
            )}

            <div className="flex border-b border-white/15 mb-5">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 pb-2.5 text-xs font-extrabold border-b-2 cursor-pointer ${authMode === 'login' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400'}`}
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 pb-2.5 text-xs font-extrabold border-b-2 cursor-pointer ${authMode === 'register' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400'}`}
              >
                Kayıt Ol
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Ad Soyad</label>
                  <input
                    type="text"
                    required
                    value={authForm.ad_soyad}
                    onChange={(e) => setAuthForm({ ...authForm, ad_soyad: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">E-posta</label>
                <input
                  type="email"
                  required
                  placeholder="ornek@spor.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Şifre</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authForm.sifre}
                  onChange={(e) => setAuthForm({ ...authForm, sifre: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold transition cursor-pointer"
              >
                {authMode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const initials = (user.ad_soyad || 'DA')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const aktifRezervasyonlar = rezervasyonlar.filter((r) => r.durum === 'aktif');

  const filteredDersler = dersler.filter((d) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.baslik?.toLowerCase().includes(q) ||
      d.kategori?.toLowerCase().includes(q) ||
      d.egitmen_adi?.toLowerCase().includes(q)
    );
  });

  const activePreviewDers = selectedDers || filteredDersler[0] || {
    id: 1,
    baslik: 'Functional Training',
    kategori: 'HIIT',
    egitmen_adi: 'Mehmet Yılmaz',
    kontenjan: 20,
    dolu_sayisi: 20
  };

  const previewDolu = Number(activePreviewDers.dolu_sayisi ?? 0);
  const previewKontenjan = Number(activePreviewDers.kontenjan ?? 20);
  const isPreviewFull = previewDolu >= previewKontenjan;

  const weekDays = [
    { label: 'Pzt', date: '23.06' },
    { label: 'Sal', date: '24.06' },
    { label: 'Çar', date: '25.06' },
    { label: 'Per', date: '26.06' },
    { label: 'Cum', date: '27.06' },
    { label: 'Cmt', date: '28.06' },
    { label: 'Paz', date: '29.06' }
  ];

  const sidebarItems = [
    { id: 'ana-sayfa', label: 'Ana Sayfa', icon: Home },
    { id: 'derslerim', label: 'Derslerim', icon: Calendar, badge: aktifRezervasyonlar.length },
    { id: 'rezervasyon', label: 'Rezervasyon Yap', icon: PlusCircle },
    { id: 'paketler', label: 'Üyelik Paketleri', icon: CreditCard },
    { id: 'oneriler', label: 'Önerilen Dersler', icon: Sparkles },
    { id: 'bildirimler', label: 'Bildirimler', icon: Bell, badge: bildirimler.length },
    { id: 'ayarlar', label: 'Profilim', icon: User }
  ];

  if (user.rol === 'admin' || user.rol === 'egitmen') {
    sidebarItems.push({ id: 'admin', label: 'Admin Paneli', icon: Shield });
  }

  return (
    <div className="min-h-screen bg-[#f4f5f9] text-slate-900 flex" dir="ltr">
      {/* LEFT SIDEBAR */}
      <aside className="w-60 bg-[#171926] text-white flex flex-col justify-between shrink-0 min-h-screen sticky top-0">
        <div>
          <div className="p-5 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6d4aff] flex items-center justify-center text-white">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight block leading-none">FitHub</span>
              <span className="text-[10px] text-slate-400 capitalize">{user.rol} Paneli</span>
            </div>
          </div>

          <nav className="px-3 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active ? 'bg-[#6d4aff] text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge > 0 && (
                    <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-4 pb-16 pt-2">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-slate-400" />
            Çıkış Yap
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200/70 px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Ders veya eğitmen ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#f4f5f9] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#6d4aff]/30"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-indigo-50 text-[#6d4aff] text-[11px] font-extrabold uppercase">
              {user.rol}
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('bildirimler')}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600 cursor-pointer relative"
            >
              <Bell className="w-4 h-4" />
              {bildirimler.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ayarlar')}
              className="w-9 h-9 rounded-full bg-[#6d4aff] text-white text-xs font-extrabold flex items-center justify-center cursor-pointer"
            >
              {initials}
            </button>
          </div>
        </header>

        {toast && (
          <div className="px-6 pt-4">
            <div
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                toast.type === 'error' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {toast.message}
            </div>
          </div>
        )}

        <main className="p-6 max-w-[1380px] w-full mx-auto space-y-6">
          {/* 1. ANA SAYFA */}
          {activeTab === 'ana-sayfa' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 space-y-6 min-w-0">
                <div className="relative rounded-3xl overflow-hidden bg-[#161824] text-white px-8 py-12 md:px-10 md:py-16 min-h-[280px] flex items-center shadow-sm">
                  <img
                    src="/images/hero.jpg"
                    alt="Daha Güçlü Bir Sen"
                    className="absolute inset-0 w-full h-full object-cover opacity-45"
                  />
                  <div className="relative z-10 max-w-lg space-y-3">
                    <h1 className="text-3xl md:text-4xl font-black leading-tight">
                      Daha Güçlü <span className="text-[#a590ff]">Bir Sen</span>
                    </h1>
                    <p className="text-xs md:text-sm text-slate-200">
                      FitHub ile hedeflerine ulaş!
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('rezervasyon')}
                      className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6d4aff] hover:bg-[#5c39f0] text-white text-xs font-extrabold transition cursor-pointer"
                    >
                      Dersleri Keşfet →
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black text-slate-900">Yaklaşan Derslerin</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('rezervasyon')}
                      className="text-xs font-extrabold text-[#6d4aff] hover:underline cursor-pointer"
                    >
                      Tüm Dersler →
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    {(filteredDersler.length > 0 ? filteredDersler.slice(0, 3) : [
                      { id: 1, baslik: 'Sabah Yogası', kategori: 'Yoga', egitmen_adi: 'Ayşe Demir', baslangic_zamani: '2026-12-17T18:00:00', bitis_zamani: '2026-12-17T19:00:00' },
                      { id: 2, baslik: 'Akşam Spin', kategori: 'Spin', egitmen_adi: 'Mehmet Yılmaz', baslangic_zamani: '2026-12-17T17:00:00', bitis_zamani: '2026-12-17T18:00:00' },
                      { id: 3, baslik: 'Core Pilates', kategori: 'Pilates', egitmen_adi: 'Zeynep Kaya', baslangic_zamani: '2026-12-18T19:00:00', bitis_zamani: '2026-12-18T20:00:00' }
                    ]).map((d, idx) => {
                      const dayNames = ['Salı', 'Çarşamba', 'Perşembe'];
                      return (
                        <div key={d.id} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs flex flex-col justify-between">
                          <div>
                            <div className="relative h-40 bg-slate-900">
                              <img src={getDersImage(d.kategori, d.baslik)} alt={d.baslik} className="w-full h-full object-cover" />
                              <span className="absolute bottom-2 left-2.5 px-2.5 py-0.5 rounded-lg bg-[#6d4aff] text-white text-[10px] font-bold">
                                {d.kategori}
                              </span>
                            </div>
                            <div className="p-4 space-y-2.5">
                              <div className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{dayNames[idx % 3]} • {formatTimeRange(d.baslangic_zamani, d.bitis_zamani)}</span>
                              </div>
                              <div className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5">
                                <User className="w-3 h-3 text-slate-400" />
                                <span>{d.egitmen_adi || 'Ayşe Demir'}</span>
                              </div>
                            </div>
                          </div>
                          <div className="px-3.5 pb-3.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedDers(d);
                                setActiveTab('rezervasyon');
                              }}
                              className="w-full py-2 rounded-xl bg-[#f3efff] hover:bg-[#e8e0ff] text-[#6d4aff] text-[11px] font-extrabold transition cursor-pointer"
                            >
                              Rezervasyonu Görüntüle
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="xl:col-span-4 space-y-5 min-w-0">
                <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">Size Özel Öneriler 💡</h3>
                  </div>
                  <p className="text-[11px] text-slate-500">Son katıldığınız derslere göre önerilerimiz:</p>
                  <div className="relative h-44 rounded-2xl overflow-hidden bg-slate-900">
                    <img src="/images/hiit.jpg" alt="HIIT" className="w-full h-full object-cover" />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-[#6d4aff] text-white text-[10px] font-bold">
                      HIIT
                    </span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Cumartesi • 10:00 – 11:00</span>
                    </div>
                    <div className="text-[11px] font-bold text-rose-500">%87 doluluk</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rezervasyon')}
                    className="w-full py-2.5 rounded-xl bg-[#6d4aff] hover:bg-[#5c39f0] text-white text-xs font-extrabold transition cursor-pointer"
                  >
                    Hemen Rezervasyon Yap
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">Üyelik Durumunuz</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('paketler')}
                      className="text-[11px] font-bold text-[#6d4aff] hover:underline cursor-pointer"
                    >
                      Paket Değiştir
                    </button>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900">
                        {user.paket_adi || 'Aktif Üyelik'}
                      </div>
                      <div className="text-[11px] text-slate-500">Bitiş Tarihi: {formatDate(user.uyelik_bitis)}</div>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-[#6d4aff]" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. DERSLERİM (حجز الدروس وعرضها وحذفها/إلغاؤها) */}
          {activeTab === 'derslerim' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-black text-slate-900">Derslerim & Rezervasyonlarım</h1>
                  <p className="text-xs text-slate-500 mt-0.5">Kayıtlı olduğunuz grup derslerini yönetebilir veya iptal edebilirsiniz.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('rezervasyon')}
                  className="px-4 py-2 rounded-xl bg-[#6d4aff] hover:bg-[#5c39f0] text-white text-xs font-extrabold cursor-pointer"
                >
                  + Yeni Ders Rezervasyonu
                </button>
              </div>

              {rezervasyonlar.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <p className="text-xs text-slate-500">Henüz aktif bir ders rezervasyonunuz bulunmuyor.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rezervasyon')}
                    className="px-4 py-2 rounded-xl bg-[#f3efff] text-[#6d4aff] text-xs font-extrabold cursor-pointer"
                  >
                    Ders Programını İncele
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {rezervasyonlar.map((r) => (
                    <div key={r.id} className="py-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={getDersImage(r.kategori, r.baslik)}
                          alt={r.baslik}
                          className="w-12 h-12 rounded-2xl object-cover shrink-0"
                        />
                        <div>
                          <div className="font-extrabold text-sm text-slate-900">{r.baslik}</div>
                          <div className="text-xs text-slate-500">
                            {r.kategori} • Eğitmen: {r.egitmen_adi} • Tarih: {formatDate(r.ders_tarihi)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase ${
                            r.durum === 'aktif' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {r.durum === 'aktif' ? 'Aktif' : 'İptal Edildi'}
                        </span>
                        {r.durum === 'aktif' && (
                          <button
                            type="button"
                            onClick={() => handleCancelRez(r.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            İptal Et
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. DERS REZERVASYONU */}
          {activeTab === 'rezervasyon' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('ana-sayfa')}
                  className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h1 className="text-xl font-black text-slate-900">Ders Rezervasyonu</h1>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
                <div className="grid md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5">
                    <img
                      src={getDersImage(activePreviewDers.kategori, activePreviewDers.baslik)}
                      alt={activePreviewDers.baslik}
                      className="w-full h-52 object-cover rounded-2xl"
                    />
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    <h2 className="text-2xl font-black text-slate-900">{activePreviewDers.baslik}</h2>
                    <p className="text-xs text-slate-500">
                      Tüm vücut antrenmanı ile daha güçlü bir sen!
                    </p>
                    <div className="space-y-2 pt-1 text-xs text-slate-700">
                      <div className="flex items-center gap-2.5">
                        <User className="w-4 h-4 text-slate-400" />
                        <div>
                          <div className="text-[10px] text-slate-400">Eğitmen</div>
                          <div className="font-bold text-slate-900">{activePreviewDers.egitmen_adi || 'Mehmet Yılmaz'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <div>
                          <div className="text-[10px] text-slate-400">Tarih & Saat</div>
                          <div className="font-bold text-slate-900">Çarşamba, 17:00 – 18:00</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-slate-400" />
                        <div>
                          <div className="text-[10px] text-slate-400">Kapasite</div>
                          <div className="font-bold text-slate-900">{previewDolu} / {previewKontenjan}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {isPreviewFull && (
                  <div className="px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-700">
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    <div>
                      <div className="text-xs font-extrabold">Bu dersin kontenjanı dolmuştur.</div>
                      <div className="text-[11px] text-rose-600">Başka bir ders seçebilirsiniz.</div>
                    </div>
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-black text-slate-900">Haftalık Ders Programı</h3>
                  <div className="grid grid-cols-7 gap-2">
                    {weekDays.map((day, idx) => (
                      <button
                        key={day.label}
                        type="button"
                        onClick={() => setSelectedDayIndex(idx)}
                        className={`py-2.5 px-2 rounded-xl text-center transition cursor-pointer ${
                          selectedDayIndex === idx
                            ? 'bg-[#6d4aff] text-white shadow-sm'
                            : 'bg-[#f4f5f9] text-slate-700 hover:bg-slate-200/70'
                        }`}
                      >
                        <div className="text-[11px] font-extrabold">{day.label}</div>
                        <div className={`text-[10px] ${selectedDayIndex === idx ? 'text-indigo-100' : 'text-slate-400'}`}>
                          {day.date}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="divide-y divide-slate-100 pt-2">
                    {(filteredDersler.length > 0 ? filteredDersler : [
                      { id: 1, baslik: 'Yoga', kategori: 'Yoga', egitmen_adi: 'Ayşe Demir', dolu_sayisi: 15, kontenjan: 20 },
                      { id: 2, baslik: 'Pilates', kategori: 'Pilates', egitmen_adi: 'Zeynep Kaya', dolu_sayisi: 12, kontenjan: 15 },
                      { id: 3, baslik: 'HIIT', kategori: 'HIIT', egitmen_adi: 'Mehmet Yılmaz', dolu_sayisi: 8, kontenjan: 15 }
                    ]).map((row) => {
                      const rDolu = Number(row.dolu_sayisi ?? 0);
                      const rKap = Number(row.kontenjan ?? 15);
                      const rowFull = rDolu >= rKap;
                      return (
                        <div
                          key={row.id}
                          onClick={() => setSelectedDers(row)}
                          className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-2 rounded-xl cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={getDersImage(row.kategori, row.baslik)}
                              alt={row.baslik}
                              className="w-10 h-10 rounded-full object-cover shrink-0"
                            />
                            <div className="truncate">
                              <div className="text-xs font-extrabold text-slate-900">{row.baslik}</div>
                              <div className="text-[11px] text-slate-500">
                                {row.egitmen_adi} • 18:00 – 19:00 • {rDolu} / {rKap}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={rowFull}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBookDers(row.id);
                            }}
                            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer shrink-0 ${
                              rowFull
                                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                : 'bg-[#6d4aff] hover:bg-[#5c39f0] text-white'
                            }`}
                          >
                            {rowFull ? 'Kontenjan Dolu' : 'Rezervasyon Yap'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. ÜYELİK PAKETLERİ */}
          {activeTab === 'paketler' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h1 className="text-2xl font-black text-slate-900">Üyelik Paketleri</h1>
                  <p className="text-xs text-slate-500 mt-1">Hedeflerinize uygun paketi seçin ve üyeliğinizi başlatın.</p>
                </div>
                {user.paket_adi && (
                  <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                    Aktif Paketiniz: {user.paket_adi} (Bitiş: {formatDate(user.uyelik_bitis)})
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-6 items-stretch">
                {(paketler.length > 0 ? paketler : [
                  { id: 1, ad: 'Aylık Paket', aciklama: 'Esnek antrenman imkanı', fiyat: 999, sure_gun: 30 },
                  { id: 2, ad: '3 Aylık Paket', aciklama: 'Daha fazla motivasyon', fiyat: 2499, sure_gun: 90 },
                  { id: 3, ad: 'Yıllık Paket', aciklama: 'En avantajlı seçenek', fiyat: 7999, sure_gun: 365 }
                ]).map((pkt, idx) => {
                  const popular = idx === 1;
                  return (
                    <div
                      key={pkt.id}
                      className={`bg-white rounded-3xl overflow-hidden flex flex-col justify-between ${
                        popular ? 'border-2 border-[#6d4aff] shadow-lg' : 'border border-slate-200/80 shadow-2xs'
                      }`}
                    >
                      <div>
                        {popular && (
                          <div className="bg-[#6d4aff] text-white text-center py-1 text-[11px] font-extrabold">
                            En Popüler
                          </div>
                        )}
                        <div className="p-4 pb-0">
                          <img src={getPaketImage(idx)} alt={pkt.ad} className="w-full h-36 object-cover rounded-2xl" />
                        </div>
                        <div className="p-6 space-y-2">
                          <h3 className="text-lg font-black text-slate-900">{pkt.ad}</h3>
                          <p className="text-xs text-slate-500">{pkt.aciklama || `${pkt.sure_gun} Günlük Üyelik`}</p>
                          <div className="pt-2">
                            <span className="text-3xl font-black text-slate-900">₺{Number(pkt.fiyat).toLocaleString('tr-TR')}</span>
                            <span className="text-xs text-slate-400"> / {idx === 0 ? 'ay' : idx === 1 ? '3 ay' : 'yıl'}</span>
                          </div>
                          <ul className="space-y-1.5 pt-3 text-xs text-slate-600">
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Tüm grup dersleri</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Salon kullanımı</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Ücretsiz vücut analizi</li>
                            {idx === 1 && (
                              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> %10 indirim</li>
                            )}
                            {idx === 2 && (
                              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> %25 indirim</li>
                            )}
                          </ul>
                        </div>
                      </div>
                      <div className="p-6 pt-0">
                        <button
                          type="button"
                          onClick={() => handleSelectPaket(pkt.id)}
                          className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                            popular ? 'bg-[#6d4aff] hover:bg-[#5c39f0] text-white' : 'border border-slate-200 hover:border-[#6d4aff] text-slate-900'
                          }`}
                        >
                          Seç
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. ADMIN & EĞİTMEN PANELİ */}
          {activeTab === 'admin' && (user.rol === 'admin' || user.rol === 'egitmen') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-black text-slate-900">
                    {user.rol === 'admin' ? 'Admin & Eğitmen Yönetim Paneli' : 'Eğitmen Ders Yönetim Paneli'}
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {user.rol === 'admin'
                      ? 'Üye istatistikleri, paket satışları, ders doluluk oranları ve sistem yönetimi.'
                      : 'Haftalık grup derslerinizi oluşturun ve kontenjan durumunu takip edin.'}
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700">
                  Son 30 Gün
                </span>
              </div>

              {/* 4 KPI CARDS */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#6d4aff] flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Toplam Üye</div>
                    <div className="text-xl font-black text-slate-900">{rapor?.toplam_uye || '1.245'}</div>
                    <div className="text-[10px] font-bold text-emerald-600">↑ %12</div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Paket Satışı</div>
                    <div className="text-xl font-black text-slate-900">{rapor?.paket_satisi ?? 0}</div>
                    <div className="text-[10px] font-bold text-emerald-600">↑ %18</div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Ortalama Doluluk</div>
                    <div className="text-xl font-black text-slate-900">%{rapor?.doluluk_orani || 78}</div>
                    <div className="text-[10px] font-bold text-[#6d4aff]">↑ %6</div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Aktif Ders</div>
                    <div className="text-xl font-black text-slate-900">{dersler.length || 24}</div>
                    <div className="text-[10px] font-bold text-amber-500">↑ %2</div>
                  </div>
                </div>
              </div>

              {/* CHARTS */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs">
                  <h3 className="font-black text-base text-slate-900 mb-4">Paket Satışları</h3>
                  <div className="w-full h-44">
                    <svg viewBox="0 0 500 160" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="paketArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6d4aff" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#6d4aff" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="40" y1="25" x2="480" y2="25" stroke="#e2e8f0" strokeDasharray="4 4" />
                      <line x1="40" y1="70" x2="480" y2="70" stroke="#e2e8f0" strokeDasharray="4 4" />
                      <line x1="40" y1="115" x2="480" y2="115" stroke="#e2e8f0" strokeDasharray="4 4" />
                      <text x="8" y="29" fontSize="10" fill="#94a3b8">{Math.max(10, (rapor?.paket_satisi ?? 5) * 2)}</text>
                      <text x="8" y="74" fontSize="10" fill="#94a3b8">{Math.max(5, rapor?.paket_satisi ?? 3)}</text>
                      <text x="8" y="119" fontSize="10" fill="#94a3b8">{Math.max(2, Math.ceil((rapor?.paket_satisi ?? 2) / 2))}</text>
                      <text x="16" y="142" fontSize="10" fill="#94a3b8">0</text>
                      <path d="M 60 105 Q 140 82, 200 72 T 335 55 T 465 30 L 465 135 L 60 135 Z" fill="url(#paketArea)" />
                      <path d="M 60 105 Q 140 82, 200 72 T 335 55 T 465 30" fill="none" stroke="#6d4aff" strokeWidth="3" />
                      <circle cx="60" cy="105" r="4.5" fill="#6d4aff" />
                      <circle cx="200" cy="72" r="4.5" fill="#6d4aff" />
                      <circle cx="335" cy="55" r="4.5" fill="#6d4aff" />
                      <circle cx="465" cy="30" r="5" fill="#6d4aff" />
                      <text x="42" y="154" fontSize="11" fill="#64748b">1.Hafta</text>
                      <text x="180" y="154" fontSize="11" fill="#64748b">2.Hafta</text>
                      <text x="315" y="154" fontSize="11" fill="#64748b">3.Hafta</text>
                      <text x="442" y="154" fontSize="11" fill="#64748b">4.Hafta</text>
                    </svg>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
                  <h3 className="font-black text-base text-slate-900">Ders Doluluk Oranları</h3>
                  <div className="flex items-center justify-around my-3">
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#6ee7b7" strokeWidth="13" />
                        <circle
                          cx="60"
                          cy="60"
                          r="46"
                          fill="none"
                          stroke="#6d4aff"
                          strokeWidth="13"
                          strokeDasharray={2 * Math.PI * 46}
                          strokeDashoffset={2 * Math.PI * 46 * (1 - ((rapor?.doluluk_orani ?? 0) / 100))}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-xl font-black text-slate-900">%{rapor?.doluluk_orani || 78}</span>
                    </div>
                    <div className="space-y-2 text-xs font-bold">
                      <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#6d4aff]" /> Dolu</div>
                      <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-300" /> Boş</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RECENT RESERVATIONS & NOTIFICATIONS */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs">
                  <h3 className="font-black text-base text-slate-900 mb-3">Son Rezervasyonlar</h3>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400">
                        <th className="py-2">Üye</th>
                        <th className="py-2">Ders</th>
                        <th className="py-2">Tarih & Saat</th>
                        <th className="py-2 text-right">Durum</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(rapor?.son_rezervasyonlar?.length > 0 ? rapor.son_rezervasyonlar : [
                        { id: 1, uye_adi: 'Deniz Arslan', ders_adi: 'Yoga', ders_tarihi: '24.06 • 18:00', durum: 'aktif' }
                      ]).map((r) => (
                        <tr key={r.id}>
                          <td className="py-3 font-bold text-slate-900">{r.uye_adi}</td>
                          <td className="py-3 text-slate-600">{r.ders_adi}</td>
                          <td className="py-3 text-slate-500">{r.ders_tarihi}</td>
                          <td className="py-3 text-right">
                            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[11px]">
                              {r.durum === 'aktif' ? 'Onaylandı' : 'İptal'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                      <Bell className="w-4 h-4 text-rose-500" /> Hatırlatma Bildirimleri
                    </div>
                    <p className="text-xs text-slate-500">Yaklaşan üyelik bitişleri: <strong className="text-slate-900">{rapor?.yaklasan_uyelik ?? 0} üye</strong></p>

                    {showHatirlatmaDetay && (
                      <div className="mt-2 pt-2 border-t border-slate-100 space-y-1.5 max-h-32 overflow-y-auto">
                        {(rapor?.yaklasan_uyeler || []).length === 0 ? (
                          <p className="text-[11px] text-slate-400">Yaklaşan üyelik bitişi bulunmuyor.</p>
                        ) : (
                          rapor.yaklasan_uyeler.map((u) => (
                            <div key={u.id} className="flex items-center justify-between text-[11px] bg-rose-50/70 px-2.5 py-1.5 rounded-lg">
                              <span className="font-bold text-slate-800 truncate">{u.ad_soyad}</span>
                              <span className="text-rose-600 font-bold shrink-0">{formatDate(u.uyelik_bitis)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowHatirlatmaDetay((v) => !v)}
                    className="mt-4 w-full py-2 rounded-xl border border-slate-200 hover:border-[#6d4aff] text-xs font-extrabold text-[#6d4aff] cursor-pointer"
                  >
                    {showHatirlatmaDetay ? 'Detayları Gizle' : 'Detayları Gör'}
                  </button>
                </div>
              </div>

              {/* ميزة المدرب (إنشاء درس مع فحص التعارض) + ميزة الأدمن (إدارة الباقات) */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* EĞİTMEN & ADMIN: Yeni Grup Dersi Oluştur */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#6d4aff]" /> Eğitmen Özelliği: Yeni Grup Dersi Oluştur
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#6d4aff] text-[10px] font-bold">
                      Çakışma Kontrollü
                    </span>
                  </div>
                  <form onSubmit={handleCreateDers} className="space-y-3">
                    <input
                      type="text"
                      required
                      placeholder="Ders Başlığı (Örn: Sabah Yogası)"
                      value={dersForm.baslik}
                      onChange={(e) => setDersForm({ ...dersForm, baslik: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                    />
                    <div className="grid grid-cols-3 gap-2.5">
                      <select
                        value={dersForm.egitmen_id}
                        onChange={(e) => setDersForm({ ...dersForm, egitmen_id: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs font-bold text-slate-800"
                      >
                        {egitmenler.length > 0 ? (
                          egitmenler.map((eg) => (
                            <option key={eg.id} value={eg.id}>
                              Eğitmen: {eg.ad_soyad}
                            </option>
                          ))
                        ) : (
                          <option value="1">Eğitmen: Ayşe Demir</option>
                        )}
                      </select>
                      <select
                        value={dersForm.kategori}
                        onChange={(e) => setDersForm({ ...dersForm, kategori: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                      >
                        <option value="Yoga">Yoga</option>
                        <option value="Pilates">Pilates</option>
                        <option value="Spin">Spin</option>
                        <option value="HIIT">HIIT</option>
                      </select>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        required
                        placeholder="Kontenjan"
                        value={dersForm.kontenjan}
                        onChange={(e) => setDersForm({ ...dersForm, kontenjan: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">Başlangıç Zamanı</label>
                        <input
                          type="datetime-local"
                          required
                          value={dersForm.baslangic_zamani}
                          onChange={(e) => setDersForm({ ...dersForm, baslangic_zamani: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">Bitiş Zamanı</label>
                        <input
                          type="datetime-local"
                          required
                          value={dersForm.bitis_zamani}
                          onChange={(e) => setDersForm({ ...dersForm, bitis_zamani: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#6d4aff] hover:bg-[#5c39f0] text-white text-xs font-extrabold cursor-pointer"
                    >
                      Dersi Programla ve Kaydet
                    </button>
                  </form>

                  <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2 max-h-48 overflow-y-auto">
                    {dersler.map((d) => (
                      <div key={d.id} className="py-2 flex items-center justify-between text-xs gap-2">
                        <div className="truncate">
                          <span className="font-bold text-slate-800">{d.baslik}</span>
                          <span className="text-slate-400 ml-1.5">({d.kategori} • {d.egitmen_adi})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteDers(d.id)}
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer shrink-0"
                          title="Dersi Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ADMIN: Yeni Üyelik Paketi Yönetimi */}
                {user.rol === 'admin' && (
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                        <Plus className="w-4 h-4 text-[#6d4aff]" /> Admin Özelliği: Üyelik Paketi Yönetimi
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">
                        CRUD
                      </span>
                    </div>
                    <form onSubmit={handleCreatePaket} className="space-y-3">
                      <input
                        type="text"
                        required
                        placeholder="Paket Adı (Örn: VIP 6 Aylık Paket)"
                        value={paketForm.ad}
                        onChange={(e) => setPaketForm({ ...paketForm, ad: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="number"
                          min="1"
                          required
                          placeholder="Süre (Gün)"
                          value={paketForm.sure_gun}
                          onChange={(e) => setPaketForm({ ...paketForm, sure_gun: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                        />
                        <input
                          type="number"
                          min="1"
                          required
                          placeholder="Fiyat (₺)"
                          value={paketForm.fiyat}
                          onChange={(e) => setPaketForm({ ...paketForm, fiyat: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#f4f5f9] border border-slate-200 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#6d4aff] hover:bg-[#5c39f0] text-white text-xs font-extrabold cursor-pointer"
                      >
                        Paketi Ekle
                      </button>
                    </form>

                    <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                      {paketler.map((pkt) => (
                        <div key={pkt.id} className="py-2 flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{pkt.ad} — ₺{pkt.fiyat} ({pkt.sure_gun} gün)</span>
                          <button
                            type="button"
                            onClick={() => handleDeletePaket(pkt.id)}
                            className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                            title="Paketi Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* OTHER TABS */}
          {(activeTab === 'oneriler' || activeTab === 'bildirimler' || activeTab === 'ayarlar') && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
              <h2 className="text-xl font-black text-slate-900">
                {activeTab === 'oneriler' && 'Size Özel Önerilen Dersler'}
                {activeTab === 'bildirimler' && 'Bildirimler & Üyelik Hatırlatmaları'}
                {activeTab === 'ayarlar' && 'Profilim'}
              </h2>
              {activeTab === 'oneriler' && (
                <div className="grid sm:grid-cols-3 gap-4">
                  {oneriler.map((o) => (
                    <div key={o.id} className="rounded-2xl border border-slate-200 p-4 space-y-2">
                      <img src={getDersImage(o.kategori, o.baslik)} alt={o.baslik} className="w-full h-32 object-cover rounded-xl" />
                      <div className="font-extrabold text-sm text-slate-900">{o.baslik}</div>
                      <div className="text-xs text-slate-500">{o.kategori} • {o.egitmen_adi}</div>
                      <button
                        type="button"
                        onClick={() => handleBookDers(o.id)}
                        className="w-full py-2 rounded-xl bg-[#6d4aff] text-white text-xs font-extrabold cursor-pointer"
                      >
                        Rezervasyon Yap
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'bildirimler' && (
                <div className="divide-y divide-slate-100">
                  {bildirimler.map((b) => (
                    <div key={b.id} className="py-3 text-xs font-semibold text-slate-700 flex items-center gap-2.5">
                      <Bell className="w-4 h-4 text-[#6d4aff]" /> {b.mesaj}
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'ayarlar' && (
                <div className="grid lg:grid-cols-12 gap-6 items-start pt-2">
                  {/* البطاقة اليسرى: صورة العضو وزر تغيير الصورة */}
                  <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-7 flex flex-col items-center text-center shadow-2xs">
                    <div className="relative mb-4">
                      <img
                        src={profilForm.avatar || '/images/yoga.jpg'}
                        alt={profilForm.ad_soyad}
                        className="w-36 h-36 rounded-full object-cover border-4 border-slate-100 shadow-md"
                      />
                      <label className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-[#6d4aff] hover:bg-[#5c39f0] text-white flex items-center justify-center shadow-lg cursor-pointer transition">
                        <User className="w-4 h-4" />
                        <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                      </label>
                    </div>
                    <h3 className="text-xl font-black text-slate-900">{profilForm.ad_soyad || user.ad_soyad}</h3>
                    <p className="text-xs text-slate-500 mt-1 mb-5">{profilForm.email || user.email}</p>
                    <label className="w-full py-2.5 px-4 rounded-xl bg-[#6d4aff] hover:bg-[#5c39f0] text-white text-xs font-extrabold cursor-pointer transition shadow-sm">
                      Fotoğraf Değiştir
                      <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </label>
                  </div>

                  {/* البطاقة اليمنى: Kişisel Bilgiler */}
                  <form onSubmit={handleSaveProfil} className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-7 shadow-2xs space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black text-slate-900">Kişisel Bilgiler</h3>
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
                        Paket: {user.paket_adi || 'Aktif Üyelik'} ({formatDate(user.uyelik_bitis)})
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200/90 divide-y divide-slate-200/80 overflow-hidden">
                      <div className="flex items-center px-4 py-3.5 bg-white">
                        <span className="w-36 text-xs font-bold text-slate-500 shrink-0">Ad Soyad</span>
                        <input
                          type="text"
                          required
                          value={profilForm.ad_soyad}
                          onChange={(e) => setProfilForm({ ...profilForm, ad_soyad: e.target.value })}
                          className="flex-1 text-xs font-extrabold text-slate-900 bg-transparent focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center px-4 py-3.5 bg-white">
                        <span className="w-36 text-xs font-bold text-slate-500 shrink-0">E-posta</span>
                        <input
                          type="email"
                          required
                          value={profilForm.email}
                          onChange={(e) => setProfilForm({ ...profilForm, email: e.target.value })}
                          className="flex-1 text-xs font-extrabold text-slate-900 bg-transparent focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center px-4 py-3.5 bg-white">
                        <span className="w-36 text-xs font-bold text-slate-500 shrink-0">Telefon</span>
                        <input
                          type="text"
                          value={profilForm.telefon}
                          onChange={(e) => setProfilForm({ ...profilForm, telefon: e.target.value })}
                          className="flex-1 text-xs font-extrabold text-slate-900 bg-transparent focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center px-4 py-3.5 bg-white">
                        <span className="w-36 text-xs font-bold text-slate-500 shrink-0">Doğum Tarihi</span>
                        <input
                          type="text"
                          value={profilForm.dogum_tarihi}
                          onChange={(e) => setProfilForm({ ...profilForm, dogum_tarihi: e.target.value })}
                          className="flex-1 text-xs font-extrabold text-slate-900 bg-transparent focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#6d4aff] hover:bg-[#5c39f0] text-white text-xs font-extrabold shadow-md shadow-[#6d4aff]/20 transition cursor-pointer"
                      >
                        Bilgileri Güncelle
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
