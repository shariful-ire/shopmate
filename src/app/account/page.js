import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import AccountPortal from '../../components/AccountPortal';

export const metadata = { title: 'Your account · Shopmate' };

async function ProtectedAccount() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return <AccountPortal />;
}

export default function AccountPage() {
  return <Suspense fallback={<main className="portal-wrap"><p className="notice">Loading your account…</p></main>}><ProtectedAccount /></Suspense>;
}
