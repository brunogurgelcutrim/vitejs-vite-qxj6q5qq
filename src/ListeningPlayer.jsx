import React, { useEffect, useMemo, useRef, useState } from "react";

// Listening player with waveform, sentence pause markers and shadowing mode.
// Audio comes from the existing TTS cache via loadAudio (no extra tokens).

const fmt = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};

export const splitSentences = (script) => {
  const parts = String(script || "").match(/[^.!?]+[.!?]+["'”’)]?|\S[^.!?]*$/g) || [];
  return parts.map((p) => p.trim()).filter(Boolean);
};

// Decode audio -> waveform peaks + natural silence gaps between sentences.
export const analyzeAudio = async (url, sentences) => {
  const resp = await fetch(url);
  const buf = await resp.arrayBuffer();
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  try {
    const decoded = await ctx.decodeAudioData(buf);
    const data = decoded.getChannelData(0);
    const duration = decoded.duration;
    const BARS = 110;
    const peaks = [];
    const per = Math.floor(data.length / BARS) || 1;
    let maxPeak = 0.0001;
    for (let i = 0; i < BARS; i++) {
      let peak = 0;
      const start = i * per;
      const step = Math.max(1, Math.floor(per / 200));
      for (let j = start; j < Math.min(start + per, data.length); j += step) {
        const v = Math.abs(data[j]);
        if (v > peak) peak = v;
      }
      peaks.push(peak);
      if (peak > maxPeak) maxPeak = peak;
    }
    const normPeaks = peaks.map((p) => Math.max(0.06, p / maxPeak));

    // Silence runs (>=160ms below threshold) = natural sentence pauses.
    const frame = Math.floor(decoded.sampleRate * 0.02);
    const threshold = maxPeak * 0.09;
    const silences = [];
    let runStart = -1;
    for (let i = 0; i * frame < data.length; i++) {
      let rms = 0;
      const start = i * frame;
      const step = Math.max(1, Math.floor(frame / 100));
      let count = 0;
      for (let j = start; j < Math.min(start + frame, data.length); j += step) {
        rms += data[j] * data[j];
        count++;
      }
      rms = Math.sqrt(rms / Math.max(1, count));
      if (rms < threshold) {
        if (runStart < 0) runStart = i;
      } else if (runStart >= 0) {
        const t0 = (runStart * frame) / decoded.sampleRate;
        const t1 = (i * frame) / decoded.sampleRate;
        if (t1 - t0 >= 0.16 && t0 > 0.25 && t1 < duration - 0.15) {
          silences.push({ start: t0, end: t1, center: (t0 + t1) / 2 });
        }
        runStart = -1;
      }
    }

    // Map each sentence boundary to the nearest real pause (fallback: text proportion).
    const totalChars = sentences.reduce((a, s) => a + s.length, 0) || 1;
    const boundaries = [0];
    let chars = 0;
    for (let i = 0; i < sentences.length - 1; i++) {
      chars += sentences[i].length;
      const expected = (chars / totalChars) * duration;
      let best = null;
      for (const s of silences) {
        if (!best || Math.abs(s.center - expected) < Math.abs(best.center - expected)) best = s;
      }
      let t = best && Math.abs(best.center - expected) < duration * 0.12 ? best.end : expected;
      t = Math.max(t, boundaries[boundaries.length - 1] + 0.35);
      t = Math.min(t, duration - 0.2);
      boundaries.push(t);
    }
    boundaries.push(duration);
    return { peaks: normPeaks, boundaries, duration };
  } finally {
    try { ctx.close(); } catch (e) {}
  }
};

export default function ListeningPlayer({ script, loadAudio }) {
  const sentences = useMemo(() => splitSentences(script), [script]);
  const audioRef = useRef(null);
  const urlRef = useRef(null);
  const shadowEndRef = useRef(null);
  const loadPromiseRef = useRef(null);
  const mountedRef = useRef(true);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [errorMsg, setErrorMsg] = useState("");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [peaks, setPeaks] = useState([]);
  const [boundaries, setBoundaries] = useState([]);
  const [shadow, setShadow] = useState(false);
  const [rate, setRate] = useState(1);

  const sentenceIdx = useMemo(() => {
    if (!boundaries.length) return 0;
    let idx = 0;
    for (let i = 0; i < boundaries.length - 1; i++) {
      if (time >= boundaries[i]) idx = i;
    }
    return Math.min(idx, sentences.length - 1);
  }, [time, boundaries, sentences.length]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const ensureLoaded = () => {
    if (urlRef.current && audioRef.current) return Promise.resolve(true);
    // Concurrent taps (Play + sentence + waveform) share ONE load:
    // parallel loads created orphan Audio objects that kept playing
    // with no way to pause them, and duplicated TTS generation.
    if (loadPromiseRef.current) return loadPromiseRef.current;
    loadPromiseRef.current = loadAudioOnce().finally(() => { loadPromiseRef.current = null; });
    return loadPromiseRef.current;
  };
  const loadAudioOnce = async () => {
    setStatus("loading");
    setErrorMsg("");
    try {
      const { url, error } = await loadAudio();
      if (!mountedRef.current) return false;
      if (!url) throw new Error(error || "Could not load audio.");
      urlRef.current = url;
      const audio = new Audio(url);
      audio.preload = "auto";
      audio.playbackRate = rate;
      audio.ontimeupdate = () => {
        setTime(audio.currentTime);
        if (shadowEndRef.current !== null && audio.currentTime >= shadowEndRef.current - 0.04) {
          audio.pause();
          shadowEndRef.current = null;
        }
      };
      audio.onplay = () => setPlaying(true);
      audio.onpause = () => setPlaying(false);
      audio.onended = () => { setPlaying(false); shadowEndRef.current = null; };
      audioRef.current = audio;
      try {
        const analysis = await analyzeAudio(url, sentences);
        setPeaks(analysis.peaks);
        setBoundaries(analysis.boundaries);
        setDuration(analysis.duration);
      } catch (e) {
        // Waveform analysis is decoration: if decoding fails the audio
        // itself must still play (duration from metadata), never stick
        // on "error" with a cached URL that blocks every retry.
        await new Promise((resolve) => {
          if (isFinite(audio.duration) && audio.duration > 0) return resolve();
          audio.onloadedmetadata = () => resolve();
          setTimeout(resolve, 1500);
        });
        if (isFinite(audio.duration)) setDuration(audio.duration);
      }
      setErrorMsg("");
      setStatus("ready");
      return true;
    } catch (e) {
      setStatus("error");
      setErrorMsg("Could not load the audio. Tap play to try again.");
      return false;
    }
  };

  const playFrom = async (t, stopAt = null) => {
    if (!(await ensureLoaded()) || !mountedRef.current) return;
    const audio = audioRef.current;
    audio.playbackRate = rate;
    audio.currentTime = Math.max(0, Math.min(t, (duration || audio.duration || t) - 0.05));
    shadowEndRef.current = stopAt;
    audio.play().catch(() => setErrorMsg("Browser blocked playback — tap play again."));
  };

  const togglePlay = async () => {
    if (playing && audioRef.current) {
      audioRef.current.pause();
      shadowEndRef.current = null;
      return;
    }
    if (shadow && boundaries.length) {
      await playFrom(boundaries[sentenceIdx] || 0, boundaries[sentenceIdx + 1] ?? null);
    } else {
      await playFrom(time >= duration - 0.1 && duration ? 0 : time);
    }
  };

  const seekBy = async (delta) => {
    if (!(await ensureLoaded())) return;
    const audio = audioRef.current;
    shadowEndRef.current = null;
    audio.currentTime = Math.max(0, Math.min(audio.currentTime + delta, (duration || audio.duration) - 0.05));
    setTime(audio.currentTime);
  };

  const playSentence = async (idx) => {
    if (!(await ensureLoaded())) return;
    const start = boundaries[idx] || 0;
    const end = boundaries[idx + 1] ?? null;
    await playFrom(start, shadow ? end : null);
  };

  const cycleRate = () => {
    const next = rate === 1 ? 0.8 : rate === 0.8 ? 0.65 : 1;
    setRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const onWaveClick = async (e) => {
    if (!(await ensureLoaded())) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    shadowEndRef.current = null;
    const audio = audioRef.current;
    audio.currentTime = ratio * (duration || audio.duration || 0);
    setTime(audio.currentTime);
  };

  const progress = duration ? time / duration : 0;
  const btn = "inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold transition-colors";
  const ghost = `${btn} bg-white/10 text-white hover:bg-white/20`;

  return (
    <div className="rounded-3xl bg-[#0E234B] text-white p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#FFC72C] uppercase tracking-wide">
          🎧 Listening Player {status === "ready" && duration ? `· ${fmt(duration)}` : ""}
        </p>
        <button
          type="button"
          onClick={() => { setShadow((v) => !v); shadowEndRef.current = null; }}
          className={`${btn} ${shadow ? "bg-[#FFC72C] text-[#0E234B]" : "bg-white/10 text-white hover:bg-white/20"}`}
          aria-pressed={shadow}
        >
          🗣️ Shadowing {shadow ? "ON" : "OFF"}
        </button>
      </div>

      {/* Waveform with sentence pause markers */}
      <div
        className="relative h-20 sm:h-24 rounded-2xl bg-white/5 px-2 cursor-pointer select-none touch-manipulation"
        onClick={onWaveClick}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); seekBy(5); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); seekBy(-5); }
          else if (e.key === "Home") { e.preventDefault(); playFrom(0); }
        }}
        role="slider"
        aria-label="Seek in listening audio"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
      >
        {peaks.length ? (
          <div className="absolute inset-x-2 inset-y-2 flex items-center gap-[2px]">
            {peaks.map((p, i) => (
              <div
                key={i}
                className={`flex-1 rounded-full ${i / peaks.length <= progress ? "bg-[#FFC72C]" : "bg-white/35"}`}
                style={{ height: `${Math.round(p * 100)}%` }}
              />
            ))}
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white/70 px-4 text-center">
            {status === "loading"
              ? "Loading audio…"
              : "Tap ▶ Play — the sound wave will show the natural pauses between sentences."}
          </div>
        )}
        {duration > 0 &&
          boundaries.slice(1, -1).map((b, i) => (
            <div
              key={i}
              className="absolute top-1 bottom-1 w-[2px] bg-white/80 rounded"
              style={{ left: `calc(${(b / duration) * 100}% )` }}
              title={`Pause after sentence ${i + 1}`}
            />
          ))}
        {duration > 0 && (
          <div
            className="absolute top-0 bottom-0 w-[3px] bg-rose-400 rounded"
            style={{ left: `calc(${progress * 100}% )` }}
          />
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] font-bold text-white/80">
        <span>{fmt(time)}</span>
        <span>
          {boundaries.length
            ? `Sentence ${sentenceIdx + 1} of ${sentences.length} · white lines = pauses`
            : `${sentences.length} sentences`}
        </span>
        <span>{fmt(duration)}</span>
      </div>

      {/* Transport controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" className={ghost} onClick={() => playSentence(Math.max(0, sentenceIdx - 1))} aria-label="Previous sentence">⏮</button>
        <button type="button" className={ghost} onClick={() => seekBy(-5)} aria-label="Back 5 seconds">↩ 5s</button>
        <button
          type="button"
          onClick={togglePlay}
          disabled={status === "loading"}
          className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-2xl bg-[#FFC72C] text-[#0E234B] text-sm font-black disabled:opacity-70"
          aria-label={playing ? "Pause" : "Play"}
        >
          {status === "loading" ? "Loading…" : playing ? "⏸ Pause" : "▶ Play"}
        </button>
        <button type="button" className={ghost} onClick={() => seekBy(5)} aria-label="Forward 5 seconds">5s ↪</button>
        <button type="button" className={ghost} onClick={() => playSentence(Math.min(sentences.length - 1, sentenceIdx + 1))} aria-label="Next sentence">⏭</button>
        <button type="button" className={ghost} onClick={() => playSentence(sentenceIdx)} aria-label="Repeat sentence">🔁 Sentence</button>
        <button type="button" className={ghost} onClick={cycleRate} aria-label="Playback speed">{rate}x</button>
      </div>

      {shadow && (
        <p className="text-[11px] font-bold text-[#FFC72C] text-center">
          Shadowing: listen to one sentence, it pauses at the white line — repeat it out loud, then tap ⏭.
        </p>
      )}
      {errorMsg && <p className="text-xs font-bold text-rose-300 text-center">{errorMsg}</p>}

      {/* Sentence list: tap to hear that sentence */}
      <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
        {sentences.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => playSentence(i)}
            className={`w-full text-left text-xs sm:text-[13px] leading-snug px-3 py-2 rounded-xl font-semibold transition-colors ${
              i === sentenceIdx && boundaries.length
                ? "bg-[#FFC72C] text-[#0E234B]"
                : "bg-white/5 text-white/85 hover:bg-white/10"
            }`}
          >
            <span className="font-black opacity-70 mr-1.5">{i + 1}.</span>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
