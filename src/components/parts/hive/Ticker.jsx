import { useEffect, useState } from 'react';
import { NumberTicker } from '../../../../vendor/cello-kit/ui/dist/number-ticker/NumberTicker.js';

export default function Ticker(props) {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return <span className="hive-ticker" data-ready={ready || undefined}><NumberTicker {...props} countIn={!reduce} /></span>;
}
