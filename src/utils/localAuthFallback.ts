import { UserRole } from '../types/gigkampus';

interface StoredStaticAccount {
  identifier: string;
  displayName: string;
  salt: string;
  passwordHash: string;
}

const STATIC_ACCOUNTS_KEY = 'gigkampus_static_auth_accounts';

const KNOWN_PERSONAS: Record<
  string,
  { userId: string; role: UserRole; displayName: string; email: string }
> = {
  farel: {
    userId: 'free-farel',
    role: 'freelancer',
    displayName: 'Farel',
    email: 'farel.24083000103@gmail.com',
  },
  tino: {
    userId: 'free-tino',
    role: 'freelancer',
    displayName: 'Tino',
    email: 'tino.24083000106@gmail.com',
  },
  'admin farel': {
    userId: 'admin-farel',
    role: 'admin',
    displayName: 'Farel',
    email: 'admin.farel.24083000103@gmail.com',
  },
  'farel admin': {
    userId: 'admin-farel',
    role: 'admin',
    displayName: 'Farel',
    email: 'admin.farel.24083000103@gmail.com',
  },
  'admin tino': {
    userId: 'admin-tino',
    role: 'admin',
    displayName: 'Tino',
    email: 'admin.tino.24083000106@gmail.com',
  },
  'tino admin': {
    userId: 'admin-tino',
    role: 'admin',
    displayName: 'Tino',
    email: 'admin.tino.24083000106@gmail.com',
  },
  ratna: {
    userId: 'client-ratna',
    role: 'klien',
    displayName: 'Bu Ratna',
    email: 'ratna.kopipagi@gmail.com',
  },
  'bu ratna': {
    userId: 'client-ratna',
    role: 'klien',
    displayName: 'Bu Ratna',
    email: 'ratna.kopipagi@gmail.com',
  },
};

const randomHex = (byteLength = 16): string => {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
};

const hashPassword = async (password: string, salt: string): Promise<string> => {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`${salt}:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${salt}:${btoa(unescape(encodeURIComponent(password)))}`;
};

