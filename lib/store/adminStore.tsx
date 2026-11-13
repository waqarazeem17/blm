'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { AdminUser } from '@/lib/mock/users';
import { SEED_USERS } from '@/lib/mock/users';
import type { SystemHealth } from '@/lib/mock/health';

export type { AdminUser };

export type AdminState = {
  users: AdminUser[];
  deletedUsers: AdminUser[]; // for undo, store full user object
  healthOverride: Partial<SystemHealth> | null;
  studyMode: boolean;
  sidebarCollapsed: boolean;
};

export type AdminAction =
  | { type: 'UPDATE_USER_ROLE'; userId: string; role: AdminUser['role'] }
  | { type: 'UPDATE_USER_STATUS'; userId: string; status: AdminUser['status'] }
  | { type: 'DELETE_USER'; userId: string }
  | { type: 'RESTORE_USER'; userId: string }
  | { type: 'RESET_TO_SEED' }
  | { type: 'SET_HEALTH_OVERRIDE'; override: Partial<SystemHealth> | null }
  | { type: 'SET_STUDY_MODE'; enabled: boolean }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'HYDRATE'; state: AdminState };

const STORAGE_KEY = 'blm_admin_store';

const initialState: AdminState = {
  users: SEED_USERS,
  deletedUsers: [],
  healthOverride: null,
  studyMode: false,
  sidebarCollapsed: false,
};

function reducer(state: AdminState, action: AdminAction): AdminState {
  switch (action.type) {
    case 'HYDRATE':
      return action.state;
    case 'UPDATE_USER_ROLE':
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.userId ? { ...u, role: action.role } : u,
        ),
      };
    case 'UPDATE_USER_STATUS':
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.userId ? { ...u, status: action.status } : u,
        ),
      };
    case 'DELETE_USER': {
      const deleted = state.users.find((u) => u.id === action.userId);
      if (!deleted) return state;
      return {
        ...state,
        users: state.users.filter((u) => u.id !== action.userId),
        deletedUsers: [...state.deletedUsers, deleted],
      };
    }
    case 'RESTORE_USER': {
      const toRestore = state.deletedUsers.find((u) => u.id === action.userId);
      if (!toRestore) return state;
      return {
        ...state,
        users: [...state.users, toRestore],
        deletedUsers: state.deletedUsers.filter((u) => u.id !== action.userId),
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

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AdminState;
        dispatch({ type: 'HYDRATE', state: parsed });
      }
    } catch {
      /* ignore parse errors, use default */
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage on every state change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
  }, [state, hydrated]);

  const updateUserRole = useCallback(
    (userId: string, role: AdminUser['role']) =>
      dispatch({ type: 'UPDATE_USER_ROLE', userId, role }),
    [],
  );
  const updateUserStatus = useCallback(
    (userId: string, status: AdminUser['status']) =>
      dispatch({ type: 'UPDATE_USER_STATUS', userId, status }),
    [],
  );
  const deleteUser = useCallback(
    (userId: string) => dispatch({ type: 'DELETE_USER', userId }),
    [],
  );
  const restoreUser = useCallback(
    (userId: string) => dispatch({ type: 'RESTORE_USER', userId }),
    [],
  );
  const resetToSeed = useCallback(() => dispatch({ type: 'RESET_TO_SEED' }), []);

  return (
    <AdminContext.Provider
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
