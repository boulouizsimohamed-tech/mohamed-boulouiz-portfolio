import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine, AudioLines, Captions, ChevronDown, Ellipsis, Heart,
  ListMusic, ListPlus, Maximize2, Minimize2, Pause, Play, Repeat2, Shuffle,
  SkipBack, SkipForward, SlidersHorizontal, Smartphone, Volume2, VolumeX, X,
  Sparkles, WifiOff, Palette, MoveRight,
} from 'lucide-react';
import ScrollReveal from './ScrollReveal';
import WaveformSeekbar from './WaveformSeekbar';
import useBoMusicDemoAudio from '../hooks/useBoMusicDemoAudio';
import { BO_MUSIC_RELEASE_URL } from '../data/boMusicDemoData';
import './interactive-app-showcase.css';

const readSaved = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};

function PlayerInterface({ player, favorites, onToggleFavorite, playlistIds, onTogglePlaylistTrack, expanded = false, onExpand }) {
  const [panel, setPanel] = useState('');
  const { track, trackIndex, tracks, isPlaying, currentTime, duration, volume, isMuted, shuffle, repeatMode, eqPreset, setEqPreset, customEq, setCustomEq, isLoading, error, togglePlay, selectTrack, next, previous, setVolume, toggleMute, seek, toggleShuffle, cycleRepeat } = player;
  const accentStyle = { '--album-accent': track.accent, '--album-glow': track.glow };
  const QuickAction = ({ label, Icon, active = false, onClick }) => (
    <button type="button" className={`bo-quick-action${active ? ' is-active' : ''}`} onClick={onClick} aria-label={label} aria-pressed={active}>
      <Icon size={18} strokeWidth={1.65} /> <span>{label}</span>
    </button>
  );

  return (
    <div className={`bo-player-surface${expanded ? ' bo-player-expanded' : ''}`} style={accentStyle}>
      <div className="bo-player-ambient" aria-hidden="true" />
      <div className="bo-status-bar"><span>9:41</span><span className="bo-status-icons"><span>● ●</span><span>▰</span><span>▰</span></span></div>
      <header className="bo-player-header">
        <button type="button" className="bo-glass-button" aria-label="Open now playing details" onClick={() => setPanel('Now playing')}><ChevronDown size={17} /></button>
        <div className="bo-album-label"><span>FROM THE ALBUM</span><strong>BO SELECTS</strong></div>
        <button type="button" className="bo-glass-button" aria-label="Open BO Music options" onClick={() => setPanel('BO Music')}><Ellipsis size={19} /></button>
      </header>

      <div className="bo-player-content">
        <div className="bo-artwork-wrap"><img key={track.id} className="bo-artwork" src={track.artwork} alt={`${track.title} original BO Music demo artwork`} /></div>
        <div key={track.id} className="bo-track-copy"><span className="bo-artist">{track.artist}</span><h3>{track.title}</h3><span className="bo-quality"><AudioLines size={11} /> {track.quality}</span></div>

        <div className="bo-quick-actions">
          <QuickAction label="Like" Icon={Heart} active={Boolean(favorites[track.id])} onClick={() => onToggleFavorite(track.id)} />
          <QuickAction label="Playlist" Icon={ListPlus} active={playlistIds.includes(track.id)} onClick={() => setPanel('Playlist')} />
          <QuickAction label="Lyrics" Icon={Captions} onClick={() => setPanel('Lyrics')} />
          <QuickAction label="EQ" Icon={SlidersHorizontal} active={eqPreset !== 'Normal'} onClick={() => setPanel('Equalizer')} />
          <QuickAction label="Queue" Icon={ListMusic} onClick={() => setPanel('Queue')} />
        </div>

        <WaveformSeekbar trackId={track.id} currentTime={currentTime} duration={duration} accent={track.accent} onSeek={seek} />
        {error && <div className="bo-audio-message" role="status">{error}</div>}
        {!error && isLoading && <div className="bo-audio-message" role="status">Loading original demo audio…</div>}

        <div className="bo-transport">
          <button type="button" aria-label={`Repeat ${repeatMode}`} aria-pressed={repeatMode !== 'off'} className={`bo-icon-control${repeatMode !== 'off' ? ' is-active' : ''}`} onClick={cycleRepeat}><Repeat2 size={17} />{repeatMode === 'one' && <small>1</small>}</button>
          <button type="button" aria-label="Previous track" className="bo-icon-control" onClick={previous}><SkipBack size={20} fill="currentColor" /></button>
          <button type="button" aria-label={isPlaying ? 'Pause demo' : 'Play demo'} className="bo-main-play" onClick={togglePlay} disabled={isLoading && !duration}>{isPlaying ? <Pause size={23} fill="currentColor" /> : <Play size={23} fill="currentColor" />}</button>
          <button type="button" aria-label="Next track" className="bo-icon-control" onClick={next}><SkipForward size={20} fill="currentColor" /></button>
          <button type="button" aria-label="Shuffle" aria-pressed={shuffle} className={`bo-icon-control${shuffle ? ' is-active' : ''}`} onClick={toggleShuffle}><Shuffle size={17} /></button>
        </div>

        <div className="bo-volume-row">
          <button type="button" className="bo-volume-icon" aria-label={isMuted ? 'Unmute audio' : 'Mute audio'} onClick={toggleMute}>{isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
          <input className="bo-volume-slider" aria-label="Playback volume" type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume} onChange={(event) => setVolume(event.target.value)} style={{ '--volume-progress': `${(isMuted ? 0 : volume) * 100}%` }} />
          <span className="bo-volume-value">{Math.round((isMuted ? 0 : volume) * 100)}%</span>
          <button type="button" className="bo-expand-icon" aria-label={expanded ? 'Close expanded demo' : 'Expand interactive demo'} onClick={onExpand}>{expanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
        </div>
      </div>
      <div className="bo-gesture-bar" />

      {panel && <div className="bo-sheet-backdrop" onClick={() => setPanel('')}>
        <div className="bo-bottom-sheet" role="dialog" aria-modal="true" aria-label={panel} onClick={(event) => event.stopPropagation()}>
          <div className="bo-sheet-handle" /><div className="bo-sheet-heading"><strong>{panel}</strong><button type="button" aria-label="Close panel" onClick={() => setPanel('')}><X size={17} /></button></div>
          {panel === 'Queue' && tracks.map((item, index) => <button key={item.id} type="button" className={`bo-queue-item${index === trackIndex ? ' is-current' : ''}`} onClick={() => { selectTrack(index); setPanel(''); }}><img src={item.artwork} alt="" /><span><strong>{item.title}</strong><small>{item.artist}</small></span><span>{index === trackIndex ? 'NOW' : 'DEMO'}</span></button>)}
          {panel === 'Lyrics' && <p className="bo-sheet-copy">Instrumental track — no lyrics available.</p>}
          {panel === 'Now playing' && <div className="bo-now-playing-card"><img src={track.artwork} alt="" /><div><strong>{track.title}</strong><small>{track.artist}</small><p>{track.description}</p></div></div>}
          {panel === 'BO Music' && <div className="bo-menu-options"><button type="button" onClick={() => setPanel('Queue')}><ListMusic size={15} /> Playback queue</button><button type="button" onClick={() => setPanel('Playlist')}><ListPlus size={15} /> Demo playlist</button><button type="button" onClick={() => setPanel('Equalizer')}><SlidersHorizontal size={15} /> Sound equalizer</button></div>}
          {panel === 'Playlist' && <><p className="bo-sheet-copy">BO Demo Playlist · manage the original instrumental tracks in this listening list.</p>{tracks.map((item) => <label key={item.id} className="bo-playlist-item"><input type="checkbox" checked={playlistIds.includes(item.id)} onChange={() => onTogglePlaylistTrack(item.id)} /><img src={item.artwork} alt="" /><span><strong>{item.title}</strong><small>{item.artist}</small></span></label>)}</>}
          {panel === 'Equalizer' && <><p className="bo-sheet-copy">Audio filters are applied to the demo playback signal.</p><div className="bo-eq-options">{['Normal', 'Bass Boost', 'Vocal', 'Rock', 'Custom'].map((preset) => <button key={preset} type="button" aria-pressed={eqPreset === preset} className={eqPreset === preset ? 'is-selected' : ''} onClick={() => setEqPreset(preset)}>{preset}</button>)}</div>{eqPreset === 'Custom' && <div className="bo-eq-sliders">{['Bass', 'Low mids', 'High mids', 'Treble'].map((label, index) => <label key={label}><span>{label}</span><input type="range" min="-10" max="10" step="1" value={customEq[index]} onChange={(event) => setCustomEq((values) => values.map((value, item) => item === index ? Number(event.target.value) : value))} /><small>{customEq[index]} dB</small></label>)}</div>}</>}
          {panel === 'Now playing' && <button type="button" className="bo-sheet-return" onClick={() => setPanel('')}>Return to player</button>}
        </div>
      </div>}
    </div>
  );
}

function PhoneMockup({ player, favorites, onToggleFavorite, playlistIds, onTogglePlaylistTrack, onExpand, expanded = false, onClose }) {
  const phoneRef = useRef(null);
  const stageRef = useRef(null);
  const [fittedWidth, setFittedWidth] = useState(340);
  const { track } = player;
  useLayoutEffect(() => {
    if (!expanded || !stageRef.current) return undefined;
    const stage = stageRef.current;
    const updateSize = () => {
      const styles = window.getComputedStyle(stage);
      const horizontalPadding = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      const verticalPadding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      const stageWidth = stage.clientWidth || window.visualViewport?.width || window.innerWidth;
      const availableWidth = Math.max(0, stageWidth - horizontalPadding);
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const availableHeight = Math.max(0, viewportHeight - verticalPadding);
      const compactViewport = availableHeight < 610 && availableWidth >= 230;
      const width = compactViewport
        ? Math.min(340, availableWidth)
        : Math.min(420, availableWidth, availableHeight * 9 / 20);
      stage.style.height = compactViewport
        ? `${Math.max(viewportHeight, width * 20 / 9 + verticalPadding)}px`
        : '100%';
      stage.classList.toggle('is-scroll-fallback', compactViewport);
      setFittedWidth(Math.floor(width * 100) / 100);
    };
    updateSize();
    const observer = window.ResizeObserver ? new ResizeObserver(updateSize) : null;
    observer?.observe(stage);
    window.addEventListener('resize', updateSize);
    window.visualViewport?.addEventListener('resize', updateSize);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateSize);
      window.visualViewport?.removeEventListener('resize', updateSize);
    };
  }, [expanded]);

  const onPointerMove = (event) => {
    if (expanded || window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches || event.target.closest('button, input, [role="slider"]')) return;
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

  return <div ref={stageRef} className={`bo-phone-stage${expanded ? ' bo-phone-stage-expanded' : ''}`} style={{ '--album-accent': track.accent, '--album-glow': track.glow }}>
    <div className="bo-stage-glow" aria-hidden="true" />
    {expanded && <button type="button" className="bo-demo-dialog-close" aria-label="Close expanded demo" onClick={onClose}><X size={20} /></button>}
    <div ref={phoneRef} className={`bo-phone${expanded ? ' bo-phone-expanded' : ''}`} style={expanded ? { width: `${fittedWidth}px` } : undefined} onPointerMove={onPointerMove} onPointerLeave={resetTilt}>
      <div className="bo-phone-side-key bo-phone-side-key-left" /><div className="bo-phone-side-key bo-phone-side-key-right" />
      <div className="bo-phone-screen"><PlayerInterface player={player} favorites={favorites} onToggleFavorite={onToggleFavorite} playlistIds={playlistIds} onTogglePlaylistTrack={onTogglePlaylistTrack} onExpand={onExpand} /></div>
    </div>
    {!expanded && <div className="bo-phone-caption"><span /><span>BO MUSIC · INTERACTIVE WEB DEMO</span><span /></div>}
  </div>;
}

