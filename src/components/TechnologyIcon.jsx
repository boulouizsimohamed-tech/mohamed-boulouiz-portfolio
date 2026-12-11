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
};

export default function TechnologyIcon({ name, size = 24, className = '' }) {
  const file = iconFiles[name];
  if (!file) return null;
  const displaySize = name === 'MySQL' ? Math.round(size * 1.3) : size;

  return (
    <img
      src={`/icons/technologies/${file}`}
      width={displaySize}
      height={displaySize}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable="false"
      className={`technology-icon ${name === 'Next.js' ? 'technology-icon-nextjs' : ''} ${className}`}
      style={{ width: displaySize, height: displaySize }}
    />
  );
}
