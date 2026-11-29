"use client";

import { useState } from "react";

/** A command block with a copy button; comments stay visible but are copied too. */
export function CodeBlock({ code, copyLabel, copiedLabel }: { code: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="guide-code">
      <button type="button" onClick={copy} aria-live="polite">{copied ? copiedLabel : copyLabel}</button>
      <pre><code>{code}</code></pre>
    </div>
  );
}
