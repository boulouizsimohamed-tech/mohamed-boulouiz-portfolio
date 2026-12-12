import React from 'react';
import {
  AtSign, Camera, Check, ChevronRight, Circle, Clock3, Clipboard, Download,
  FileAudio2, FileVideo2, FolderDown, Globe2, Link2, LoaderCircle,
  MessageCircle, Music2, Pause, Play, RotateCcw, Settings2, Trash2, Video,
  Wifi, X,
} from 'lucide-react';
import { BO_DOWNLOADER_PLATFORMS } from '../data/boDownloaderDemoData';
import './bo-downloader-demo.css';

const PLATFORM_ICONS = {
  youtube: Video,
  video: Video,
  instagram: Camera,
  at: AtSign,
  message: MessageCircle,
  facebook: Circle,
  play: Play,
  music: Music2,
  circle: Circle,
  globe: Globe2,
};

function PlatformChip({ name, icon }) {
  const Icon = PLATFORM_ICONS[icon] || Globe2;
  return <span className="bd-platform-chip"><Icon aria-hidden="true" /><span>{name}</span></span>;
}

function DemoMediaCard({ demo }) {
  const { inspection, mediaType, quality, setQuality, availableQualities, startDownload } = demo;
  if (inspection.status !== 'ready' || !inspection.media) return null;
  const media = inspection.media;
  const MediaIcon = mediaType === 'video' ? FileVideo2 : FileAudio2;

  return <section className="bd-media-result" aria-label="Simulated media preview">
    <div className="bd-result-heading"><span><Check /> SIMULATED INSPECTION RESULT</span><small>Web demo only</small></div>
    <div className="bd-media-preview">
      <img src={media.thumbnail} alt="Illustrated sample media preview" />
      <span className="bd-duration"><Clock3 /> {media.duration}</span>
    </div>
    <div className="bd-media-title"><div><strong>{media.title}</strong><small>{media.creator} · {media.source}</small></div><MediaIcon /></div>
    <p>{media.description}</p>
    <label className="bd-quality-select"><span>DEMO {mediaType === 'video' ? 'VIDEO QUALITY' : 'AUDIO BITRATE'}</span>
      <select value={quality} onChange={(event) => setQuality(event.target.value)} aria-label="Choose simulated quality">
        {availableQualities.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
    </label>
    <button type="button" className="bd-gold-button" onClick={startDownload}><Download /> Simulate Save · {quality}<ChevronRight /></button>
    <small className="bd-simulation-note">Preview, quality, size, and saved file are simulated. No media service is contacted.</small>
  </section>;
}

function DownloaderHome({ demo }) {
  const { inputUrl, setInputUrl, mediaType, selectMediaType, pasteFromClipboard, useDemoLink, inspectLink, inspection } = demo;
  return <div className="bd-home-view">
    <div className="bd-promo-badge"><span /> PRIVATE · OBSIDIAN MEDIA SUITE</div>
    <h1>Save anything.<br /><span>Beautifully.</span></h1>
    <p className="bd-home-copy">A polished media-saving experience for links you choose. Inspect a sample and explore the interface.</p>
    <div className="bd-capability-note"><span>WEB DEMO</span><p>Native BO Downloader capabilities are shown here as a safe, local simulation.</p></div>

    <form className="bd-inspect-card" onSubmit={(event) => { event.preventDefault(); inspectLink(); }}>
      <label className="bd-url-field"><Link2 aria-hidden="true" /><input type="url" inputMode="url" value={inputUrl} onChange={(event) => setInputUrl(event.target.value)} placeholder="Paste a video or audio link..." aria-label="Video or audio URL" /></label>
      <div className="bd-type-row" aria-label="Choose media type">
        <button type="button" className={mediaType === 'video' ? 'is-selected' : ''} aria-pressed={mediaType === 'video'} onClick={() => selectMediaType('video')}><FileVideo2 /> Video</button>
        <button type="button" className={mediaType === 'audio' ? 'is-selected' : ''} aria-pressed={mediaType === 'audio'} onClick={() => selectMediaType('audio')}><FileAudio2 /> Music / MP3</button>
      </div>
      <div className="bd-form-actions">
        <button type="button" className="bd-quiet-button" onClick={pasteFromClipboard}><Clipboard /> Paste</button>
        <button type="submit" className="bd-gold-button" disabled={inspection.status === 'loading'}>
          {inspection.status === 'loading' ? <><LoaderCircle className="bd-spin" /> Inspecting</> : <><Link2 /> Inspect Link</>}
        </button>
      </div>
      <button type="button" className="bd-demo-link" onClick={useDemoLink}>Use Demo Link <ChevronRight /></button>
      {inspection.status === 'error' && <p className="bd-error" role="alert">{inspection.error}</p>}
      {inspection.status === 'loading' && <p className="bd-loading-copy" role="status">Preparing the local sample preview…</p>}
    </form>

    <DemoMediaCard demo={demo} />

    <section className="bd-platforms">
      <div className="bd-section-label"><span>SUPPORTED PLATFORMS</span><small>10+ sources</small></div>
      <div className="bd-platform-list">{BO_DOWNLOADER_PLATFORMS.map((platform) => <PlatformChip key={platform.name} {...platform} />)}</div>
    </section>

    <section className="bd-how-it-works">
      <div className="bd-section-label"><span>HOW IT WORKS</span><small>THREE SIMPLE STEPS</small></div>
      {[
        ['01', 'Copy a media link', 'Choose a link you already have.'],
        ['02', 'Inspect the preview', 'Review a simulated result and format.'],
        ['03', 'Save a demo file', 'Watch the local download simulation.'],
      ].map(([number, title, detail]) => <div className="bd-step" key={number}><b>{number}</b><div><strong>{title}</strong><small>{detail}</small></div><ChevronRight /></div>)}
    </section>
  </div>;
}

function DownloadCard({ item, demo }) {
  const active = item.status === 'active';
  const Icon = item.mediaType === 'video' ? FileVideo2 : FileAudio2;
  const statusText = item.status === 'active' ? 'SIMULATED DOWNLOAD' : item.status.toUpperCase();
  return <article className="bd-file-card">
    <div className="bd-file-main">
      <img src={item.thumbnail} alt="" />
      <div className="bd-file-details"><strong>{item.title}</strong><small>{item.fileName}</small><span><Icon /> {item.mediaType.toUpperCase()} · {item.quality} · {item.sizeLabel}</span></div>
      <button type="button" className="bd-icon-button" onClick={() => demo.removeDownload(item.id)} aria-label={`Delete ${item.title}`}><Trash2 /></button>
    </div>
    <div className="bd-progress-meta"><span>{statusText}</span><strong>{item.progress}%</strong></div>
    <div className="bd-progress-track" role="progressbar" aria-valuenow={item.progress} aria-valuemin="0" aria-valuemax="100" aria-label={`${item.title} simulated download progress`}><span style={{ width: `${item.progress}%` }} /></div>
    <div className="bd-download-footer">
      <span>{active ? `Demo speed · ${(2.4 + item.progress % 4).toFixed(1)} MB/s · about ${Math.max(1, Math.ceil((100 - item.progress) / 10))} sec` : item.status === 'completed' ? 'Demo file saved to Files' : item.status === 'paused' ? 'Progress held · resume any time' : 'Simulation stopped'}</span>
      <div>
        {active && <button type="button" onClick={() => demo.pauseDownload(item.id)} aria-label={`Pause ${item.title}`}><Pause /></button>}
        {item.status === 'paused' && <button type="button" onClick={() => demo.resumeDownload(item.id)} aria-label={`Resume ${item.title}`}><Play /></button>}
        {item.status === 'cancelled' && <button type="button" onClick={() => demo.retryDownload(item.id)} aria-label={`Retry ${item.title}`}><RotateCcw /></button>}
        {(active || item.status === 'paused') && <button type="button" onClick={() => demo.cancelDownload(item.id)} aria-label={`Cancel ${item.title}`}><X /></button>}
      </div>
    </div>
  </article>;
}

function FilesScreen({ demo }) {
  const activeCount = demo.downloads.filter((item) => item.status === 'active' || item.status === 'paused').length;
  const completedCount = demo.downloads.filter((item) => item.status === 'completed').length;
  return <div className="bd-subscreen">
    <div className="bd-screen-title"><div><span>YOUR LIBRARY</span><h2>Files</h2></div><span className="bd-storage-chip">DEMO STORAGE · {demo.downloads.length ? '1.2 / 5 GB' : '0.0 / 5 GB'}</span></div>
    <div className="bd-file-summary"><span><strong>{activeCount}</strong> In progress</span><span><strong>{completedCount}</strong> Completed</span></div>
    <div className="bd-files-heading"><span>DOWNLOAD HISTORY</span>{completedCount > 0 && <button type="button" onClick={demo.clearCompleted}>Clear completed</button>}</div>
    {demo.downloads.length === 0 ? <div className="bd-empty-state"><FolderDown /><strong>No demo files yet</strong><p>Inspect the sample link and start a simulated save to see it here.</p><button type="button" onClick={() => demo.setScreen('downloader')}>Back to Downloader <ChevronRight /></button></div>
      : <div className="bd-file-list">{demo.downloads.map((item) => <DownloadCard key={item.id} item={item} demo={demo} />)}</div>}
    <p className="bd-simulation-note">All file entries, sizes, speeds, and progress are local demonstration data.</p>
  </div>;
}

function SettingsScreen({ demo }) {
  return <div className="bd-subscreen">
    <div className="bd-screen-title"><div><span>PREFERENCES</span><h2>Settings</h2></div><Settings2 /></div>
    <section className="bd-settings-group"><h3>DEFAULT QUALITY</h3>
      <label className="bd-setting-row"><span><FileVideo2 /><span><strong>Video quality</strong><small>Applied to new demo inspections</small></span></span><select value={demo.preferences.videoQuality} onChange={(event) => demo.setPreference('videoQuality', event.target.value)}>{['1080p', '720p', '480p', '360p'].map((value) => <option key={value}>{value}</option>)}</select></label>
      <label className="bd-setting-row"><span><FileAudio2 /><span><strong>Audio quality</strong><small>Applied to new demo inspections</small></span></span><select value={demo.preferences.audioQuality} onChange={(event) => demo.setPreference('audioQuality', event.target.value)}>{['320 kbps', '192 kbps', '128 kbps'].map((value) => <option key={value}>{value}</option>)}</select></label>
    </section>
    <section className="bd-settings-group"><h3>DOWNLOAD PREFERENCES</h3>
      <label className="bd-setting-row"><span><Wifi /><span><strong>Wi-Fi only</strong><small>Demo preference; no network transfer occurs.</small></span></span><input type="checkbox" checked={demo.preferences.wifiOnly} onChange={(event) => demo.setPreference('wifiOnly', event.target.checked)} /></label>
    </section>
    <section className="bd-storage-card"><span>DEMO STORAGE</span><strong>{demo.downloads.length ? '1.2 GB' : '0 MB'} <small>used of 5 GB</small></strong><div><span style={{ width: demo.downloads.length ? '24%' : '2%' }} /></div><p>Example storage values only. This preview cannot access device storage.</p></section>
    <button type="button" className="bd-reset-button" onClick={demo.resetDemo}><RotateCcw /> Reset Demo</button>
  </div>;
}

export default function BoDownloaderDemo({ demo, expanded = false, onExpand }) {
  const screenIcon = { downloader: Download, files: FolderDown, settings: Settings2 };
  const TabIcon = screenIcon[demo.screen] || Download;
  return <div className="bd-phone-app" aria-label="BO Downloader interactive web demo">
    <div className="bd-status-bar"><span>9:41</span><span className="bd-status-icons"><span>● ●</span><Wifi /><span>▰</span><span>▰</span></span></div>
    <header className="bd-app-header">
      <span className="bd-app-logo" aria-hidden="true"><Download /></span>
      <div><strong>BO DOWNLOADER</strong><small>OBSIDIAN MEDIA SUITE</small></div>
      <button type="button" className="bd-header-expand" onClick={onExpand} aria-label={expanded ? 'Close expanded demo' : 'Expand demo'}>{expanded ? <X /> : <TabIcon />}</button>
    </header>
    <div className="bd-demo-storage"><span><span /> DEMO STORAGE</span><strong>{demo.downloads.length ? '1.2 GB' : '0 MB'} / 5 GB</strong></div>

    <main className="bd-scroll-area" key={demo.screen}>
      {demo.screen === 'downloader' && <DownloaderHome demo={demo} />}
      {demo.screen === 'files' && <FilesScreen demo={demo} />}
      {demo.screen === 'settings' && <SettingsScreen demo={demo} />}
    </main>

    <nav className="bd-bottom-nav" aria-label="BO Downloader demo navigation">
      {[['downloader', 'Downloader', Download], ['files', 'Files', FolderDown], ['settings', 'Settings', Settings2]].map(([id, label, Icon]) => <button key={id} type="button" className={demo.screen === id ? 'is-active' : ''} aria-current={demo.screen === id ? 'page' : undefined} onClick={() => demo.setScreen(id)}><Icon /><span>{label}</span></button>)}
    </nav>
    <div className="bd-gesture-bar" aria-hidden="true" />
  </div>;
}
