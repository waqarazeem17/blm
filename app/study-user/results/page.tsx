import { Suspense } from 'react';
import UserStudyResults from '@/components/user-study/UserStudyResults';

export const metadata = { title: 'Regular-user study results - BlackLine Matrix' };

export default function UserStudyResultsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-400">Loading results...</p>}>
      <UserStudyResults />
    </Suspense>
  );
}
