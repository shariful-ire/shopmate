import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import StudioPortal from '../../components/StudioPortal';

export const metadata = { title: 'Studio · ShopMate' };

async function ProtectedStudio() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/account');
  return <StudioPortal />;
}

export default function StudioPage() {
  return <Suspense fallback={<main className="portal-wrap"><p className="notice">Opening Studio…</p></main>}><ProtectedStudio /></Suspense>;
}
