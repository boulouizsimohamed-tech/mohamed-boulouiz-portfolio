import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BO_DOWNLOADER_AUDIO_QUALITIES,
  BO_DOWNLOADER_DEMO_MEDIA,
  BO_DOWNLOADER_DEMO_URL,
  BO_DOWNLOADER_VIDEO_QUALITIES,
} from '../data/boDownloaderDemoData';

const initialPreferences = {
  videoQuality: '1080p',
  audioQuality: '320 kbps',
  wifiOnly: false,
};

export default function useBoDownloaderDemo() {
  const [screen, setScreen] = useState('downloader');
  const [inputUrl, setInputUrl] = useState('');
  const [mediaType, setMediaType] = useState('video');
  const [inspection, setInspection] = useState({ status: 'idle', error: '', media: null });
  const [quality, setQuality] = useState('1080p');
  const [downloads, setDownloads] = useState([]);
  const [preferences, setPreferences] = useState(initialPreferences);
  const inspectionTimer = useRef(null);
  const hasActiveDownloads = downloads.some((download) => download.status === 'active');

  useEffect(() => {
    if (!hasActiveDownloads) return undefined;
    const timer = window.setInterval(() => {
      setDownloads((items) => items.map((item) => {
        if (item.status !== 'active') return item;
        const progress = Math.min(100, item.progress + 5);
        return { ...item, progress, status: progress === 100 ? 'completed' : 'active' };
      }));
    }, 500);
    return () => window.clearInterval(timer);
  }, [hasActiveDownloads]);

  useEffect(() => () => window.clearTimeout(inspectionTimer.current), []);

  const inspectLink = useCallback(() => {
    window.clearTimeout(inspectionTimer.current);
    let parsed;
    try {
      parsed = new URL(inputUrl.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Unsupported protocol');
    } catch {
      setInspection({ status: 'error', error: 'Enter a valid http or https media link.', media: null });
      return;
    }

    setInspection({ status: 'loading', error: '', media: null });
    inspectionTimer.current = window.setTimeout(() => {
      setInspection({ status: 'ready', error: '', media: { ...BO_DOWNLOADER_DEMO_MEDIA, source: parsed.hostname } });
      setQuality(mediaType === 'video' ? preferences.videoQuality : preferences.audioQuality);
    }, 850);
  }, [inputUrl, mediaType, preferences.audioQuality, preferences.videoQuality]);

  const pasteFromClipboard = useCallback(async () => {
    try {
      const value = await navigator.clipboard.readText();
      if (value.trim()) setInputUrl(value.trim());
    } catch {
      setInspection({ status: 'error', error: 'Clipboard access is unavailable. Paste into the field instead.', media: null });
    }
  }, []);

  const useDemoLink = useCallback(() => {
    setInputUrl(BO_DOWNLOADER_DEMO_URL);
    setInspection({ status: 'idle', error: '', media: null });
  }, []);

  const selectMediaType = useCallback((type) => {
    setMediaType(type);
    setQuality(type === 'video' ? preferences.videoQuality : preferences.audioQuality);
    setInspection((current) => current.status === 'ready' ? { ...current, media: null, status: 'idle' } : current);
  }, [preferences.audioQuality, preferences.videoQuality]);

  const startDownload = useCallback(() => {
    if (inspection.status !== 'ready' || !inspection.media) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const extension = mediaType === 'video' ? 'mp4' : 'mp3';
    setDownloads((items) => [{
      id,
      title: inspection.media.title,
      fileName: `${inspection.media.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${extension}`,
      thumbnail: inspection.media.thumbnail,
      mediaType,
      quality,
      progress: 0,
      status: 'active',
      sizeLabel: mediaType === 'video' ? 'Demo size · 18.4 MB' : 'Demo size · 4.2 MB',
    }, ...items]);
    setScreen('files');
  }, [inspection, mediaType, quality]);

  const updateDownload = useCallback((id, updater) => {
    setDownloads((items) => items.map((item) => item.id === id ? updater(item) : item));
  }, []);

  const pauseDownload = useCallback((id) => updateDownload(id, (item) => item.status === 'active' ? { ...item, status: 'paused' } : item), [updateDownload]);
  const resumeDownload = useCallback((id) => updateDownload(id, (item) => item.status === 'paused' ? { ...item, status: 'active' } : item), [updateDownload]);
  const cancelDownload = useCallback((id) => updateDownload(id, (item) => item.status === 'active' || item.status === 'paused' ? { ...item, status: 'cancelled' } : item), [updateDownload]);
  const retryDownload = useCallback((id) => updateDownload(id, (item) => ({ ...item, status: 'active', progress: 0 })), [updateDownload]);
  const removeDownload = useCallback((id) => setDownloads((items) => items.filter((item) => item.id !== id)), []);
  const clearCompleted = useCallback(() => setDownloads((items) => items.filter((item) => item.status !== 'completed')), []);

  const setPreference = useCallback((key, value) => setPreferences((current) => ({ ...current, [key]: value })), []);
  const resetDemo = useCallback(() => {
    window.clearTimeout(inspectionTimer.current);
    setScreen('downloader');
    setInputUrl('');
    setMediaType('video');
    setInspection({ status: 'idle', error: '', media: null });
    setQuality('1080p');
    setDownloads([]);
    setPreferences(initialPreferences);
  }, []);

  return {
    screen, setScreen, inputUrl, setInputUrl, mediaType, selectMediaType,
    inspection, inspectLink, pasteFromClipboard, useDemoLink, quality, setQuality,
    downloads, startDownload, pauseDownload, resumeDownload, cancelDownload,
    retryDownload, removeDownload, clearCompleted, preferences, setPreference, resetDemo,
    availableQualities: mediaType === 'video' ? BO_DOWNLOADER_VIDEO_QUALITIES : BO_DOWNLOADER_AUDIO_QUALITIES,
  };
}
