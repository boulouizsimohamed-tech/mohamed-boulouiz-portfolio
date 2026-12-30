import { useCallback, useEffect, useRef, useState } from 'react';
import { BO_MUSIC_DEMO_TRACKS } from '../data/boMusicDemoData';

const EQ_SETTINGS = {
  Normal: [0, 0, 0, 0],
  'Bass Boost': [7, 3, 0, 1],
  Vocal: [-2, 3, 4, 1],
  Rock: [4, -1, 3, 4],
};

export default function useBoMusicDemoAudio() {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.68);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off');
  const [eqPreset, setEqPreset] = useState('Normal');
  const [customEq, setCustomEq] = useState([0, 0, 0, 0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const sourceRef = useRef(null);
  const filtersRef = useRef([]);
  const pendingPlayRef = useRef(false);
  const playRef = useRef(null);
  const repeatRef = useRef(repeatMode);
  const shuffleRef = useRef(shuffle);
  const trackIndexRef = useRef(trackIndex);
  const lastVolumeRef = useRef(volume);
  const track = BO_MUSIC_DEMO_TRACKS[trackIndex];

  repeatRef.current = repeatMode;
  shuffleRef.current = shuffle;
  trackIndexRef.current = trackIndex;

  const startAudioGraph = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass && !audioContextRef.current) {
      try {
        const context = new AudioContextClass();
        const source = context.createMediaElementSource(audio);
        const frequencies = [120, 350, 2500, 7000];
        const types = ['lowshelf', 'peaking', 'peaking', 'highshelf'];
        const filters = frequencies.map((frequency, index) => {
          const filter = context.createBiquadFilter();
          filter.type = types[index];
          filter.frequency.value = frequency;
          filter.Q.value = index === 0 || index === 3 ? 0.7 : 0.9;
          return filter;
        });
        const gains = eqPreset === 'Custom' ? customEq : EQ_SETTINGS[eqPreset] || EQ_SETTINGS.Normal;
        filters.forEach((filter, index) => { filter.gain.value = gains[index]; });
        source.connect(filters[0]);
        filters.forEach((filter, index) => filter.connect(filters[index + 1] || context.destination));
        audioContextRef.current = context;
        sourceRef.current = source;
        filtersRef.current = filters;
      } catch {
        setError('Audio processing is unavailable in this browser. Standard playback can still be used.');
      }
    }
    if (audioContextRef.current?.state === 'suspended') await audioContextRef.current.resume();
  }, [eqPreset, customEq]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (!audio.getAttribute('src')) {
        setIsLoading(true);
        audio.src = BO_MUSIC_DEMO_TRACKS[trackIndexRef.current].audio;
      }
      await startAudioGraph();
      await audio.play();
      setError('');
    } catch {
      setIsLoading(false);
      setIsPlaying(false);
      setError('Playback could not start. Tap play again or check the browser audio settings.');
    }
  }, [startAudioGraph]);
  playRef.current = play;

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = volume;
    audioRef.current = audio;
    const onLoaded = () => { setDuration(Number.isFinite(audio.duration) ? audio.duration : 0); setIsLoading(false); setError(''); };
    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => {
      setIsLoading(false);
      if (pendingPlayRef.current) {
        pendingPlayRef.current = false;
        playRef.current?.();
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => { setIsLoading(false); setError('This demo audio could not be loaded. Try selecting another track.'); };
    const onEnded = () => {
      if (repeatRef.current === 'one') { audio.currentTime = 0; playRef.current?.(); return; }
      const current = trackIndexRef.current;
      if (shuffleRef.current || repeatRef.current === 'all') {
        let next = current;
        while (BO_MUSIC_DEMO_TRACKS.length > 1 && next === current) next = Math.floor(Math.random() * BO_MUSIC_DEMO_TRACKS.length);
        setTrackIndex(next);
        pendingPlayRef.current = true;
      } else {
        setIsPlaying(false);
      }
    };
    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') audioContextRef.current.close();
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    if (pendingPlayRef.current) {
      audio.src = BO_MUSIC_DEMO_TRACKS[trackIndex].audio;
      audio.load();
      setIsLoading(true);
    } else {
      audio.removeAttribute('src');
      setIsLoading(false);
    }
    setCurrentTime(0);
    setDuration(0);
    setError('');
  }, [trackIndex]);

  useEffect(() => {
    filtersRef.current.forEach((filter, index) => {
      const gains = eqPreset === 'Custom' ? customEq : EQ_SETTINGS[eqPreset] || EQ_SETTINGS.Normal;
      filter.gain.setTargetAtTime(gains[index], audioContextRef.current?.currentTime || 0, 0.04);
    });
  }, [eqPreset, customEq]);

  const togglePlay = useCallback(() => {
    if (audioRef.current?.paused) play();
    else audioRef.current?.pause();
  }, [play]);
  const pause = useCallback(() => audioRef.current?.pause(), []);

  const selectTrack = useCallback((nextIndex) => {
    const next = (nextIndex + BO_MUSIC_DEMO_TRACKS.length) % BO_MUSIC_DEMO_TRACKS.length;
    pendingPlayRef.current = Boolean(isPlaying);
    setTrackIndex(next);
  }, [isPlaying]);

  const next = useCallback(() => {
    let index = trackIndex + 1;
    if (shuffle) {
      do { index = Math.floor(Math.random() * BO_MUSIC_DEMO_TRACKS.length); } while (BO_MUSIC_DEMO_TRACKS.length > 1 && index === trackIndex);
    }
    selectTrack(index);
  }, [trackIndex, shuffle, selectTrack]);
  const previous = useCallback(() => {
    if (currentTime > 3) { if (audioRef.current) audioRef.current.currentTime = 0; return; }
    selectTrack(trackIndex - 1);
  }, [currentTime, trackIndex, selectTrack]);

  const setVolume = useCallback((value) => {
    const nextVolume = Math.min(1, Math.max(0, Number(value)));
    setVolumeState(nextVolume);
    lastVolumeRef.current = nextVolume || lastVolumeRef.current;
    setIsMuted(nextVolume === 0);
    if (audioRef.current) audioRef.current.volume = nextVolume;
  }, []);
  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    const nextVolume = nextMuted ? 0 : lastVolumeRef.current || 0.68;
    setVolumeState(nextVolume);
    if (audioRef.current) audioRef.current.volume = nextVolume;
  }, [isMuted]);
  const seek = useCallback((time) => {
    if (!audioRef.current || !Number.isFinite(duration)) return;
    audioRef.current.currentTime = Math.max(0, Math.min(duration, time));
  }, [duration]);
  const cycleRepeat = useCallback(() => setRepeatMode((mode) => mode === 'off' ? 'all' : mode === 'all' ? 'one' : 'off'), []);

  return {
    track, trackIndex, tracks: BO_MUSIC_DEMO_TRACKS, isPlaying, currentTime, duration,
    volume, isMuted, shuffle, repeatMode, eqPreset, setEqPreset, customEq, setCustomEq,
    isLoading, error, togglePlay, play, pause,
    selectTrack, next, previous, setVolume, toggleMute, seek, toggleShuffle: () => setShuffle((value) => !value), cycleRepeat,
  };
}
