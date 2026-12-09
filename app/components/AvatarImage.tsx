"use client";

import { useState } from "react";
import Image from "next/image";
import type { ComponentProps } from "react";

const FALLBACK_SRC = "/logo-icon.png";

/** A profile picture that falls back to the PumpBoard icon when it fails to load. */
export default function AvatarImage({ src, alt, ...props }: ComponentProps<typeof Image>) {
  // Remember which src failed, so a new src gets a fresh attempt
  const [failedSrc, setFailedSrc] = useState<typeof src | null>(null);
  const failed = failedSrc === src;

  return (
    <Image
      {...props}
      src={failed ? FALLBACK_SRC : src}
      alt={alt}
      onError={() => setFailedSrc(src)}
    />
  );
}