const readStoredAccounts = (): Record<string, StoredStaticAccount> => {
  try {
    const raw = localStorage.getItem(STATIC_ACCOUNTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, StoredStaticAccount>;
  } catch {
    return {};
  }
};

const writeStoredAccounts = (accounts: Record<string, StoredStaticAccount>) => {
  try {
    localStorage.setItem(STATIC_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
};

const isValidIdentifier = (val: string): boolean => {
  return val.length >= 2 && val.length <= 120 && !/\s{2,}/.test(val);
};

const formatDisplayNameFromIdentifier = (val: string): string => {
  const prefix = val.includes('@') ? val.split('@')[0] : val;
  const cleaned = prefix.replace(/[._-]+/g, ' ').trim();
  if (!cleaned) return 'Pengguna';
  return cleaned
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

const resolveKnownPersona = (identifier: string, preferRole?: string) => {
  const base = identifier.includes('@') ? identifier.split('@')[0].split('.')[0] : identifier;
  if (preferRole === 'admin' && (base === 'farel' || base === 'tino')) {
    return KNOWN_PERSONAS[`admin ${base}`];
  }
  return KNOWN_PERSONAS[identifier] || KNOWN_PERSONAS[base] || null;
};

export const staticRegisterGoogle = async (rawEmail: string, password: string) => {
  const rawIdentifier = rawEmail.trim().toLowerCase();
  if (!isValidIdentifier(rawIdentifier)) {
    return { ok: false as const, error: 'Masukkan nama atau Akun Google minimal 2 karakter.' };
  }
  if (password.length < 1 || password.length > 128) {
    return { ok: false as const, error: 'Sandi wajib diisi.' };
  }

  const accounts = readStoredAccounts();
  if (accounts[rawIdentifier]) {
    return {
      ok: false as const,
      error: 'Akun ini sudah terdaftar. Silakan masuk melalui tab Masuk Akun.',
    };
  }

  const salt = randomHex(16);
  const passwordHash = await hashPassword(password, salt);
  const displayName = formatDisplayNameFromIdentifier(rawIdentifier);
  const emailOut = rawIdentifier.includes('@')
    ? rawIdentifier
    : `${rawIdentifier.replace(/\s+/g, '.')}@gmail.com`;

  accounts[rawIdentifier] = {
    identifier: rawIdentifier,
    displayName,
    salt,
    passwordHash,
  };
  writeStoredAccounts(accounts);

  return {
    ok: true as const,
    email: emailOut,
    displayName,
    token: randomHex(24),
  };
};

export const staticLoginGooglePassword = async (
  rawEmail: string,
  password: string,
  preferRole?: string
) => {
  const rawIdentifier = rawEmail.trim().toLowerCase();
  if (!isValidIdentifier(rawIdentifier) || !password) {
    return { ok: false as const, error: 'Masukkan Akun Google (atau nama) dan sandi.' };
  }

  const accounts = readStoredAccounts();
  const record = accounts[rawIdentifier];
  if (record) {
    const candidateHash = await hashPassword(password, record.salt);
    if (candidateHash !== record.passwordHash) {
      return { ok: false as const, error: 'Sandi tidak sesuai.' };
    }
    return {
      ok: true as const,
      email: record.identifier.includes('@')
        ? record.identifier
        : `${record.identifier.replace(/\s+/g, '.')}@gmail.com`,
      displayName: record.displayName,
      token: randomHex(24),
      role: undefined as UserRole | undefined,
      userId: undefined as string | undefined,
    };
  }

  const persona = resolveKnownPersona(rawIdentifier, preferRole);
  const cleanPass = password.trim().toLowerCase();
  const baseId = rawIdentifier.includes('@')
    ? rawIdentifier.split('@')[0].split('.')[0]
    : rawIdentifier;

  if (
    persona &&
    (cleanPass === baseId ||
      cleanPass === persona.displayName.toLowerCase() ||
      cleanPass === rawIdentifier)
  ) {
    return {
      ok: true as const,
      email: persona.email,
      displayName: persona.displayName,
      role: persona.role,
      userId: persona.userId,
      token: randomHex(24),
    };
  }

  return {
    ok: false as const,
    error:
      'Akun belum terdaftar atau sandi tidak sesuai. Silakan daftar atau gunakan nama akun (mis. farel / tino).',
  };
};

export const staticDirectGoogleLogin = (
  rawEmail: string,
  requestedName?: string,
  preferRole?: string
) => {
  const rawIdentifier = rawEmail.trim().toLowerCase();
  if (!isValidIdentifier(rawIdentifier)) {
    return { ok: false as const, error: 'Pilih atau masukkan nama / Akun Google minimal 2 karakter.' };
  }

  const accounts = readStoredAccounts();
  const existing = accounts[rawIdentifier];
  const persona = resolveKnownPersona(rawIdentifier, preferRole);
  const displayName =
    existing?.displayName ||
    persona?.displayName ||
    requestedName?.trim().slice(0, 60) ||
    formatDisplayNameFromIdentifier(rawIdentifier);
  const emailOut =
    persona?.email ||
    (rawIdentifier.includes('@') ? rawIdentifier : `${rawIdentifier.replace(/\s+/g, '.')}@gmail.com`);

  return {
    ok: true as const,
    email: emailOut,
    displayName,
    role: persona?.role,
    userId: persona?.userId,
    token: randomHex(24),
  };
};

const staticOtpStore = new Map<string, { code: string; expiresAt: number }>();

const normalizePhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('62')) return '0' + digits.slice(2);
  return digits;
};

export const staticRequestOtp = (rawPhone: string) => {
  const phone = normalizePhone(rawPhone);
  if (phone.length < 10 || phone.length > 14 || !phone.startsWith('08')) {
    return {
      ok: false as const,
      error: 'Nomor HP tidak valid. Gunakan format Indonesia yang dimulai dengan 08 (10-14 digit).',
    };
  }
  const num = new Uint32Array(1);
  crypto.getRandomValues(num);
  const code = String(100000 + (num[0] % 900000));
  staticOtpStore.set(phone, { code, expiresAt: Date.now() + 120_000 });
  return {
    ok: true as const,
    phone,
    expiresInSeconds: 120,
    previewOtp: code,
  };
};

export const staticVerifyOtp = (rawPhone: string, code: string) => {
  const phone = normalizePhone(rawPhone);
  const record = staticOtpStore.get(phone);
  if (!record) {
    return {
      ok: false as const,
      error: 'Belum ada permintaan OTP untuk nomor ini. Silakan minta kode baru.',
    };
  }
  if (Date.now() > record.expiresAt) {
    staticOtpStore.delete(phone);
    return {
      ok: false as const,
      error: 'Kode OTP telah kedaluwarsa. Silakan minta kode OTP baru.',
    };
  }
  if (record.code !== code.trim()) {
    return {
      ok: false as const,
      error: 'Kode OTP salah. Periksa kembali 6 digit kode Anda.',
    };
  }
  staticOtpStore.delete(phone);
  return {
    ok: true as const,
    phone,
    token: randomHex(24),
  };
};
