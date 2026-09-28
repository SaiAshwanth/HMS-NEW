/**
 * InteractiveAnatomy.jsx — Webpage-Matching Theme
 * Styled to seamlessly harmonize with the patient portal's light aesthetic,
 * using 'Plus Jakarta Sans', crisp white cards, and teal (#0D9488) accents.
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, FastForward, Gauge, Volume2, VolumeX, Scan, Zap } from 'lucide-react';
import BodyMapModule from './BodyMapModule';

const ff     = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

const PRIMARY      = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const CYAN         = '#0891B2';
const ROSE         = '#E11D48';
const AMBER        = '#D97706';
const GREEN        = '#059669';

// Animated subtle scan line across the video viewport
const ScanLine = () => (
  <motion.div
    animate={{ top: ['-4%', '104%'] }}
    transition={{ duration: 3.2, repeat: Infinity, ease: 'linear', repeatDelay: 1.2 }}
    style={{
      position: 'absolute', left: 0, right: 0, height: 3, zIndex: 8, pointerEvents: 'none',
      background: `linear-gradient(180deg, transparent, ${PRIMARY}60, ${PRIMARY}CC, ${PRIMARY}60, transparent)`,
      filter: `blur(1px) drop-shadow(0 0 6px ${PRIMARY})`,
    }}
  />
);

export const InteractiveAnatomy = ({ onBookAppointment, onSubmit }) => {
  const videoRef = useRef(null);
  const [isPlaying,     setIsPlaying]     = useState(true);
  const [isMuted,       setIsMuted]       = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [currentTime,   setCurrentTime]   = useState(0);
  const [duration,      setDuration]      = useState(402);
  const [scanActive,    setScanActive]    = useState(false);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleFastForward = () => {
    if (!videoRef.current) return;
    const t = Math.min(videoRef.current.duration || 402, videoRef.current.currentTime + 10);
    videoRef.current.currentTime = t;
    setCurrentTime(t);
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2, 0.75];
    const next   = speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
    setPlaybackSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const handleSeek = (e) => {
    const t = parseFloat(e.target.value);
    setCurrentTime(t);
    if (videoRef.current) videoRef.current.currentTime = t;
  };

  const fmt = (sec) => {
    if (isNaN(sec)) return '0:00';
    return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  };

  return (
    <div style={{ fontFamily: ff, width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
      <style>{`
        .anatomy-split-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          align-items: start;
          width: 100%;
          box-sizing: border-box;
        }
        @media (min-width: 960px) {
          .anatomy-split-grid {
            grid-template-columns: minmax(300px, 1fr) minmax(340px, 1.2fr);
          }
        }
        .anatomy-video-card, .anatomy-body-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 12px 14px;
          box-sizing: border-box;
          width: 100%;
          box-shadow: 0 1px 3px rgba(15,23,42,0.04), 0 4px 16px rgba(15,23,42,0.02);
          position: relative;
        }
        .anatomy-video-card {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .anatomy-body-card {
          padding: 12px 14px;
        }
        .anatomy-ctrl-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 8px;
          font-family: ${ff};
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
          border: 1px solid transparent;
        }
        .anatomy-ctrl-primary {
          background: ${PRIMARY};
          color: #FFFFFF;
          border-color: ${PRIMARY_DARK};
          box-shadow: 0 2px 6px ${PRIMARY}30;
        }
        .anatomy-ctrl-primary:hover {
          background: ${PRIMARY_DARK};
        }
        .anatomy-ctrl-ghost {
          background: #F1F5F9;
          color: #475569;
          border-color: #E2E8F0;
        }
        .anatomy-ctrl-ghost:hover {
          background: #E2E8F0;
          color: #1E293B;
        }
      `}</style>

      {/* ── Module Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              background: `${PRIMARY}12`, border: `1.5px solid ${PRIMARY}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Scan size={16} color={PRIMARY} />
          </motion.div>
          <div>
            <div style={{ fontSize: 9.5, fontFamily: ff, fontWeight: 700, color: PRIMARY, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              Lunar Health · 3D Anatomy Explorer
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              Interactive Human Body &amp; Symptom Mapper
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => setScanActive(v => !v)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '6px 13px', borderRadius: 20,
              background: scanActive ? `${PRIMARY}15` : '#F1F5F9',
              border: `1.5px solid ${scanActive ? PRIMARY + '60' : '#E2E8F0'}`,
              color: scanActive ? PRIMARY_DARK : '#64748B',
              fontSize: 10, fontFamily: ff, fontWeight: 700,
              cursor: 'pointer', letterSpacing: '0.04em',
              transition: 'all 0.15s ease',
            }}
          >
            <motion.div
              animate={scanActive ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
              transition={{ duration: 1, repeat: Infinity }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: scanActive ? PRIMARY : '#94A3B8' }}
            />
            {scanActive ? 'Scan Active' : 'Scan Mode'}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={onBookAppointment}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20,
              background: `linear-gradient(135deg, ${PRIMARY}, ${PRIMARY_DARK})`,
              border: 'none', color: '#FFFFFF', fontSize: 10, fontFamily: ff, fontWeight: 700,
              cursor: 'pointer', letterSpacing: '0.04em',
              boxShadow: `0 3px 10px ${PRIMARY}40`,
            }}
          >
            <Zap size={12} /> Book Specialist
          </motion.button>
        </div>
      </motion.div>

      {/* ── Main Split Grid ── */}
      <div className="anatomy-split-grid">

        {/* ══ LEFT: 3D Video Explorer ══ */}
        <motion.div
          className="anatomy-video-card"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 9, fontFamily: ff, fontWeight: 700, color: PRIMARY, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 2 }}>
                3D Visual Atlas
              </div>
              <h3 style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.01em' }}>
                Full Body Musculoskeletal Anatomy
              </h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 20, background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: GREEN }} />
              <span style={{ fontSize: 9, fontFamily: ff, color: '#065F46', fontWeight: 700 }}>LIVE VIEW</span>
            </div>
          </div>

          {/* Video container */}
          <div style={{ position: 'relative', width: '100%', borderRadius: 12, overflow: 'hidden', background: '#0F172A', border: '1px solid #E2E8F0', boxShadow: '0 2px 10px rgba(15,23,42,0.12)' }}>
            <AnimatePresence>{scanActive && <ScanLine key="sl" />}</AnimatePresence>

            <video
              ref={videoRef}
              src="/assets/human_body_video.mp4"
              poster="/assets/human_body_poster.jpg"
              autoPlay loop muted={isMuted} playsInline
              onTimeUpdate={() => {
                if (videoRef.current) {
                  setCurrentTime(videoRef.current.currentTime);
                  setDuration(videoRef.current.duration || 402);
                }
              }}
              style={{ width: '100%', aspectRatio: '16/9', maxHeight: 190, objectFit: 'cover', display: 'block' }}
            />

            {/* Top info badge */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '6px 10px', display: 'flex', justifyContent: 'space-between', background: 'linear-gradient(180deg, rgba(15,23,42,0.7) 0%, transparent 100%)', pointerEvents: 'none' }}>
              <div style={{ fontFamily: ff, fontSize: 8.5, color: '#F1F5F9', fontWeight: 700, letterSpacing: '0.06em' }}>
                SYS · LUNA-MED-3D
              </div>
              <div style={{ fontFamily: ff, fontSize: 8.5, color: '#CBD5E1', fontWeight: 600 }}>
                {fmt(currentTime)} / {fmt(duration)}
              </div>
            </div>
          </div>

          {/* Seekbar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 2px' }}>
            <span style={{ fontSize: 9.5, fontFamily: ff, color: PRIMARY, fontWeight: 700, minWidth: 28 }}>
              {fmt(currentTime)}
            </span>
            <div style={{ flex: 1, position: 'relative', height: 12, display: 'flex', alignItems: 'center' }}>
              <div style={{ position: 'absolute', left: 0, right: 0, height: 4, borderRadius: 2, background: '#E2E8F0' }} />
              <div style={{ position: 'absolute', left: 0, height: 4, borderRadius: 2, width: `${((currentTime / (duration || 1)) * 100).toFixed(1)}%`, background: `linear-gradient(90deg, ${PRIMARY}, ${CYAN})` }} />
              <input
                type="range"
                min={0}
                max={duration || 402}
                step={0.5}
                value={currentTime}
                onChange={handleSeek}
                style={{ position: 'absolute', left: 0, right: 0, width: '100%', opacity: 0, height: '100%', cursor: 'pointer' }}
                aria-label="Seek Video"
              />
            </div>
            <span style={{ fontSize: 9.5, fontFamily: ff, color: '#94A3B8', fontWeight: 600, minWidth: 28 }}>
              {fmt(duration)}
            </span>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid #F1F5F9', flexWrap: 'wrap', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button className="anatomy-ctrl-btn anatomy-ctrl-primary" onClick={togglePlay}>
                {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button className="anatomy-ctrl-btn anatomy-ctrl-ghost" onClick={handleFastForward}>
                <FastForward size={12} color={PRIMARY} /> +10s
              </button>
              <button className="anatomy-ctrl-btn anatomy-ctrl-ghost" onClick={cycleSpeed}>
                <Gauge size={12} color={PRIMARY} /> {playbackSpeed}×
              </button>
            </div>
            <button
              className="anatomy-ctrl-btn"
              onClick={toggleMute}
              style={{
                background: isMuted ? '#F1F5F9' : `${PRIMARY}15`,
                color: isMuted ? '#64748B' : PRIMARY_DARK,
                border: `1px solid ${isMuted ? '#E2E8F0' : PRIMARY + '40'}`,
              }}
            >
              {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
              {isMuted ? 'Muted' : 'Sound'}
            </button>
          </div>

          {/* Live Vitals Preview Strip (Harmonized light cards) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, paddingTop: 6, borderTop: '1px solid #F1F5F9' }}>
            {[
              { label: 'HR',   value: 72,       unit: 'bpm',  color: ROSE,  bg: '#FFF1F2', border: '#FECDD3' },
              { label: 'SpO₂', value: 98,       unit: '%',    color: GREEN, bg: '#ECFDF5', border: '#A7F3D0' },
              { label: 'BP',   value: '120/80', unit: 'mmHg', color: PRIMARY, bg: '#F0FDFA', border: '#99F6E4' },
              { label: 'TEMP', value: '36.6',   unit: '°C',   color: AMBER, bg: '#FFFBEB', border: '#FDE68A' },
            ].map(v => (
              <motion.div
                key={v.label}
                whileHover={{ y: -2 }}
                style={{
                  background: v.bg,
                  border: `1px solid ${v.border}`,
                  borderRadius: 10,
                  padding: '5px 6px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 7.5, fontFamily: ff, color: '#64748B', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  {v.label}
                </div>
                <div style={{ fontSize: 12, fontFamily: ff, fontWeight: 800, color: v.color, lineHeight: 1.2, margin: '2px 0 1px' }}>
                  {v.value}
                </div>
                <div style={{ fontSize: 7, fontFamily: ff, color: '#94A3B8', fontWeight: 600 }}>
                  {v.unit}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ══ RIGHT: Interactive Body Map ══ */}
        <motion.div
          className="anatomy-body-card"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <BodyMapModule onSubmit={onSubmit} onBookAppointment={onBookAppointment} />
        </motion.div>

      </div>
    </div>
  );
};

export default InteractiveAnatomy;
