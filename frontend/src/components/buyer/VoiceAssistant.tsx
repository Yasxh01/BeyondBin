'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCheck, Mic, Pause, Play, Volume2 } from 'lucide-react';

interface VoiceClip {
  id: string;
  label: string;
  durationSec: number;
  hindiText: string;
  englishGloss: string;
}

const VOICE_CLIPS: VoiceClip[] = [
  {
    id: 'full-whatsapp',
    label: 'Kabaad-AI WhatsApp Note (20 Boards)',
    durationSec: 11,
    hindiText:
      'भैया, 20 इन्वर्टर की पुरानी प्लेटें आई हैं। इनको जलाने पर तांबे का सिर्फ ₹600 मिलेगा। लेकिन अगर इसके 40 मुख्य IC सही सलामत निकाल लोगे, तो सिल्वर सैंक्टोरम के रिपेयर वाले ₹3,200 नकद देंगे।',
    englishGloss:
      'Brother, 20 old inverter boards arrived. Burning yields only ₹600 copper. Extract the 40 intact ICs and Silver Sanctorum repair shops pay ₹3,200 cash!',
  },
  {
    id: 'pitch-3sec',
    label: 'Stage Demo Trigger (3s Quick Note)',
    durationSec: 3,
    hindiText: 'भैया, IC बेचोगे तो ₹180 मिलेंगे!',
    englishGloss: 'Brother, if you sell the intact IC, you will get ₹180!',
  },
];

const WAVEFORM_BARS = [
  28, 52, 76, 40, 88, 64, 95, 48, 72, 84, 36, 92, 60, 44, 80, 68, 50, 90, 56, 38,
  74, 86, 46, 66,
];

export default function VoiceAssistant() {
  const [activeClipId, setActiveClipId] = useState<string>(VOICE_CLIPS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progressSec, setProgressSec] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5>(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeClip =
    VOICE_CLIPS.find((c) => c.id === activeClipId) ?? VOICE_CLIPS[0];

  const stopPlayback = () => {
    setIsPlaying(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => stopPlayback();
  }, []);

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    setProgressSec(0);
    setIsPlaying(true);

    // Speak aloud using Web Speech API (Hindi) when supported
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeClip.hindiText);
      utterance.lang = 'hi-IN';
      utterance.rate = playbackRate;
      const voices = window.speechSynthesis.getVoices();
      const hindiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
      if (hindiVoice) utterance.voice = hindiVoice;
      utterance.onend = () => {
        setIsPlaying(false);
        setProgressSec(activeClip.durationSec);
        if (timerRef.current) clearInterval(timerRef.current);
      };
      window.speechSynthesis.speak(utterance);
    }

    // Visual waveform progress timer (ensures demo works even without OS TTS voices)
    const stepMs = 200;
    timerRef.current = setInterval(() => {
      setProgressSec((prev) => {
        const next = prev + (stepMs / 1000) * playbackRate;
        if (next >= activeClip.durationSec) {
          stopPlayback();
          return activeClip.durationSec;
        }
        return next;
      });
    }, stepMs);
  };

  const handleSelectClip = (clipId: string) => {
    stopPlayback();
    setProgressSec(0);
    setActiveClipId(clipId);
  };

  const progressRatio = Math.min(1, progressSec / activeClip.durationSec);
  const formatSec = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Volume2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Kabaad-AI™ Vernacular Voice Copilot
            </h3>
            <p className="text-xs text-slate-500">
              Zero-literacy Hindi/Malwi WhatsApp audio advisor for scrap collectors
            </p>
          </div>
        </div>

        <div className="flex gap-1.5">
          {VOICE_CLIPS.map((clip) => (
            <button
              key={clip.id}
              type="button"
              onClick={() => handleSelectClip(clip.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                clip.id === activeClipId
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {clip.id === 'pitch-3sec' ? '3s Pitch Clip' : 'Full Voice Note'}
            </button>
          ))}
        </div>
      </div>

      {/* Simulated WhatsApp Voice Bubble */}
      <div className="mt-4 rounded-2xl rounded-tl-sm bg-emerald-50 p-4 ring-1 ring-emerald-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow transition hover:bg-emerald-700"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="ml-0.5 h-5 w-5" />
            )}
          </button>

          {/* Animated Waveform */}
          <div className="flex-1">
            <div className="flex h-8 items-center gap-1">
              {WAVEFORM_BARS.map((height, idx) => {
                const filled = idx / WAVEFORM_BARS.length <= progressRatio;
                return (
                  <span
                    key={idx}
                    style={{ height: `${height}%` }}
                    className={`w-1.5 flex-1 rounded-full transition-colors ${
                      filled ? 'bg-emerald-600' : 'bg-emerald-200'
                    } ${isPlaying ? 'animate-pulse' : ''}`}
                  />
                );
              })}
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] font-medium text-emerald-800">
              <span>
                {formatSec(progressSec)} / {formatSec(activeClip.durationSec)}
              </span>
              <span className="inline-flex items-center gap-1 text-teal-700">
                <Mic className="h-3 w-3" />
                Hindi / Malwi • WhatsApp Voice
                <CheckCheck className="h-3.5 w-3.5 text-teal-600" />
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPlaybackRate((r) => (r === 1 ? 1.5 : 1))}
            className="rounded-full bg-emerald-200/70 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-200"
          >
            {playbackRate}x
          </button>
        </div>

        {/* Transcript & Translation */}
        <div className="mt-3 border-t border-emerald-200/80 pt-3">
          <p className="text-sm font-medium leading-relaxed text-slate-900">
            “{activeClip.hindiText}”
          </p>
          <p className="mt-1 text-xs italic text-slate-600">
            Translation: {activeClip.englishGloss}
          </p>
        </div>
      </div>
    </div>
  );
}
