import { useState } from 'react';

const originalArt = {
  'everyday-tote': 'tote',
  'studio-tote': 'tote',
  'desk-tote': 'tote',
  'canvas-tote': 'canvas',
  'market-tote': 'canvas',
  'city-backpack': 'backpack',
  'campus-pack': 'backpack',
  'commuter-pack': 'backpack',
  'trail-pack': 'backpack',
  'mini-crossbody': 'crossbody',
  'phone-sling': 'crossbody',
  'camera-sling': 'crossbody',
  'zip-crossbody': 'crossbody',
  crescent: 'crescent',
  'soft-shoulder': 'crescent',
  'gallery-shoulder': 'crescent',
  'city-shoulder': 'crescent',
  weekender: 'weekender',
  'overnight-duffel': 'weekender',
  'light-duffel': 'weekender',
};

export function bagPhoto(id) {
  return '/images/photos/' + id + '.webp';
}

// Each thumbnail uses the original crop and aspect ratio; the full photograph remains available.
export const gridPhotoSizes = '(min-width: 1320px) 294px, (min-width: 1050px) calc((94vw - 60px) / 4), (min-width: 540px) calc((94vw - 36px) / 3), calc((100vw - 43px) / 2)';
export const collectionPhotoSizes = '(min-width: 1320px) 235px, (min-width: 1050px) calc((94vw - 64px) / 5), (min-width: 540px) calc((94vw - 20px) / 3), calc((100vw - 42px) / 2)';

export function ResponsivePhoto({ id, alt, sizes, loading = 'lazy', className }) {
  const full = bagPhoto(id);
  const thumb = '/images/photos/' + id + '-360.webp';
  const [fallbackId, setFallbackId] = useState(null);
  const useThumbnail = fallbackId === id;
  return <img className={className}
    src={useThumbnail ? thumb : full}
    srcSet={useThumbnail ? undefined : thumb + ' 360w, ' + full + ' 640w'}
    sizes={useThumbnail ? undefined : sizes} alt={alt}
    loading={loading} decoding="async" width="640" height="740"
    onError={(event) => {
      // Full-size photos are fetched on demand. Use the precached thumbnail if unavailable offline.
      if (!useThumbnail && !event.currentTarget.currentSrc.endsWith(thumb)) setFallbackId(id);
    }} />;
}

export default function BagImage({ bag, loading = 'lazy', decorative = false, sizes = gridPhotoSizes }) {
  const bundled = originalArt[bag.id] && bag.image === '/images/' + originalArt[bag.id] + '.svg';
  const alt = decorative ? '' : bag.name;
  if (bundled) return <ResponsivePhoto id={bag.id} className="bag-photo" alt={alt} loading={loading} sizes={sizes} />;
  return <img src={bag.image} alt={alt} loading={loading} decoding="async" width="640" height="740" />;
}
