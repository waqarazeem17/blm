import { Suspense } from 'react';
import UserSessionRunner from '@/components/user-study/UserSessionRunner';

export const metadata = { title: 'User study session - BlackLine Matrix' };

export default function UserStudySessionPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-400">Loading session runner...</p>}>
      <UserSessionRunner />
    </Suspense>
  );
}
