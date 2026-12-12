import React, { useRef } from 'react';
import waveforms from '../data/boMusicWaveforms.json';

function formatTime(value) {
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function WaveformSeekbar({ trackId, currentTime, duration, accent, onSeek }) {
  const barRef = useRef(null);
  const progress = duration ? currentTime / duration : 0;
  const seekAt = (clientX) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || !duration) return;
    onSeek(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * duration);
  };
  const values = waveforms[trackId] || waveforms['ocean-drive'];

  return <div className="bo-wave-block">
    <div ref={barRef} className="bo-wave bo-wave-interactive" role="slider" aria-label="Seek audio" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(currentTime)} aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`} tabIndex={0} style={{ '--wave-progress': `${progress * 100}%`, '--wave-accent': accent }} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); seekAt(event.clientX); }} onPointerMove={(event) => { if (event.buttons === 1) seekAt(event.clientX); }} onKeyDown={(event) => { if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); onSeek(Math.min(duration, currentTime + 5)); } if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); onSeek(Math.max(0, currentTime - 5)); } if (event.key === 'Home') { event.preventDefault(); onSeek(0); } if (event.key === 'End') { event.preventDefault(); onSeek(duration); } }}>
      {values.map((height, index) => <span key={index} className={index / values.length <= progress ? 'is-played' : ''} style={{ height: `${height / 3.2}cqw` }} />)}
      <i className="bo-wave-indicator" />
    </div>
    <div className="bo-time-row"><span>{formatTime(currentTime)}</span><span>{formatTime(duration)}</span></div>
  </div>;
}
