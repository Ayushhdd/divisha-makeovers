"use client";

import { getImageProps } from "next/image";
import versions from "@/app/generated/image-versions.json";

function viewportPhotoSize(src, scale) {
  const photo = versions[src];
  const heightWidth = photo ? Math.ceil(100 * scale * photo.width / photo.height) : 100;
  return `max(${100 * scale}vw, ${heightWidth}svh)`;
}

export function getSiteImageProps({
  src, quality = 92, coverViewport = false, viewportScale = 1, sizes,
  priority = false, fetchPriority, ...imageProps
}) {
  const { props } = getImageProps({
    ...imageProps, src, priority, fetchPriority: fetchPriority ?? (priority ? "high" : undefined),
    unoptimized: true,
  });
  const photo = versions[src];
  if (!photo) return props;

  const variants = photo.variants[quality] ?? photo.variants[92];
  const candidates = Object.entries(variants);
  const fallback = candidates.find(([width]) => Number(width) >= (imageProps.width || 960)) ?? candidates.at(-1);
  const { src: fallbackSrc, ...responsiveProps } = props;
  return {
    ...responsiveProps,
    sizes: coverViewport ? viewportPhotoSize(src, viewportScale) : sizes ?? (imageProps.width ? `${imageProps.width}px` : "100vw"),
    srcSet: candidates.map(([width, file]) => `/site-images/${file} ${width}w`).join(", "),
    // Keep src last so the browser sees the responsive candidates first.
    src: fallback ? `/site-images/${fallback[1]}` : fallbackSrc,
  };
}

export default function SiteImage(props) {
  // eslint-disable-next-line @next/next/no-img-element -- The build generates this responsive srcSet.
  return <img {...getSiteImageProps(props)} alt={props.alt} />;
}