export default function InteractiveAppShowcase() {
  const player = useBoMusicDemoAudio();
  const [favorites, setFavorites] = useState(() => readSaved('bo-music-demo-favorites', {}));
  const [playlistIds, setPlaylistIds] = useState(() => readSaved('bo-music-demo-playlist', []));
  const [expanded, setExpanded] = useState(false);
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const track = player.track;

  useEffect(() => { try { localStorage.setItem('bo-music-demo-favorites', JSON.stringify(favorites)); } catch { /* Storage can be unavailable in private browsing. */ } }, [favorites]);
  useEffect(() => { try { localStorage.setItem('bo-music-demo-playlist', JSON.stringify(playlistIds)); } catch { /* Storage can be unavailable in private browsing. */ } }, [playlistIds]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (expanded && !dialog.open) {
      openerRef.current = document.activeElement;
      document.body.dataset.boDemoPreviousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      dialog.showModal();
      dialog.querySelector('.bo-demo-dialog-close')?.focus();
    }
    if (!expanded && dialog.open) {
      dialog.close();
      document.body.style.overflow = document.body.dataset.boDemoPreviousOverflow || '';
      delete document.body.dataset.boDemoPreviousOverflow;
      openerRef.current?.focus?.();
    }
  }, [expanded]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const restoreFocus = () => {
      document.body.style.overflow = document.body.dataset.boDemoPreviousOverflow || '';
      delete document.body.dataset.boDemoPreviousOverflow;
      openerRef.current?.focus?.();
    };
    const close = () => { restoreFocus(); setExpanded(false); };
    dialog.addEventListener('close', close);
    return () => {
      dialog.removeEventListener('close', close);
      restoreFocus();
    };
  }, []);

  const toggleFavorite = (id) => setFavorites((saved) => ({ ...saved, [id]: !saved[id] }));
  const togglePlaylistTrack = (id) => setPlaylistIds((saved) => saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id]);
  const playerProps = { player, favorites, onToggleFavorite: toggleFavorite, playlistIds, onTogglePlaylistTrack: togglePlaylistTrack };

  return <section id="bo-music-experience" className="bo-showcase-section">
    <div className="bo-showcase-shell">
      <ScrollReveal direction="up" delay={50}><div className="bo-showcase-eyebrow"><span className="bo-eyebrow-dot" /> BO LABS // INTERACTIVE EXPERIENCE</div></ScrollReveal>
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
          <div className="bo-demo-instructions"><Sparkles size={15} /><span>Try the track queue, album colors, equalizer, and playback controls.</span><MoveRight size={15} /></div>
          <div className="bo-showcase-actions"><a className="bo-download-button" href={BO_MUSIC_RELEASE_URL} target="_blank" rel="noopener noreferrer"><ArrowDownToLine size={16} /> Download APK</a><button className="bo-expand-button" type="button" onClick={() => setExpanded(true)}><Smartphone size={16} /> Expand Demo</button></div>
          <p className="bo-demo-disclaimer">Interactive web demo · Native Android features are not simulated</p>
        </ScrollReveal>
        <ScrollReveal direction="left" delay={100} className="bo-showcase-phone-col">
          <PhoneMockup {...playerProps} onExpand={() => setExpanded(true)} />
        </ScrollReveal>
      </div>
    </div>
    <dialog ref={dialogRef} className="bo-demo-dialog" aria-label="Expanded BO Music interactive web demo" onClick={(event) => { if (event.target === dialogRef.current) setExpanded(false); }}>
      <PhoneMockup {...playerProps} expanded onClose={() => setExpanded(false)} onExpand={() => setExpanded(false)} />
    </dialog>
  </section>;
}
