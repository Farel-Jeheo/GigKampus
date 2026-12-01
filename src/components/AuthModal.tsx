import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  Smartphone,
  LogOut,
  UserPlus,
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
} from 'lucide-react';
import { useGigKampus } from '../context/GigKampusContext';
import { UserRole } from '../types/gigkampus';
import {
  staticDirectGoogleLogin,
  staticLoginGooglePassword,
  staticRegisterGoogle,
  staticRequestOtp,
  staticVerifyOtp,
} from '../utils/localAuthFallback';
import { ActiveRoute } from './Navbar';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: ActiveRoute) => void;
  activeRoute?: ActiveRoute;
}

const GOOGLE_PRESET_ACCOUNTS: {
  email: string;
  name: string;
  subtitle: string;
  role: UserRole;
  userId: string;
}[] = [
  {
    email: 'admin.farel.24083000103@gmail.com',
    name: 'Farel',
    subtitle: 'Admin · NIM 24083000103 · Sistem Informasi',
    role: 'admin',
    userId: 'admin-farel',
  },
  {
    email: 'admin.tino.24083000106@gmail.com',
    name: 'Tino',
    subtitle: 'Admin · NIM 24083000106 · Sistem Informasi',
    role: 'admin',
    userId: 'admin-tino',
  },
  {
    email: 'farel.24083000103@gmail.com',
    name: 'Farel',
    subtitle: 'Freelancer · NIM 24083000103 · Sistem Informasi',
    role: 'freelancer',
    userId: 'free-farel',
  },
  {
    email: 'tino.24083000106@gmail.com',
    name: 'Tino',
    subtitle: 'Freelancer · NIM 24083000106 · Sistem Informasi',
    role: 'freelancer',
    userId: 'free-tino',
  },
  {
    email: 'ratna.kopipagi@gmail.com',
    name: 'Bu Ratna',
    subtitle: 'Klien UMKM · Kedai Kopi Pagi Malang',
    role: 'klien',
    userId: 'client-ratna',
  },
];

const GoogleBadgeIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.5 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
    />
  </svg>
);

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onNavigate, activeRoute }) => {
  const {
    session,
    clients,
    freelancers,
    loginWithPhoneOtp,
    loginWithGoogleAccount,
    logout,
  } = useGigKampus();

  const [authTab, setAuthTab] = useState<'masuk' | 'daftar'>('masuk');
  const [loginMethod, setLoginMethod] = useState<'google' | 'otp'>('google');
  const [showGooglePicker, setShowGooglePicker] = useState(false);

  // Google Email + Password states
  const [googleEmail, setGoogleEmail] = useState('');
  const [googlePassword, setGooglePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');

  // OTP states (for Masuk via Nomor HP)
  const [otpStep, setOtpStep] = useState<'phone' | 'otp' | 'profile'>('phone');
  const [phone, setPhone] = useState('081234567890');
  const [otpInput, setOtpInput] = useState('');
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [verifiedToken, setVerifiedToken] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'klien' | 'freelancer'>('klien');
  const [newBusiness, setNewBusiness] = useState('');
  const [newLocation, setNewLocation] = useState('Malang - Klojen');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
  }, [open]);

  useEffect(() => {
    if (countdown <= 0 && resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((c) => Math.max(0, c - 1));
      setResendCooldown((r) => Math.max(0, r - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown, resendCooldown]);

  if (!open) return null;

  const resetAndClose = () => {
    setOtpStep('phone');
    setOtpInput('');
    setPreviewOtp(null);
    setShowGooglePicker(false);
    setErrorMsg(null);
    onClose();
  };

  const switchTab = (next: 'masuk' | 'daftar') => {
    setAuthTab(next);
    setShowGooglePicker(false);
    setOtpStep('phone');
    setErrorMsg(null);
  };

  const tryServerJson = async (url: string, body: unknown) => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
        return null;
      }
      const data = await res.json();
      return { ok: res.ok, data };
    } catch {
      return null;
    }
  };

  // Register using Google Email + Password ONLY
  const handleGoogleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const serverRes = await tryServerJson('/api/auth/register-google', {
        email: googleEmail,
        password: googlePassword,
      });
      const data = serverRes
        ? serverRes.ok
          ? { ok: true as const, ...serverRes.data }
          : { ok: false as const, error: serverRes.data?.error || 'Gagal mendaftar.' }
        : await staticRegisterGoogle(googleEmail, googlePassword);

      if (!data.ok) {
        setErrorMsg(data.error || 'Gagal mendaftar.');
        return;
      }
      const logged = loginWithGoogleAccount({
        email: data.email,
        displayName: data.displayName,
        token: data.token,
        role: 'klien',
      });
      setGooglePassword('');
      onNavigate(logged.role === 'freelancer' ? 'freelancer' : 'klien');
      resetAndClose();
    } catch {
      setErrorMsg('Gagal memproses pendaftaran akun.');
    } finally {
      setLoading(false);
    }
  };

  // Login using Google Email + Password
  const handleGooglePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const preferRole = activeRoute === 'admin' ? 'admin' : undefined;
      const serverRes = await tryServerJson('/api/auth/login-google-password', {
        email: googleEmail,
        password: googlePassword,
        preferRole,
      });
      const data = serverRes
        ? serverRes.ok
          ? { ok: true as const, ...serverRes.data }
          : { ok: false as const, error: serverRes.data?.error || 'Akun Google atau sandi salah.' }
        : await staticLoginGooglePassword(googleEmail, googlePassword, preferRole);

      if (!data.ok) {
        setErrorMsg(data.error || 'Akun Google atau sandi salah.');
        return;
      }
      const logged = loginWithGoogleAccount({
        email: data.email,
        displayName: data.displayName,
        token: data.token,
        role: data.role,
        userId: data.userId,
      });
      setGooglePassword('');
      onNavigate(logged.role === 'admin' ? 'admin' : logged.role === 'freelancer' ? 'freelancer' : 'klien');
      resetAndClose();
    } catch {
      setErrorMsg('Gagal memproses masuk akun.');
    } finally {
      setLoading(false);
    }
  };

  // Direct Login with Google Account
  const handleDirectGoogleLogin = async (
    targetEmail: string,
    preset?: { name: string; role: UserRole; userId: string }
  ) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const preferRole = !preset && activeRoute === 'admin' ? 'admin' : undefined;
      const serverRes = await tryServerJson('/api/auth/google-direct', {
        email: targetEmail,
        name: preset?.name,
        preferRole,
      });
      const data = serverRes
        ? serverRes.ok
          ? { ok: true as const, ...serverRes.data }
          : { ok: false as const, error: serverRes.data?.error || 'Gagal masuk dengan Akun Google.' }
        : staticDirectGoogleLogin(targetEmail, preset?.name, preferRole);

      if (!data.ok) {
        setErrorMsg(data.error || 'Gagal masuk dengan Akun Google.');
        return;
      }
      const logged = loginWithGoogleAccount({
        email: data.email,
        displayName: data.displayName,
        token: data.token,
        role: preset?.role || data.role,
        userId: preset?.userId || data.userId,
      });
      onNavigate(logged.role === 'admin' ? 'admin' : logged.role === 'freelancer' ? 'freelancer' : 'klien');
      resetAndClose();
    } catch {
      setErrorMsg('Gagal masuk dengan Akun Google.');
    } finally {
      setLoading(false);
    }
  };

  // Phone OTP handlers
  const requestOtp = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const serverRes = await tryServerJson('/api/auth/request-otp', { phone });
      const data = serverRes
        ? serverRes.ok
          ? { ok: true as const, ...serverRes.data }
          : { ok: false as const, error: serverRes.data?.error || 'Gagal mengirim OTP.' }
        : staticRequestOtp(phone);

      if (!data.ok) {
        setErrorMsg(data.error || 'Gagal mengirim OTP.');
        return;
      }
      setPreviewOtp(data.previewOtp);
      setCountdown(data.expiresInSeconds || 120);
      setResendCooldown(15);
      setOtpInput('');
      setOtpStep('otp');
    } catch {
      setErrorMsg('Gagal mengirim kode OTP.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const serverRes = await tryServerJson('/api/auth/verify-otp', { phone, code: otpInput });
      const data = serverRes
        ? serverRes.ok
          ? { ok: true as const, ...serverRes.data }
          : { ok: false as const, error: serverRes.data?.error || 'Kode OTP tidak valid.' }
        : staticVerifyOtp(phone, otpInput);

      if (!data.ok) {
        setErrorMsg(data.error || 'Kode OTP tidak valid.');
        return;
      }
      const normalized = data.phone;
      const existingClient = clients.find((c) => c.hp === normalized);
      const existingFree = freelancers.find((f) => f.hp === normalized);
      if (existingClient || existingFree) {
        const logged = loginWithPhoneOtp({ phone: normalized, token: data.token });
        onNavigate(logged.role === 'freelancer' ? 'freelancer' : 'klien');
        resetAndClose();
      } else {
        setVerifiedToken(data.token);
        setOtpStep('profile');
      }
    } catch {
      setErrorMsg('Gagal memverifikasi kode OTP.');
    } finally {
      setLoading(false);
    }
  };

  const completeOtpProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    const logged = loginWithPhoneOtp({
      phone,
      token: verifiedToken,
      nama: newName,
      role: newRole,
      namaUsaha: newBusiness,
      lokasi: newLocation,
    });
    onNavigate(logged.role === 'freelancer' ? 'freelancer' : 'klien');
    resetAndClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#111827] border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Masuk & Daftar Akun</h2>
            <p className="text-xs text-slate-400">Gunakan Akun Google, Sandi, atau Login Google Langsung</p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[85vh] overflow-y-auto">
          {session && (
            <div className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">Sesi Aktif Saat Ini</p>
                <p className="text-sm font-semibold text-white">
                  {session.nama} ·{' '}
                  <span className="text-blue-400">
                    {session.role === 'klien' ? 'Klien UMKM' : session.role === 'freelancer' ? 'Mahasiswa' : 'Admin'}
                  </span>
                </p>
                <p className="text-xs font-mono text-slate-400 tabular-nums">{session.email || session.hp}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setShowGooglePicker(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar Sesi
              </button>
            </div>
          )}

          {/* Segmented Mode Tabs: Masuk vs Daftar Akun */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B1120] border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => switchTab('masuk')}
              className={`inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                authTab === 'masuk' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => switchTab('daftar')}
              className={`inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                authTab === 'daftar' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Daftar Akun
            </button>
          </div>

          {/* Direct Google Account Picker View */}
          {showGooglePicker ? (
            <div className="space-y-4 p-4 bg-[#0B1120] border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GoogleBadgeIcon />
                  <h3 className="text-sm font-bold text-white">Pilih Akun Google</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowGooglePicker(false);
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali
                </button>
              </div>

              <div className="space-y-2">
                {GOOGLE_PRESET_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      handleDirectGoogleLogin(acc.email, {
                        name: acc.name,
                        role: acc.role,
                        userId: acc.userId,
                      })
                    }
                    className="w-full p-3 text-left bg-[#111827] border border-slate-800 rounded-xl hover:border-blue-500/60 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{acc.name}</p>
                      <p className="text-xs font-mono text-blue-400 truncate">{acc.email}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{acc.subtitle}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-300 shrink-0">Masuk</span>
                  </button>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Atau masukkan nama / akun Google lain
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customGoogleEmail}
                    onChange={(e) => setCustomGoogleEmail(e.target.value)}
                    placeholder="Contoh: farel atau nama@gmail.com"
                    className="flex-1 px-3 py-2 text-sm bg-[#111827] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    disabled={loading || !customGoogleEmail.trim()}
                    onClick={() => handleDirectGoogleLogin(customGoogleEmail)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
                  >
                    Lanjutkan
                  </button>
                </div>
              </div>
            </div>
          ) : authTab === 'daftar' ? (
            /* TAB DAFTAR AKUN: Hanya Akun Google + Sandi, atau Langsung Login Akun Google */
            <div className="space-y-4">
              <form onSubmit={handleGoogleRegister} className="space-y-3.5">
                <div>
                  <label htmlFor="reg-google-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Akun Google
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-google-email"
                      type="text"
                      required
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      placeholder="Tuliskan nama atau akun Google"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-google-password" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-google-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={googlePassword}
                      onChange={(e) => setGooglePassword(e.target.value)}
                      placeholder="Tuliskan sandi atau nama"
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 disabled:opacity-50"
                >
                  {loading ? 'Memproses...' : 'Daftar Akun'}
                </button>
              </form>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="h-px flex-1 bg-slate-800" />
                <span>atau</span>
                <span className="h-px flex-1 bg-slate-800" />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => setShowGooglePicker(true)}
                className="w-full py-2.5 px-4 text-sm font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-2.5"
              >
                <GoogleBadgeIcon />
                Langsung Login Akun Google
              </button>
            </div>
          ) : (
            /* TAB MASUK AKUN */
            <div className="space-y-4">
              {loginMethod === 'google' ? (
                <div className="space-y-4">
                  <form onSubmit={handleGooglePasswordLogin} className="space-y-3.5">
                    <div>
                      <label htmlFor="login-google-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Akun Google
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-google-email"
                          type="text"
                          required
                          value={googleEmail}
                          onChange={(e) => setGoogleEmail(e.target.value)}
                          placeholder="Tuliskan nama atau akun Google (mis. farel)"
                          className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="login-google-password" className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Sandi
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-google-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={googlePassword}
                          onChange={(e) => setGooglePassword(e.target.value)}
                          placeholder="Tuliskan sandi atau nama (mis. farel)"
                          className="w-full pl-9 pr-10 py-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
                    >
                      {loading ? 'Memeriksa...' : 'Masuk'}
                    </button>
                  </form>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="h-px flex-1 bg-slate-800" />
                    <span>atau</span>
                    <span className="h-px flex-1 bg-slate-800" />
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setShowGooglePicker(true)}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-2.5"
                  >
                    <GoogleBadgeIcon />
                    Langsung Login Akun Google
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('otp');
                        setErrorMsg(null);
                      }}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      Atau masuk dengan Nomor HP (OTP)
                    </button>
                  </div>
                </div>
              ) : (
                /* Masuk via OTP Nomor HP */
                <div className="space-y-4">
                  {otpStep === 'phone' && (
                    <div className="space-y-3">
                      <label htmlFor="otp-phone" className="block text-xs font-semibold text-slate-300">
                        Nomor HP (WhatsApp / Aktif)
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            id="otp-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="081234567890"
                            className="w-full pl-9 pr-3 py-2.5 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={requestOtp}
                          className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
                        >
                          {loading ? 'Mengirim...' : 'Kirim OTP'}
                        </button>
                      </div>
                    </div>
                  )}

                  {otpStep === 'otp' && (
                    <div className="space-y-4">
                      <div className="p-3.5 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-start justify-between gap-3">
                        <div className="text-xs text-blue-200 space-y-1">
                          <p className="font-semibold">Simulasi SMS OTP Terkirim ke {phone}</p>
                          <p>
                            Kode 6 digit:{' '}
                            <span className="font-mono font-bold text-sm tracking-wider bg-[#0B1120] text-white px-2 py-0.5 rounded border border-blue-500/40 tabular-nums">
                              {previewOtp}
                            </span>
                          </p>
                        </div>
                        <span className="text-xs font-mono font-semibold text-blue-300 tabular-nums shrink-0">
                          {countdown}d
                        </span>
                      </div>

                      <input
                        type="text"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="6 digit angka"
                        className="w-full px-4 py-2.5 text-center text-lg font-mono tracking-[0.4em] tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                      />

                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          disabled={resendCooldown > 0 || loading}
                          onClick={requestOtp}
                          className="text-xs font-medium text-blue-400 hover:underline disabled:text-slate-500"
                        >
                          {resendCooldown > 0 ? `Kirim ulang dalam ${resendCooldown}d` : 'Minta OTP Baru'}
                        </button>
                        <button
                          type="button"
                          disabled={otpInput.length !== 6 || loading}
                          onClick={verifyOtp}
                          className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
                        >
                          {loading ? 'Memeriksa...' : 'Verifikasi OTP'}
                        </button>
                      </div>
                    </div>
                  )}

                  {otpStep === 'profile' && (
                    <form onSubmit={completeOtpProfile} className="space-y-3">
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>Nomor {phone} terverifikasi. Lengkapi nama awal Anda.</span>
                      </div>
                      <input
                        type="text"
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Nama Lengkap"
                        className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setNewRole('klien')}
                          className={`p-2.5 rounded-lg border text-xs ${
                            newRole === 'klien' ? 'border-blue-500 bg-blue-500/15 text-white' : 'border-slate-700 text-slate-300'
                          }`}
                        >
                          Klien UMKM
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewRole('freelancer')}
                          className={`p-2.5 rounded-lg border text-xs ${
                            newRole === 'freelancer' ? 'border-emerald-500 bg-emerald-500/15 text-white' : 'border-slate-700 text-slate-300'
                          }`}
                        >
                          Mahasiswa
                        </button>
                      </div>
                      {newRole === 'klien' && (
                        <input
                          type="text"
                          value={newBusiness}
                          onChange={(e) => setNewBusiness(e.target.value)}
                          placeholder="Nama Usaha UMKM"
                          className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                        />
                      )}
                      <input
                        type="text"
                        value={newLocation}
                        onChange={(e) => setNewLocation(e.target.value)}
                        placeholder="Area Lokasi"
                        className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                      />
                      <button
                        type="submit"
                        className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg"
                      >
                        Simpan & Masuk Aplikasi
                      </button>
                    </form>
                  )}

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('google');
                        setOtpStep('phone');
                        setErrorMsg(null);
                      }}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      Kembali ke masuk Akun Google & Sandi
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300 font-medium">
              {errorMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
