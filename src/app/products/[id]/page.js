import { Suspense } from 'react';
import ProductDetail from '../../../components/ProductDetail';

async function ProductLoader({ params }) {
  const { id } = await params;
  return <ProductDetail id={id} />;
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<main className="portal-wrap"><p className="notice">Loading product…</p></main>}>
      <ProductLoader params={params} />
    </Suspense>
  );
}
