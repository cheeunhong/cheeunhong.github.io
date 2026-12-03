'use client';

import { useState } from 'react';

// Bio text from content/about.md. Any <span class="about-more"> in it stays collapsed
// until the visitor clicks the <button class="about-more-toggle"> placed next to it.
export default function AboutCopy({ html, conciseHtml, minimalHtml, children }) {
  const [expanded, setExpanded] = useState(false);

  const onClick = (event) => {
    const toggle = event.target.closest('.about-more-toggle');
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(!expanded));
    setExpanded(!expanded);
  };

  return (
    <div className={`about-copy ${expanded ? 'is-expanded' : ''}`}>
      <div onClick={onClick} className={conciseHtml ? 'txt-full' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
      {/* Shorter bios, shown only while the page is "compressed" (see CompressionDemo). */}
      {conciseHtml && <div className={minimalHtml ? 'txt-short txt-mid' : 'txt-short'} dangerouslySetInnerHTML={{ __html: conciseHtml }} />}
      {minimalHtml && <div className="txt-tiny" dangerouslySetInnerHTML={{ __html: minimalHtml }} />}
      {children}
    </div>
  );
}
