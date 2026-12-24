import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Device, Screen } from '@/data/exhibits';

interface Props {
  screen: Screen;
  device: Device;
  address?: string;
  sizes: string;
  priority?: boolean;
  /** Set where the words beside the picture already describe it. */
  decorative?: boolean;
}

/** A real screen inside a plain device. The shell's colours come from the product's CSS. */
export default function DeviceFrame({ screen, device, address, sizes, priority, decorative }: Props) {
  const kind = screen.device ?? device;
  return (
    <div className={`device device-${kind}`} style={{ '--ratio': screen.width / screen.height } as CSSProperties}>
      <div className="device-shell">
        {kind !== 'phone' && <div className="device-bar" aria-hidden="true"><span>{address}</span></div>}
        <Image
          src={screen.src}
          width={screen.width}
          height={screen.height}
          alt={decorative ? '' : `${screen.label} screen${screen.mockup ? ' (mockup)' : ''}`}
          sizes={sizes}
          priority={priority}
          draggable={false}
        />
      </div>
    </div>
  );
}
