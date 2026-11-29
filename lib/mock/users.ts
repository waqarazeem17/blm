export type UserRole = 'ADMIN' | 'MENTOR' | 'TRADER';
export type UserStatus = 'ACTIVE' | 'LOCKED' | 'PENDING';

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  trades: number;
  netPnl: number;
  joined: string;
  avatarInitials: string;
};

export const CURRENT_ADMIN_ID = 'u1';

// ── Deterministic generator helpers ─────────────────────────────────────────

function joinedDate(index: number): string {
  // Spread dates between 2024-01-01 and 2024-10-31 (304 days)
  const start = new Date('2024-01-01').getTime();
  const range = 304; // days
  const dayOffset = (index * 7) % range; // deterministic
  const d = new Date(start + dayOffset * 86400000);
  return d.toISOString().slice(0, 10);
}

function getInitials(name: string): string {
  const parts = name.split(' ');
  const first = parts[0]?.[0] ?? '';
  const last = parts[parts.length - 1]?.[0] ?? '';
  return (first + last).toUpperCase();
}

// Name pools
const traderNames = [
  'Ahmed Khan', 'Fatima Ali', 'Omar Sheikh', 'Sara Malik', 'Bilal Hassan',
  'Zainab Qureshi', 'Hassan Raza', 'Nadia Hussain', 'Tariq Mehmood', 'Ayesha Khan',
  'Imran Baig', 'Rabia Farooq', 'Kamran Ali', 'Sana Iqbal', 'Faisal Nawaz',
  'Hira Chaudhry', 'Muhamad Asif', 'Zara Ahmed', 'Arslan Shah', 'Bushra Naz',
  'Usman Ghani', 'Lubna Malik', 'Shoaib Akhtar', 'Mariam Javed', 'Danish Alvi',
  'Rida Tariq', 'Jawad Hussain', 'Amna Qureshi', 'Shahzad Raza', 'Farah Baig',
];
const mentorNames = [
  'Khalid Mehmood', 'Noor Fatima', 'Irfan Ali', 'Uzma Shahid', 'Sajid Hussain',
];
const adminNames = ['Tahir Masood', 'Rukhsana Baig'];

// Track name usage counts for unique email generation
const nameEmailCount: Record<string, number> = {};

function emailForName(name: string, role: UserRole): string {
  const domain =
    role === 'ADMIN' ? 'blm.admin' : role === 'MENTOR' ? 'blm.mentor' : 'blm.trader';
  const slug = name.toLowerCase().replace(/\s+/g, '.');
  nameEmailCount[slug] = (nameEmailCount[slug] ?? 0) + 1;
  const suffix = nameEmailCount[slug] > 1 ? `${nameEmailCount[slug]}` : '';
  return `${slug}${suffix}@${domain}`;
}

// ── Generated users u9–u53 ───────────────────────────────────────────────────

function generateUsers(): AdminUser[] {
  const generated: AdminUser[] = [];
  let traderIdx = 0;
  let mentorIdx = 0;
  let adminIdx = 0;

  for (let i = 9; i <= 53; i++) {
    const index = i; // 1-based index for modulo logic

    // Role
    let role: UserRole;
    if (index % 7 === 0) {
      role = 'ADMIN';
    } else if (index % 5 === 0) {
      role = 'MENTOR';
    } else {
      role = 'TRADER';
    }

    // Status
    const status: UserStatus = index === 11 ? 'ACTIVE' : index % 11 === 0 ? 'LOCKED' : 'ACTIVE';

    // Name
    let name: string;
    if (role === 'ADMIN') {
      name = adminNames[adminIdx % adminNames.length];
      adminIdx++;
    } else if (role === 'MENTOR') {
      name = mentorNames[mentorIdx % mentorNames.length];
      mentorIdx++;
    } else {
      name = traderNames[traderIdx % traderNames.length];
      traderIdx++;
    }

    // Trades & PnL
    const trades = (index * 3) % 25;
    const rawPnl = (index * 1247.33) % 85000;
    const netPnl = index % 7 === 3 ? -rawPnl : rawPnl;

    generated.push({
      id: `u${i}`,
      name,
      email: emailForName(name, role),
      role,
      status,
      trades,
      netPnl: Math.round(netPnl * 100) / 100,
      joined: joinedDate(index),
      avatarInitials: getInitials(name),
    });
  }

  return generated;
}

// Fixed first 8 users
const FIXED_USERS: AdminUser[] = [
  {
    id: 'u1',
    name: 'Muhammad Sami ullah',
    email: 'sami@blm.admin',
    role: 'ADMIN',
    status: 'ACTIVE',
    trades: 0,
    netPnl: 0,
    joined: '2024-01-15',
    avatarInitials: 'MS',
  },
  {
    id: 'u2',
    name: 'Muhammad Sami ullah',
    email: 'sami2@blm.admin',
    role: 'ADMIN',
    status: 'ACTIVE',
    trades: 0,
    netPnl: 0,
    joined: '2024-01-16',
    avatarInitials: 'MS',
  },
  {
    id: 'u3',
    name: 'Usama Tariq',
    email: 'usama@blm.mentor',
    role: 'MENTOR',
    status: 'ACTIVE',
    trades: 5,
    netPnl: 12500,
    joined: '2024-02-01',
    avatarInitials: 'UT',
  },
  {
    id: 'u4',
    name: 'Khalid Mehmood',
    email: 'khalid@blm.mentor',
    role: 'MENTOR',
    status: 'ACTIVE',
    trades: 3,
    netPnl: 8200,
    joined: '2024-02-15',
    avatarInitials: 'KM',
  },
  {
    id: 'u5',
    name: 'Malik Wassam Shabbir',
    email: 'malik.wassam.shabbir@blm.mentor',
    role: 'MENTOR',
    status: 'ACTIVE',
    trades: 8,
    netPnl: 22000,
    joined: '2024-02-20',
    avatarInitials: 'MW',
  },
  {
    id: 'u6',
    name: 'Malik Wassam',
    email: 'malik.wassam@blm.trader',
    role: 'TRADER',
    status: 'ACTIVE',
    trades: 12,
    netPnl: 34500,
    joined: '2024-03-01',
    avatarInitials: 'MW',
  },
  {
    id: 'u7',
    name: 'Demo Trader',
    email: 'demo.trader@blm.trader',
    role: 'TRADER',
    status: 'ACTIVE',
    trades: 81,
    netPnl: 2881655.43,
    joined: '2024-01-01',
    avatarInitials: 'DT',
  },
  {
    id: 'u8',
    name: 'Demo Trader',
    email: 'demo.trader2@blm.trader',
    role: 'TRADER',
    status: 'ACTIVE',
    trades: 0,
    netPnl: 0,
    joined: '2024-01-02',
    avatarInitials: 'DT',
  },
];

export const SEED_USERS: AdminUser[] = [...FIXED_USERS, ...generateUsers()];

export function getDuplicateGroups(users: AdminUser[]): AdminUser[][] {
  const groups = new Map<string, AdminUser[]>();
  for (const user of users) {
    const keys = [`name:${user.name.trim().toLowerCase()}`, `email:${user.email.trim().toLowerCase()}`];
    for (const key of keys) {
      const group = groups.get(key) ?? [];
      group.push(user);
      groups.set(key, group);
    }
  }
  const unique = new Map<string, AdminUser[]>();
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    unique.set(group.map((user) => user.id).sort().join(':'), group);
  }
  return [...unique.values()];
}

export function isPossibleDuplicate(userId: string, groups: AdminUser[][]): boolean {
  return groups.some((group) => group.some((user) => user.id === userId));
}
