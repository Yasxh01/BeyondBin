'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCheck, Mic, Pause, Play, Volume2, Send, MessageSquare, Bot } from 'lucide-react';
import { SymbioMeshAPI } from '../../services/api';
import { VoiceQueryResponse, WhatsAppSimulationDialogue } from '../../types';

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
  const [activeTab, setActiveTab] = useState<'clips' | 'nlp' | 'whatsapp'>('clips');
  const [activeClipId, setActiveClipId] = useState<string>(VOICE_CLIPS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progressSec, setProgressSec] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5>(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Live NLP state
  const [queryText, setQueryText] = useState<string>('भैया एल्युमिनियम का भाव क्या है');
  const [nlpLoading, setNlpLoading] = useState<boolean>(false);
  const [nlpResult, setNlpResult] = useState<VoiceQueryResponse | null>(null);

  // WhatsApp simulation state
  const [waScenario, setWaScenario] = useState<'pcb_salvage' | 'scrap_rate'>('pcb_salvage');
  const [waLoading, setWaLoading] = useState<boolean>(false);
  const [waDialogue, setWaDialogue] = useState<WhatsAppSimulationDialogue | null>(null);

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

  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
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
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    setProgressSec(0);
    setIsPlaying(true);
    speakText(activeClip.hindiText);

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

  const handleRunVoiceNLP = async () => {
    if (!queryText.trim()) return;
    setNlpLoading(true);
    const res = await SymbioMeshAPI.queryVoiceNLP(queryText.trim());
    setNlpResult(res);
    setNlpLoading(false);
    speakText(res.spokenHindi);
  };

  const handleSimulateWhatsApp = async () => {
    setWaLoading(true);
    const res = await SymbioMeshAPI.simulateWhatsApp(waScenario);
    setWaDialogue(res);
    setWaLoading(false);
  };

  const currentDuration = activeClip.durationSec;
  const progressRatio = currentDuration > 0 ? progressSec / currentDuration : 0;
  const activeBars = Math.floor(progressRatio * WAVEFORM_BARS.length);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs card-elevated space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-md text-xs font-semibold tracking-tight shadow-xs">
            <Volume2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            Vernacular Kabaad-AI & WhatsApp Interface
          </span>
          <h2 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">Bilingual Audio Broker & Omnichannel Gateway</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Audio playback, voice recognition & WhatsApp webhooks</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <button
            onClick={() => { stopPlayback(); setActiveTab('clips'); }}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'clips' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Audio Notes
          </button>
          <button
            onClick={() => { stopPlayback(); setActiveTab('nlp'); }}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'nlp' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Live Voice NLP
          </button>
          <button
            onClick={() => { stopPlayback(); setActiveTab('whatsapp'); }}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'whatsapp' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            WhatsApp Bot
          </button>
        </div>
      </div>

      {/* TAB 1: Pre-Rendered Audio Clips */}
      {activeTab === 'clips' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {VOICE_CLIPS.map((clip) => (
              <button
                key={clip.id}
                type="button"
                onClick={() => {
                  stopPlayback();
                  setActiveClipId(clip.id);
                  setProgressSec(0);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeClipId === clip.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {clip.label}
              </button>
            ))}
          </div>

          {/* Player Card */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs transition hover:bg-emerald-500 active:scale-95"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white ml-0.5" />}
              </button>

              <div className="flex-1">
                <div className="flex items-end gap-1 h-8">
                  {WAVEFORM_BARS.map((barHeight, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${barHeight}%` }}
                      className={`flex-1 rounded-full transition-colors ${
                        idx < activeBars ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPlaybackRate((prev) => (prev === 1 ? 1.5 : 1))}
                className="rounded-lg bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-mono text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-xs"
              >
                {playbackRate}x
              </button>
            </div>

            {/* Translation Script */}
            <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs shadow-xs">
              <div>
                <span className="text-[10px] uppercase font-mono text-emerald-600 dark:text-emerald-400 block mb-0.5">Hindi Spoken Note:</span>
                <p className="text-slate-900 dark:text-white font-medium text-sm leading-relaxed">{activeClip.hindiText}</p>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-2">
                <span className="text-[10px] uppercase font-mono text-slate-400 block mb-0.5">English Parallel Gloss:</span>
                <p className="text-slate-600 dark:text-slate-300 italic">{activeClip.englishGloss}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Live NLP Query Engine */}
      {activeTab === 'nlp' && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <label className="text-xs text-slate-700 dark:text-slate-300 font-semibold block">
              Ask Any Scrap or Industrial Query in Hindi or English:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRunVoiceNLP()}
                placeholder="e.g. bhaiya aluminum ka kya rate hai? / bhatti khali hai kya?"
                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500 shadow-xs"
              />
              <button
                type="button"
                disabled={nlpLoading}
                onClick={handleRunVoiceNLP}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition active:scale-95 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {nlpLoading ? 'Processing...' : 'Ask Kabaad-AI'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Quick Triggers:</span>
              <button
                type="button"
                onClick={() => setQueryText('भैया एल्युमिनियम का भाव क्या है')}
                className="underline hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                "एल्युमिनियम स्क्रैप रेट"
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setQueryText('भट्टी खाली है क्या पीथमपुर में')}
                className="underline hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                "खाली भट्टी स्लॉट"
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setQueryText('पुराना इन्वर्टर बोर्ड आया है')}
                className="underline hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                "इन्वर्टर प्लेट आईसी"
              </button>
            </div>
          </div>

          {nlpResult && (
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs shadow-xs">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded text-[10px] uppercase font-mono font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Intent: {nlpResult.intent}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(nlpResult.spokenHindi)}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-white"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Speak Aloud
                </button>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono text-slate-400 block">Spoken Answer:</span>
                <p className="text-slate-900 dark:text-white font-medium text-sm mt-0.5">{nlpResult.spokenHindi}</p>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-2">
                <span className="text-[10px] uppercase font-mono text-slate-400 block">English Context:</span>
                <p className="text-slate-600 dark:text-slate-300 mt-0.5">{nlpResult.spokenEnglish}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WhatsApp Omnichannel Bot Simulation */}
      {activeTab === 'whatsapp' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500 dark:text-slate-400">Select Test Scenario:</label>
              <select
                value={waScenario}
                onChange={(e) => setWaScenario(e.target.value as any)}
                className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg p-1.5 text-xs focus:outline-none"
              >
                <option value="pcb_salvage">E-Waste / PCB Inverter Salvage (12x Gain)</option>
                <option value="scrap_rate">Aluminum Swarf Corridor Spot Rate</option>
              </select>
            </div>

            <button
              type="button"
              disabled={waLoading}
              onClick={handleSimulateWhatsApp}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition active:scale-95 shadow-xs"
            >
              {waLoading ? 'Querying Bot...' : '▶ Simulate Inbound WhatsApp Msg'}
            </button>
          </div>

          {/* WhatsApp Chat Container */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-[#0b141a] p-4 space-y-3 min-h-[220px]">
            <div className="text-center">
              <span className="px-2.5 py-0.5 bg-slate-800 text-[10px] text-slate-400 rounded-full font-mono">
                WhatsApp Webhook End-to-End Simulation • +91 98260 12345
              </span>
            </div>

            {waDialogue ? (
              <div className="space-y-3">
                {/* Incoming User Bubble */}
                <div className="flex justify-end">
                  <div className="max-w-xs rounded-2xl bg-[#005c4b] p-3 text-xs text-white shadow">
                    <p>{waDialogue.whatsappDialogue.vendorIncomingMessage.text}</p>
                    <span className="text-[9px] text-emerald-200 block text-right mt-1">
                      {waDialogue.whatsappDialogue.vendorIncomingMessage.timestamp}
                    </span>
                  </div>
                </div>

                {/* Outbound Kabaad-AI Bubble */}
                <div className="flex justify-start">
                  <div className="max-w-md rounded-2xl bg-[#202c33] p-3 text-xs text-slate-100 shadow border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400 text-[11px]">
                      <Bot className="h-3.5 w-3.5" />
                      {waDialogue.whatsappDialogue.kabaadAIBotReply.sender}
                    </div>
                    <p className="whitespace-pre-line leading-relaxed">
                      {waDialogue.whatsappDialogue.kabaadAIBotReply.text}
                    </p>
                    <div className="pt-1 border-t border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Destination: {waDialogue.whatsappDialogue.kabaadAIBotReply.recommendedDestination}</span>
                      <button
                        type="button"
                        onClick={() => speakText(waDialogue.whatsappDialogue.kabaadAIBotReply.voiceNoteHindi)}
                        className="text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        <Volume2 className="h-3 w-3" /> Voice Note
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-slate-500 font-mono">
                Click "Simulate Inbound WhatsApp Msg" to trigger live Twilio/Meta webhook response from backend.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
