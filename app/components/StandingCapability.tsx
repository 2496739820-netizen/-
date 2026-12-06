import Image from "next/image";
import type { CSSProperties } from "react";
import { CapabilityRadar } from "./CapabilityRadar";
import { standingSource } from "./standing-capability-layout";

const portraitGeometry = {
  "--standing-source-width": standingSource.width,
  "--standing-shoulder-x": standingSource.shoulderX,
  "--standing-shoulder-span": standingSource.shoulderX - standingSource.left,
  "--standing-visible-height": standingSource.soleY - standingSource.top,
  "--standing-foot-inset": standingSource.height - standingSource.soleY,
} as CSSProperties;

export function StandingCapability() {
  return (
    <div className="hero-capability-stage" data-character-layout="shoulder-left" data-character-variant="small-feet">
      <div className="hero-capability-layout">
        <CapabilityRadar />
        <div className="hero-standing-slot" style={portraitGeometry} aria-hidden="true">
          <Image
            className="hero-standing-character"
            src="/zhuang-shukai-shoulder-small-feet.webp"
            width={standingSource.width}
            height={standingSource.height}
            alt=""
            draggable={false}
            preload
            unoptimized
          />
        </div>
      </div>
    </div>
  );
}
