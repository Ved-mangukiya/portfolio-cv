import { asset } from "../config/portfolioData";
import { useStage } from "../stage/StageContext";

/** Every page has a 600px copy beside it, named after it. A design's own small picture is in its record. */
export const smallOf = (post, page) => asset(!page || page.image === post.image ? post.thumb : page.image.replace(/\.webp$/, "-600.webp"));

/**
 * A design, sharp at any width and with its space reserved.
 * The browser picks the 600px or 1400px file from `sizes`, so describe the drawn width honestly:
 * sizes="(min-width: 1024px) 60vw, 100vw". While it loads, the design's own average colour holds its place.
 *
 *   post    one of flagshipPosts or loadAllPosts()
 *   page    optional entry of post.gallery, for a page inside a brochure or carousel
 *   eager   only for something visible when it mounts
 */
export function Plate({ post, page, sizes = "100vw", eager = false, className, style, alt, ...rest }) {
  const { lang } = useStage();
  const [width, height] = page?.size || post.size;
  const src = asset(page?.image || post.image);
  return (
    <img
      {...rest}
      className={className}
      src={src}
      srcSet={`${smallOf(post, page)} 600w, ${src} ${width}w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt ?? (page ? `${post.title[lang]}: ${page.label}` : post.title[lang])}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable="false"
      style={{ backgroundColor: post.tone, ...style }}
    />
  );
}
