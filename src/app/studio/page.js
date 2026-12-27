import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import StudioPortal from '../../components/StudioPortal';

export const metadata = { title: 'Staff Operations · Shopmate' };

async function ProtectedStudio() {
  if (!process.env.DATABASE_URL) {
    return <StudioPortal demoMode />;
  }
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/account');
  return <StudioPortal demoMode={false} />;
}

export default function StudioPage() {
  return (
    <Suspense fallback={<main className="portal-wrap"><p className="notice">Opening Staff Operations…</p></main>}>
      <ProtectedStudio />
    </Suspense>
  );
}
