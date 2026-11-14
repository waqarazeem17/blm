import type { Metadata } from 'next';
import ConsoleShell from '@/components/console/ConsoleShell';
import { AdminStoreProvider } from '@/lib/store/adminStore';

export const metadata: Metadata = { title: 'Admin Console · BlackLine Matrix' };

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return <AdminStoreProvider><ConsoleShell>{children}</ConsoleShell></AdminStoreProvider>;
}
