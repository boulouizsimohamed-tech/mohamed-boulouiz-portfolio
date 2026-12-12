import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine, AudioLines, Captions, ChevronDown, Ellipsis, Heart,
  ListMusic, ListPlus, Maximize2, Pause, Play, Repeat2, Shuffle,
  SkipBack, SkipForward, SlidersHorizontal, Smartphone, Volume2, VolumeX, X,
  Sparkles, WifiOff, Palette, MoveRight,
} from 'lucide-react';
import ScrollReveal from './ScrollReveal';
import { BO_MUSIC_DEMO_TRACKS, BO_MUSIC_RELEASE_URL } from '../data/boMusicDemoData';
import './interactive-app-showcase.css';

const WAVE = [10, 17, 14, 24, 18, 31, 22, 37, 25, 19, 33, 44, 29, 38, 23, 32, 47, 35, 26, 41, 20, 31, 52, 40, 25, 34, 45, 29, 39, 20, 32, 46, 27, 38, 21, 31, 50, 37, 24, 42, 29, 34, 19, 30, 45, 24, 35, 17, 29, 42, 22, 36, 18, 31, 23, 40, 27, 35, 18, 29, 14, 26, 17, 32, 21, 12, 25, 16, 9, 19, 11, 7];

function Waveform({ accent, progress = 0.38 }) {
  return (
    <div className="bo-wave" role="img" aria-label="Audio waveform preview">
      {WAVE.map((height, index) => (
        <span key={index} style={{ height, '--wave-accent': accent, opacity: index / WAVE.length <= progress ? 1 : 0.32 }} />
      ))}
    </div>
  );
}

