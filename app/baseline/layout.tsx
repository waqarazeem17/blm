import BaselineShell from '@/components/baseline/BaselineShell';
import { AdminStoreProvider } from '@/lib/store/adminStore';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Legacy view · BlackLine Matrix' };

export default function BaselineLayout({ children }: { children: React.ReactNode }) {
  return <AdminStoreProvider><BaselineShell>{children}</BaselineShell></AdminStoreProvider>;
}
