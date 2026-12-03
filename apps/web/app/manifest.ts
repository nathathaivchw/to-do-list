import type { MetadataRoute } from 'next';
import { BRAND } from '@/lib/app-icon';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'To-do',
    short_name: 'To-do',
    description: 'To-do list ส่วนตัว',
    lang: 'th',
    start_url: '/',
    display: 'standalone',
    background_color: '#f5efe3',
    theme_color: BRAND,
    icons: [
      { src: '/icon/medium', sizes: '192x192', type: 'image/png' },
      { src: '/icon/large', sizes: '512x512', type: 'image/png' },
      { src: '/icon/maskable', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
