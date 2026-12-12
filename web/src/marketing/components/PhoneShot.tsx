import shots from '../../site/screenshots.json';
import { screenAsset } from '../../site/seo';

interface PhoneShotProps {
  id: string;
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
  width?: 540 | 810 | 1080;
}

export const PhoneShot = ({
  id,
  alt,
  className = '',
  eager = false,
  sizes = '(max-width: 720px) 72vw, 300px',
  width = 810,
}: PhoneShotProps) => {
  const meta = shots.find((s) => s.id === id);
  const height = meta ? Math.round((meta.height / meta.width) * 1080) : 2400;

  return (
    <div className={`mk-phone ${className}`.trim()}>
      <img
        className="mk-phone__img"
        src={screenAsset(id, width)}
        srcSet={`${screenAsset(id, 540)} 540w, ${screenAsset(id, 810)} 810w, ${screenAsset(id, 1080)} 1080w`}
        sizes={sizes}
        width={1080}
        height={height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
      />
    </div>
  );
};
