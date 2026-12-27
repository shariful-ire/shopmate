import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import AccountPortal from '../../components/AccountPortal';

export const metadata = { title: 'Your account · Shopmate' };

async function ProtectedAccount() {
  if (!process.env.DATABASE_URL) {
    return <AccountPortal demoMode />;
  }
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return <AccountPortal demoMode={false} />;
}

export default function AccountPage() {
  return (
    <Suspense fallback={<main className="portal-wrap"><p className="notice">Loading your account…</p></main>}>
      <ProtectedAccount />
    </Suspense>
  );
}
