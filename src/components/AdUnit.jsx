import { useEffect, useRef } from 'react';

// Replace 'ca-pub-XXXXXXXXXXXXXXXX' with your AdSense publisher ID
// Replace the slot values in App.jsx with your actual ad slot IDs
const PUBLISHER_ID = 'ca-pub-XXXXXXXXXXXXXXXX';

export default function AdUnit({ slot, width, height, format = 'auto' }) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {}
  }, []);

  return (
    <div className="ad-unit" style={{ width, height }}>
      <span className="ad-label">Ad</span>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', width, height }}
        data-ad-client={PUBLISHER_ID}
        data-ad-slot={slot}
        data-ad-format={format}
      />
    </div>
  );
}
