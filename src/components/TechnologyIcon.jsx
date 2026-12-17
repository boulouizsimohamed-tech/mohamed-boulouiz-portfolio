import React from 'react';

const iconFiles = {
  Flutter: 'flutter.svg',
  Dart: 'dart.svg',
  Python: 'python.svg',
  FastAPI: 'fastapi.svg',
  Laravel: 'laravel.svg',
  MySQL: 'mysql.svg',
  React: 'react.svg',
  'Next.js': 'nextjs.svg',
  'UI/UX Design': 'figma.svg',
  PHP: 'php.svg',
  'Tailwind CSS': 'tailwindcss.svg',
  Vite: 'vite.svg',
  Bootstrap: 'bootstrap.svg',
  JavaScript: '/icons/languages/javascript.svg',
  HTML5: '/icons/languages/html5.svg',
  CSS3: '/icons/languages/css3.svg',
  'yt-dlp': 'ytdlp.svg',
};

export default function TechnologyIcon({ name, size = 24, className = '' }) {
  const file = iconFiles[name];
  if (!file) return null;
  const displaySize = name === 'MySQL' ? Math.round(size * 1.3) : size;
  const isWideLogo = name === 'yt-dlp';
  const width = isWideLogo ? Math.round(displaySize * 1.6) : displaySize;
  const height = isWideLogo ? Math.round(displaySize * .65) : displaySize;

  return (
    <img
      src={file.startsWith('/') ? file : `/icons/technologies/${file}`}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable="false"
      className={`technology-icon ${name === 'Next.js' ? 'technology-icon-nextjs' : ''} ${className}`}
      style={{ width, height, objectFit: 'contain' }}
    />
  );
}
