"use client";

import { getSiteImageProps } from "./SiteImage";

export default function HeroBackground() {
  const common = { alt: "", fill: true, coverViewport: true, loading: "eager", fetchPriority: "high" };
  const mobile = getSiteImageProps({ ...common,
    src: "/image-hero/hero-mobile.webp", viewportScale: 1.05,
  });
  const desktop = getSiteImageProps({ ...common, src: "/image-hero/hero2.jpg" });
  return (
    <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#4a3034]">
      <div className="absolute inset-0 bg-gradient-to-r from-[#4e3838] via-[#6e4248] to-[#351c20]" />
      <picture>
        <source media="(max-width: 767px) and (orientation: portrait)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
        <img
          {...desktop}
          alt=""
          className="
            object-cover
            md:object-center
            md:scale-100
            scale-[1.05]
            object-[75%_50%]
          "
        />
      </picture>

      {/* Same overlay you already liked */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60" />
    </div>
  );
}
