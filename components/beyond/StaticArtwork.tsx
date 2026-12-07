"use client";

import Image from "next/image";
import { useMemo, type Ref } from "react";
import { ASSETS, LAYERS, PORTAL_OPENING, computeFrame, projectRect, projectRest, skyPlacement } from "./layout";
import { useViewportAspect } from "./useHeroCapabilities";

const pct = (v: number) => `${(v * 100).toFixed(3)}%`;

/**
 * Non-WebGL composition of the same artwork, laid out with the scene's own projection so it
 * matches the 3D hero at rest. Used for reduced motion and when WebGL is unavailable.
 */
export default function StaticArtwork({ ref }: { ref?: Ref<HTMLDivElement> }) {
  const aspect = useViewportAspect();
  const layout = useMemo(() => {
    const frame = computeFrame(aspect);
    const rect = (l: Parameters<typeof projectRect>[1]) => {
      const r = projectRect(frame, l);
      return { left: pct(r.left), top: pct(r.top), width: pct(r.width), height: pct(r.height) };
    };
    const origin = projectRest(frame, PORTAL_OPENING.x, PORTAL_OPENING.y, PORTAL_OPENING.z);
    return {
      sky: rect(skyPlacement(frame)),
      distant: rect(LAYERS.distant),
      portal: rect(LAYERS.portal),
      woman: rect(LAYERS.woman),
      origin: `${pct(origin.x)} ${pct(origin.y)}`,
    };
  }, [aspect]);

  const layers = [
    { key: "distant", src: ASSETS.distant, style: layout.distant },
    { key: "portal", src: ASSETS.portal, style: layout.portal },
    { key: "woman", src: ASSETS.woman, style: layout.woman },
  ] as const;

  return (
    <div ref={ref} aria-hidden className="absolute inset-0 overflow-hidden" style={{ transformOrigin: layout.origin }}>
      <div data-art="sky" className="absolute" style={layout.sky}>
        <Image src={ASSETS.sky} alt="" fill priority unoptimized className="object-fill" />
      </div>
      <div data-art="water" className="absolute inset-x-0 bottom-0 top-1/2">
        <Image src={ASSETS.water} alt="" fill priority unoptimized className="object-fill" />
      </div>
      {layers.map((l) => (
        <div key={l.key} data-art={l.key} className="absolute" style={l.style}>
          <Image src={l.src} alt="" fill priority unoptimized className="object-fill" />
        </div>
      ))}
    </div>
  );
}