function PlayerInterface({ track, trackIndex, setTrackIndex, expanded = false, onExpand }) {
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState(false);
  const [volume, setVolume] = useState(68);
  const [panel, setPanel] = useState('');
  const accentStyle = { '--album-accent': track.accent, '--album-glow': track.glow };
  const QuickAction = ({ label, Icon, active = false, onClick }) => (
    <button type="button" className={`bo-quick-action${active ? ' is-active' : ''}`} onClick={onClick} aria-label={label}>
      <Icon size={18} strokeWidth={1.65} /> <span>{label}</span>
    </button>
  );

  return (
    <div className={`bo-player-surface${expanded ? ' bo-player-expanded' : ''}`} style={accentStyle}>
      <div className="bo-player-ambient" aria-hidden="true" />
      <div className="bo-status-bar"><span>9:41</span><span className="bo-status-icons"><span>● ●</span><span>▰</span><span>▰</span></span></div>
      <header className="bo-player-header">
        <button type="button" className="bo-glass-button" aria-label="Collapse player" onClick={() => setPanel('Now playing')}><ChevronDown size={17} /></button>
        <div className="bo-album-label"><span>FROM THE ALBUM</span><strong>BO SELECTS</strong></div>
        <button type="button" className="bo-glass-button" aria-label="More options" onClick={() => setPanel('BO Music')}><Ellipsis size={19} /></button>
      </header>

      <div className="bo-player-content">
        <div className="bo-artwork-wrap"><img className="bo-artwork" src={track.artwork} alt={`${track.title} original BO Music demo artwork`} /></div>
        <div className="bo-track-copy"><span className="bo-artist">{track.artist}</span><h3>{track.title}</h3><span className="bo-quality"><AudioLines size={11} /> {track.quality}</span></div>

        <div className="bo-quick-actions">
          <QuickAction label="Like" Icon={Heart} active={liked} onClick={() => setLiked((value) => !value)} />
          <QuickAction label="Playlist" Icon={ListPlus} onClick={() => setPanel('Playlist')} />
          <QuickAction label="Lyrics" Icon={Captions} onClick={() => setPanel('Lyrics')} />
          <QuickAction label="EQ" Icon={SlidersHorizontal} onClick={() => setPanel('Equalizer')} />
          <QuickAction label="Queue" Icon={ListMusic} onClick={() => setPanel('Queue')} />
        </div>

        <div className="bo-wave-block"><Waveform accent={track.accent} /><div className="bo-time-row"><span>0:09</span><span>0:24</span></div></div>

        <div className="bo-transport">
          <button type="button" aria-label="Repeat" className="bo-icon-control"><Repeat2 size={17} /></button>
          <button type="button" aria-label="Previous track" className="bo-icon-control" onClick={() => setTrackIndex((trackIndex + BO_MUSIC_DEMO_TRACKS.length - 1) % BO_MUSIC_DEMO_TRACKS.length)}><SkipBack size={20} fill="currentColor" /></button>
          <button type="button" aria-label={playing ? 'Pause demo' : 'Play demo'} className="bo-main-play" onClick={() => setPlaying((value) => !value)}>{playing ? <Pause size={23} fill="currentColor" /> : <Play size={23} fill="currentColor" />}</button>
          <button type="button" aria-label="Next track" className="bo-icon-control" onClick={() => setTrackIndex((trackIndex + 1) % BO_MUSIC_DEMO_TRACKS.length)}><SkipForward size={20} fill="currentColor" /></button>
          <button type="button" aria-label="Shuffle" className="bo-icon-control"><Shuffle size={17} /></button>
        </div>

        <div className="bo-volume-row">
          <button type="button" className="bo-volume-icon" aria-label="Mute volume"><Volume2 size={16} /></button>
          <div className="bo-volume-track"><span style={{ width: `${volume}%` }} /></div>
          <span className="bo-volume-value">{volume}%</span>
          <button type="button" className="bo-expand-icon" aria-label="Expand interactive demo" onClick={onExpand}><Maximize2 size={15} /></button>
        </div>
      </div>
      <div className="bo-gesture-bar" />

      {panel && <div className="bo-sheet-backdrop" onClick={() => setPanel('')}>
        <div className="bo-bottom-sheet" role="dialog" aria-modal="true" aria-label={panel} onClick={(event) => event.stopPropagation()}>
          <div className="bo-sheet-handle" /><div className="bo-sheet-heading"><strong>{panel}</strong><button type="button" aria-label="Close panel" onClick={() => setPanel('')}><X size={17} /></button></div>
          {panel === 'Queue' ? BO_MUSIC_DEMO_TRACKS.map((item, index) => <button key={item.id} type="button" className={`bo-queue-item${index === trackIndex ? ' is-current' : ''}`} onClick={() => { setTrackIndex(index); setPanel(''); }}><img src={item.artwork} alt="" /><span><strong>{item.title}</strong><small>{item.artist}</small></span><span>{index === trackIndex ? 'NOW' : 'DEMO'}</span></button>) : <p>{panel === 'Lyrics' ? 'Instrumental track — no lyrics available.' : panel === 'Playlist' ? 'BO Demo Playlist · Add or remove tracks in your listening library.' : panel === 'Equalizer' ? 'Choose a sound profile for this demo.' : `Explore ${track.title} in BO Music.`}</p>}
          {panel === 'Equalizer' && <div className="bo-eq-options">{['Normal', 'Bass Boost', 'Vocal', 'Rock', 'Custom'].map((preset) => <button key={preset} type="button">{preset}</button>)}</div>}
        </div>
      </div>}
    </div>
  );
}

function PhoneMockup({ track, trackIndex, setTrackIndex, onExpand }) {
  const phoneRef = useRef(null);
  const onPointerMove = (event) => {
    if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches || event.target.closest('button')) return;
    const rect = phoneRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    phoneRef.current.style.setProperty('--phone-tilt-x', `${-y * 3}deg`);
    phoneRef.current.style.setProperty('--phone-tilt-y', `${x * 3}deg`);
  };
  const resetTilt = () => {
    phoneRef.current?.style.setProperty('--phone-tilt-x', '0deg');
    phoneRef.current?.style.setProperty('--phone-tilt-y', '0deg');
  };

  return <div className="bo-phone-stage" style={{ '--album-accent': track.accent, '--album-glow': track.glow }}>
    <div className="bo-stage-glow" aria-hidden="true" />
    <div ref={phoneRef} className="bo-phone" onPointerMove={onPointerMove} onPointerLeave={resetTilt}>
      <div className="bo-phone-side-key bo-phone-side-key-left" /><div className="bo-phone-side-key bo-phone-side-key-right" />
      <div className="bo-phone-screen"><PlayerInterface track={track} trackIndex={trackIndex} setTrackIndex={setTrackIndex} onExpand={onExpand} /></div>
    </div>
    <div className="bo-phone-caption"><span /><span>BO MUSIC · INTERACTIVE WEB DEMO</span><span /></div>
  </div>;
}

