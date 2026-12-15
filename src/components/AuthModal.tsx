import React, { useState } from 'react';
import { Loader2, Store, X } from 'lucide-react';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (params: {
    email: string;
    password: string;
    businessName: string;
    ownerName: string;
    category: string;
    city: string;
  }) => Promise<{ needsEmailConfirmation: boolean }>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  onClose,
  onLogin,
  onRegister,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [category, setCategory] = useState('Toko Komponen PC & Laptop');
  const [city, setCity] = useState('Surakarta');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin(email, password);
        onClose();
      } else {
        const res = await onRegister({
          email,
          password,
          businessName: businessName.trim() || 'Ronggo Tech Computer',
          ownerName: ownerName.trim() || 'Pemilik Toko',
          category,
          city,
        });
        if (res.needsEmailConfirmation) {
          setInfoMsg(
            'Pendaftaran berhasil! Silakan cek inbox email Anda untuk konfirmasi sebelum masuk ke dashboard.'
          );
        } else {
          onClose();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan autentikasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-xl border border-[#E6E0D4] bg-white p-6 text-[#1C1917] shadow-xl max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#EDE8DE]">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF5F0] text-[#1B4332]">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                {mode === 'login' ? 'Masuk ke Akun Toko' : 'Buat Akun Usaha Baru'}
              </h2>
              <p className="text-[11px] text-[#78716C]">
                Pembukuan terpisah aman di Supabase Cloud &amp; Telegram
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#78716C] hover:bg-[#F3EFE7] hover:text-[#1C1917]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="mt-4 grid grid-cols-2 rounded-lg bg-[#F3EFE7] p-1 border border-[#E6E0D4]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition ${
              mode === 'login' ? 'bg-white text-[#1C1917] shadow-2xs' : 'text-[#57534E]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition ${
              mode === 'register' ? 'bg-white text-[#1C1917] shadow-2xs' : 'text-[#57534E]'
            }`}
          >
            Buat Akun
          </button>
        </div>

        {mode === 'register' && (
          <div className="mt-3.5 rounded-lg border border-[#C5DDD0] bg-[#EDF5F0]/70 px-3 py-2 text-[11px] text-[#1B4332] leading-relaxed">
            Akun baru mulai dari <strong>dashboard kosong</strong> agar siap dipakai scan nota asli
            dan chat Telegram. Anda tetap bisa menekan tombol <em>&quot;Isi Contoh Data Toko PC&quot;</em> kapan saja.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#44403C] mb-1">
                  Nama Toko / Usaha
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Misal: Ronggo Tech Computer"
                  className="w-full rounded-lg border border-[#D6CFC2] bg-[#FAF8F4]/50 px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#44403C] mb-1">
                    Nama Pemilik
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Andi Pratama"
                    className="w-full rounded-lg border border-[#D6CFC2] bg-[#FAF8F4]/50 px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#44403C] mb-1">Kota</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Surakarta"
                    className="w-full rounded-lg border border-[#D6CFC2] bg-[#FAF8F4]/50 px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#44403C] mb-1">
                  Kategori Usaha
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#D6CFC2] bg-[#FAF8F4]/50 px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                >
                  <option>Toko Komponen PC &amp; Laptop</option>
                  <option>Jasa Rakit PC &amp; Service Komputer</option>
                  <option>Toko Aksesoris &amp; Gadget</option>
                  <option>Toko Ritel &amp; UMKM Lainnya</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#44403C] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@tokokomputer.id"
              className="w-full rounded-lg border border-[#D6CFC2] bg-[#FAF8F4]/50 px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#44403C] mb-1">
              Password (min. 6 karakter)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-[#D6CFC2] bg-[#FAF8F4]/50 px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-[#FDF4EE] border border-[#E7C6B3] px-3 py-2 text-xs text-[#9A3412]">
              {error}
            </div>
          )}

          {infoMsg && (
            <div className="rounded-lg bg-[#EDF5F0] border border-[#C5DDD0] px-3 py-2 text-xs text-[#1B4332]">
              {infoMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] disabled:opacity-60 transition"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'login' ? 'Masuk ke Dashboard' : 'Buat Akun & Buka Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};
