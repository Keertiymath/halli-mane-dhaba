import { useState } from 'react';
import { localImage, placeholderImage } from '../lib/images.js';

export default function DishImage({ item, emoji, className }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      className={className}
      src={failed ? placeholderImage(emoji, item.id) : localImage(item)}
      alt={item.name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
