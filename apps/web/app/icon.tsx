import { appIcon } from '@/lib/app-icon';

const ICONS = {
  small: { size: 32, maskable: false },
  medium: { size: 192, maskable: false },
  large: { size: 512, maskable: false },
  maskable: { size: 512, maskable: true },
} as const;
type Id = keyof typeof ICONS;

export function generateImageMetadata() {
  return (Object.keys(ICONS) as Id[]).map((id) => ({
    id,
    contentType: 'image/png',
    size: { width: ICONS[id].size, height: ICONS[id].size },
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const icon = ICONS[(await id) as Id];
  return appIcon(icon.size, { maskable: icon.maskable });
}
