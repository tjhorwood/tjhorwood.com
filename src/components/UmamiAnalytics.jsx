'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { getUmamiScriptProps } from '@/lib/analytics';

export default function UmamiAnalytics() {
  const [scriptProps, setScriptProps] = useState(null);

  useEffect(() => {
    setScriptProps(
      getUmamiScriptProps({
        doNotTrack: window.doNotTrack,
        environment: process.env.NODE_ENV,
        hostname: window.location.hostname,
        navigator: window.navigator,
        websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
      }),
    );
  }, []);

  // Umami handles the initial pageview and App Router history changes itself.
  return scriptProps ? <Script {...scriptProps} /> : null;
}
