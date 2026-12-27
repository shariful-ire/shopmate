'use client';

import { useEffect, useState } from 'react';

export default function FooterYear() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    // This deliberately moves the clock read after hydration so Cache Components
    // never evaluates the current time during prerendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(new Date().getFullYear());
  }, []);

  return year;
}