export default function InteractiveAppShowcase() {
  const [trackIndex, setTrackIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialogRef = useRef(null);
  const track = BO_MUSIC_DEMO_TRACKS[trackIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (expanded && !dialog.open) dialog.showModal();
    if (!expanded && dialog.open) dialog.close();
  }, [expanded]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const close = () => setExpanded(false);
    dialog.addEventListener('close', close);
    return () => dialog.removeEventListener('close', close);
  }, []);

  return <section id="bo-music-experience" className="bo-showcase-section">
    <div className="bo-showcase-shell">
      <ScrollReveal direction="up" delay={50}>
        <div className="bo-showcase-eyebrow"><span className="bo-eyebrow-dot" /> BO LABS // INTERACTIVE EXPERIENCE</div>
      </ScrollReveal>
      <div className="bo-showcase-grid">
        <ScrollReveal direction="right" className="bo-showcase-copy">
          <div className="bo-brand-mark"><span className="bo-brand-monogram">BO</span><div><strong>BO Music</strong><small>OFFLINE AUDIO EXPERIENCE</small></div></div>
          <h2>Experience <span>BO Music.</span></h2>
          <p className="bo-showcase-lede">Go beyond screenshots. Explore an interactive preview of my offline-first music experience.</p>
          <p className="bo-showcase-description">A focused Flutter music player built around local playback, a tactile waveform, and album-led color. This web demo recreates the listening surface while keeping the native app’s identity intact.</p>
          <div className="bo-feature-list">
            <div><span><WifiOff size={17} /></span><div><strong>Offline-first audio</strong><small>Local library playback without a network dependency.</small></div></div>
            <div><span><Palette size={17} /></span><div><strong>Custom dynamic theming</strong><small>Album colors flow into the playback controls.</small></div></div>
            <div><span><AudioLines size={17} /></span><div><strong>Advanced playback controls</strong><small>Waveform seeking, queue, repeat, shuffle, and EQ.</small></div></div>
          </div>
          <div className="bo-demo-instructions"><Sparkles size={15} /><span>Try the track queue, artwork colors, and player controls.</span><MoveRight size={15} /></div>
          <div className="bo-showcase-actions"><a className="bo-download-button" href={BO_MUSIC_RELEASE_URL} target="_blank" rel="noopener noreferrer"><ArrowDownToLine size={16} /> Download APK</a><button className="bo-expand-button" type="button" onClick={() => setExpanded(true)}><Smartphone size={16} /> Expand Demo</button></div>
          <p className="bo-demo-disclaimer">Interactive web demo · Native Android features are not simulated</p>
        </ScrollReveal>
        <ScrollReveal direction="left" delay={100} className="bo-showcase-phone-col">
          <PhoneMockup track={track} trackIndex={trackIndex} setTrackIndex={setTrackIndex} onExpand={() => setExpanded(true)} />
        </ScrollReveal>
      </div>
    </div>
    <dialog ref={dialogRef} className="bo-demo-dialog" aria-label="Expanded BO Music interactive web demo" onClick={(event) => { if (event.target === dialogRef.current) setExpanded(false); }}>
      <div className="bo-demo-dialog-content"><button className="bo-demo-dialog-close" type="button" aria-label="Close expanded demo" onClick={() => setExpanded(false)}><X size={20} /></button><PlayerInterface track={track} trackIndex={trackIndex} setTrackIndex={setTrackIndex} expanded onExpand={() => setExpanded(false)} /></div>
    </dialog>
  </section>;
}
