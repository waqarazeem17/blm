'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { AdminUser } from '@/lib/mock/users';
import { SEED_USERS } from '@/lib/mock/users';
import type { SystemHealth } from '@/lib/mock/health';

export type { AdminUser };

export type AdminState = {
  users: AdminUser[];
  deletedUsers: AdminUser[]; // for undo, store full user object
  auditLog: UserAuditEntry[];
  healthOverride: Partial<SystemHealth> | null;
  studyMode: boolean;
  sidebarCollapsed: boolean;
};

export type UserAuditEntry = { id: string; userId: string; action: string; detail: string; at: number };

export type AdminAction =
  | { type: 'UPDATE_USER_ROLE'; userId: string; role: AdminUser['role']; at: number }
  | { type: 'UPDATE_USER_STATUS'; userId: string; status: AdminUser['status']; at: number }
  | { type: 'DELETE_USER'; userId: string; at: number }
  | { type: 'RESTORE_USER'; userId: string; at: number }
  | { type: 'RESET_TO_SEED' }
  | { type: 'SET_HEALTH_OVERRIDE'; override: Partial<SystemHealth> | null }
  | { type: 'SET_STUDY_MODE'; enabled: boolean }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'HYDRATE'; state: AdminState };

const initialState: AdminState = {
  users: SEED_USERS,
  deletedUsers: [],
  auditLog: [],
  healthOverride: null,
  studyMode: false,
  sidebarCollapsed: false,
};

function reducer(state: AdminState, action: AdminAction): AdminState {
  switch (action.type) {
    case 'HYDRATE':
      return action.state;
    case 'UPDATE_USER_ROLE':
      {
        const user = state.users.find((candidate) => candidate.id === action.userId);
        if (!user || user.role === action.role) return state;
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.userId ? { ...u, role: action.role } : u,
        ),
        auditLog: [...state.auditLog, { id: `audit-${action.at}`, userId: user.id, action: 'Role changed', detail: `${user.role} → ${action.role}`, at: action.at }],
      };
      }
    case 'UPDATE_USER_STATUS':
      {
        const user = state.users.find((candidate) => candidate.id === action.userId);
        if (!user || user.status === action.status) return state;
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.userId ? { ...u, status: action.status } : u,
        ),
        auditLog: [...state.auditLog, { id: `audit-${action.at}`, userId: user.id, action: action.status === 'LOCKED' ? 'Account locked' : 'Account unlocked', detail: user.email, at: action.at }],
      };
      }
    case 'DELETE_USER': {
      const deleted = state.users.find((u) => u.id === action.userId);
      if (!deleted) return state;
      return {
        ...state,
        users: state.users.filter((u) => u.id !== action.userId),
        deletedUsers: [...state.deletedUsers, deleted],
        auditLog: [...state.auditLog, { id: `audit-${action.at}`, userId: deleted.id, action: 'Account deleted', detail: deleted.email, at: action.at }],
      };
    }
    case 'RESTORE_USER': {
      const toRestore = state.deletedUsers.find((u) => u.id === action.userId);
      if (!toRestore) return state;
      return {
        ...state,
        users: [...state.users, toRestore],
        deletedUsers: state.deletedUsers.filter((u) => u.id !== action.userId),
        auditLog: [...state.auditLog, { id: `audit-${action.at}`, userId: toRestore.id, action: 'Account restored', detail: toRestore.email, at: action.at }],
      };
    }
    case 'RESET_TO_SEED':
      return initialState;
    case 'SET_HEALTH_OVERRIDE':
      return { ...state, healthOverride: action.override };
    case 'SET_STUDY_MODE':
      return { ...state, studyMode: action.enabled };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    default:
      return state;
  }
}

type AdminContextValue = {
  state: AdminState;
  dispatch: React.Dispatch<AdminAction>;
  // Convenience helpers
  updateUserRole: (userId: string, role: AdminUser['role']) => void;
  updateUserStatus: (userId: string, status: AdminUser['status']) => void;
  deleteUser: (userId: string) => void;
  restoreUser: (userId: string) => void;
  resetToSeed: () => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [hydrated, setHydrated] = React.useState(false);
  const [loadError, setLoadError] = React.useState('');
  const saveQueue = React.useRef<Promise<void>>(Promise.resolve());

  // Both legacy and proposed interfaces load the same server-side SQLite snapshot.
  useEffect(() => {
    let active = true;
    void fetch('/api/admin/state', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error(`State load failed (${response.status})`);
        return await response.json() as { state: AdminState };
      })
      .then(({ state: saved }) => {
        if (active) { dispatch({ type: 'HYDRATE', state: { ...initialState, ...saved, auditLog: saved.auditLog ?? [] } }); setLoadError(''); }
      })
      .catch((error: unknown) => { console.error('Could not load SQLite prototype data', error); if (active) setLoadError('Shared demo data could not load. Run `npm run db:seed` and restart the app.'); })
      .finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);

  // Persist every shared-state change through the API into data/blm.db.
  useEffect(() => {
    if (!hydrated || loadError) return;
    saveQueue.current = saveQueue.current.then(async () => {
      const response = await fetch('/api/admin/state', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(state) });
      if (!response.ok) throw new Error(`State save failed (${response.status})`);
    }).catch((error: unknown) => console.error('Could not save SQLite prototype data', error));
  }, [state, hydrated, loadError]);

  const updateUserRole = useCallback(
    (userId: string, role: AdminUser['role']) =>
      dispatch({ type: 'UPDATE_USER_ROLE', userId, role, at: Date.now() }),
    [],
  );
  const updateUserStatus = useCallback(
    (userId: string, status: AdminUser['status']) =>
      dispatch({ type: 'UPDATE_USER_STATUS', userId, status, at: Date.now() }),
    [],
  );
  const deleteUser = useCallback(
    (userId: string) => dispatch({ type: 'DELETE_USER', userId, at: Date.now() }),
    [],
  );
  const restoreUser = useCallback(
    (userId: string) => dispatch({ type: 'RESTORE_USER', userId, at: Date.now() }),
    [],
  );
  const resetToSeed = useCallback(() => dispatch({ type: 'RESET_TO_SEED' }), []);

  return (
    loadError ? <div role="alert" className="min-h-screen bg-[#0B0D17] p-8 text-[#E6E8F5]">{loadError}</div> : !hydrated ? <div role="status" className="min-h-screen bg-[#0B0D17] p-8 text-[#A3A8C7]">Loading shared demo data…</div> : <AdminContext.Provider
      value={{ state, dispatch, updateUserRole, updateUserStatus, deleteUser, restoreUser, resetToSeed }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminStore() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdminStore must be used inside AdminStoreProvider');
  return ctx;
}
