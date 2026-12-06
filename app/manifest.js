export default function manifest() {
  return {
    name: '콘텐츠 캘린더',
    short_name: '캘린더',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '1024x1024', type: 'image/png' },
    ],
  };
}
