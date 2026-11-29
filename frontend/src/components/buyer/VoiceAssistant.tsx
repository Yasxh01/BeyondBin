'use client';

import React, { useEffect, useRef, useState } from 'react';
import { 
  CheckCheck, 
  Mic, 
  MicOff, 
  Pause, 
  Play, 
  Volume2, 
  Send, 
  MessageSquare, 
  Bot, 
  Sparkles,
  ShoppingBag,
  Factory,
  Radio,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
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
  {
    id: 'aluminum-rate',
    label: 'Corridor Scrap Spot Rate (5s Note)',
    durationSec: 5,
    hindiText: 'पीथमपुर सेक्टर 1 में आज एल्युमिनियम छीलन का भाव ₹15.25 प्रति किलो है।',
    englishGloss: 'Today aluminum swarf rate in Pithampur Sector 1 is ₹15.25 per kg.',
  }
];

const WAVEFORM_BARS = [
  28, 52, 76, 40, 88, 64, 95, 48, 72, 84, 36, 92, 60, 44, 80, 68, 50, 90, 56, 38,
  74, 86, 46, 66,
];

export default function VoiceAssistant() {
  const [activeTab, setActiveTab] = useState<'clips' | 'nlp' | 'whatsapp' | 'usecases'>('clips');
  const [activeClipId, setActiveClipId] = useState<string>(VOICE_CLIPS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progressSec, setProgressSec] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5>(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resumeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Live NLP state
  const [queryText, setQueryText] = useState<string>('भैया एल्युमिनियम का भाव क्या है');
  const [nlpLoading, setNlpLoading] = useState<boolean>(false);
  const [nlpResult, setNlpResult] = useState<VoiceQueryResponse | null>(null);

  // Real Web Speech Recognition state
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);

  // WhatsApp simulation state
  const [waScenario, setWaScenario] = useState<'pcb_salvage' | 'scrap_rate'>('scrap_rate');
  const [waLoading, setWaLoading] = useState<boolean>(false);
  const [waDialogue, setWaDialogue] = useState<WhatsAppSimulationDialogue | null>(null);

  const activeClip =
    VOICE_CLIPS.find((c) => c.id === activeClipId) ?? VOICE_CLIPS[0];

  // Initialize Speech Recognition & Synthesis voices
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechRecognitionSupported(false);
      }

      // Warm up voices
      if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }
    }

    return () => {
      stopPlayback();
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  const stopPlayback = () => {
    setIsPlaying(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (resumeIntervalRef.current) {
      clearInterval(resumeIntervalRef.current);
      resumeIntervalRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const playSynthesizedTone = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch {}
  };

  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      playSynthesizedTone();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'hi-IN';
      utterance.rate = playbackRate;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const hindiVoice = voices.find((v) => 
        v.lang.toLowerCase().startsWith('hi') || 
        v.name.toLowerCase().includes('hindi') || 
        v.name.toLowerCase().includes('india')
      );
      if (hindiVoice) utterance.voice = hindiVoice;

      utterance.onend = () => {
        setIsPlaying(false);
        setProgressSec(activeClip.durationSec);
        if (timerRef.current) clearInterval(timerRef.current);
        if (resumeIntervalRef.current) clearInterval(resumeIntervalRef.current);
      };

      utterance.onerror = () => {
        setIsPlaying(false);
        if (timerRef.current) clearInterval(timerRef.current);
        if (resumeIntervalRef.current) clearInterval(resumeIntervalRef.current);
      };

      // Workaround for Chrome 15s SpeechSynthesis bug
      if (resumeIntervalRef.current) clearInterval(resumeIntervalRef.current);
      resumeIntervalRef.current = setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          if (resumeIntervalRef.current) clearInterval(resumeIntervalRef.current);
        } else {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        }
      }, 7000);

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

    const stepMs = 150;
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

  const toggleListenMic = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      alert('Microphone speech recognition is not supported in this browser. Please use Chrome, Edge, or type below.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'hi-IN'; // recognizes both Hindi & English (Hinglish)
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        playSynthesizedTone();
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          setQueryText(transcript);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        // Automatically submit query when user stops speaking
        if (queryText.trim()) {
          handleRunVoiceNLP();
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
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
            <Volume2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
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
          <button
            onClick={() => { stopPlayback(); setActiveTab('usecases'); }}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'usecases' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Where to Use ✨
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
                className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm transition active:scale-95 ${
                  isPlaying ? 'bg-amber-600 hover:bg-amber-500 text-white animate-pulse' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isPlaying ? <Pause className="h-6 w-6 text-white" /> : <Play className="h-6 w-6 fill-white text-white ml-0.5" />}
              </button>

              <div className="flex-1">
                <div className="flex items-end gap-1 h-8">
                  {WAVEFORM_BARS.map((barHeight, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${barHeight}%` }}
                      className={`flex-1 rounded-full transition-all duration-150 ${
                        idx < activeBars ? 'bg-emerald-500 shadow-xs' : 'bg-slate-200 dark:bg-slate-800'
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
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs shadow-xs">
              <div>
                <span className="text-[10px] uppercase font-mono text-emerald-600 dark:text-emerald-400 font-bold block mb-0.5">
                  Hindi Spoken Note:
                </span>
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

      {/* TAB 2: Live Voice NLP Query Engine */}
      {activeTab === 'nlp' && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-700 dark:text-slate-300 font-semibold block">
                Ask Any Scrap or Industrial Query in Hindi or English (बोलकर या लिखकर पूछें):
              </label>
              {isListening && (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Listening... बोलिए
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRunVoiceNLP()}
                placeholder="e.g. bhaiya aluminum ka kya rate hai? / bhatti khali hai kya?"
                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500 shadow-xs"
              />

              {/* Real Microphone Listening Button */}
              <button
                type="button"
                onClick={toggleListenMic}
                title={isListening ? "Stop listening" : "Click to speak into microphone"}
                className={`p-2.5 rounded-xl border transition active:scale-95 flex items-center justify-center ${
                  isListening 
                    ? 'bg-rose-600 text-white border-rose-500 animate-pulse shadow-md ring-2 ring-rose-500/30' 
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-600 shadow-xs'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4" />}
              </button>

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
                onClick={() => { setQueryText('भैया एल्युमिनियम का भाव क्या है'); handleRunVoiceNLP(); }}
                className="underline hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                "एल्युमिनियम स्क्रैप रेट"
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => { setQueryText('भट्टी खाली है क्या पीथमपुर में'); handleRunVoiceNLP(); }}
                className="underline hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                "खाली भट्टी स्लॉट"
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => { setQueryText('पुराना इन्वर्टर बोर्ड आया है'); handleRunVoiceNLP(); }}
                className="underline hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                "इन्वर्टर प्लेट आईसी"
              </button>
            </div>
          </div>

          {nlpResult && (
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs shadow-xs animate-fadeIn">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded text-[10px] uppercase font-mono font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Intent: {nlpResult.intent}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(nlpResult.spokenHindi)}
                  className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Speak Aloud (फिर से सुनें)
                </button>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono text-emerald-600 dark:text-emerald-400 font-bold block">Spoken Answer:</span>
                <p className="text-slate-900 dark:text-white font-medium text-sm mt-0.5 leading-relaxed">{nlpResult.spokenHindi}</p>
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
              <label className="text-xs text-slate-600 dark:text-slate-400 font-medium">Select Test Scenario:</label>
              <select
                value={waScenario}
                onChange={(e) => setWaScenario(e.target.value as any)}
                className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg p-1.5 text-xs focus:outline-none shadow-xs"
              >
                <option value="scrap_rate">Aluminum Swarf Corridor Spot Rate (लाइव एल्युमिनियम भाव)</option>
                <option value="pcb_salvage">E-Waste / PCB Inverter Salvage (12x Gain)</option>
              </select>
            </div>

            <button
              type="button"
              disabled={waLoading}
              onClick={handleSimulateWhatsApp}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition active:scale-95 shadow-xs flex items-center gap-1.5"
            >
              <span>▶</span>
              {waLoading ? 'Querying Bot...' : 'Simulate Inbound WhatsApp Msg'}
            </button>
          </div>

          {/* WhatsApp Chat Container */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-[#0b141a] p-4 sm:p-6 space-y-4 min-h-[260px] shadow-inner">
            <div className="text-center">
              <span className="px-3 py-1 bg-slate-800 text-[10px] text-slate-300 rounded-full font-mono border border-slate-700">
                WhatsApp Webhook End-to-End Simulation • +91 98260 12345
              </span>
            </div>

            {waDialogue ? (
              <div className="space-y-4 max-w-2xl mx-auto">
                {/* Incoming User Bubble (Crystal Clear White Text on WhatsApp Green) */}
                <div className="flex justify-end">
                  <div className="max-w-md rounded-2xl bg-[#005c4b] p-3.5 text-xs shadow-md border border-emerald-700/60">
                    <p style={{ color: '#ffffff' }} className="font-medium text-xs leading-relaxed">
                      {waDialogue.whatsappDialogue.vendorIncomingMessage.text}
                    </p>
                    <span style={{ color: '#a7f3d0' }} className="text-[10px] block text-right mt-1 font-mono">
                      {waDialogue.whatsappDialogue.vendorIncomingMessage.timestamp}
                    </span>
                  </div>
                </div>

                {/* Outbound Kabaad-AI Bubble (High Contrast White Text on Dark Card) */}
                <div className="flex justify-start">
                  <div className="max-w-lg rounded-2xl bg-[#202c33] p-4 text-xs shadow-lg border border-slate-700 space-y-2.5">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400 text-xs">
                      <Bot className="h-4 w-4" />
                      {waDialogue.whatsappDialogue.kabaadAIBotReply.sender}
                    </div>
                    
                    <div 
                      style={{ color: '#f8fafc' }} 
                      className="whitespace-pre-line leading-relaxed text-xs font-medium"
                    >
                      {waDialogue.whatsappDialogue.kabaadAIBotReply.text}
                    </div>

                    <div className="pt-2 border-t border-slate-600 flex items-center justify-between text-[11px]">
                      <span style={{ color: '#cbd5e1' }}>
                        Destination: <strong style={{ color: '#34d399' }}>{waDialogue.whatsappDialogue.kabaadAIBotReply.recommendedDestination}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(waDialogue.whatsappDialogue.kabaadAIBotReply.voiceNoteHindi)}
                        className="bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 hover:text-white px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-semibold transition active:scale-95"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen Voice Note</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400 font-mono">
                Click "Simulate Inbound WhatsApp Msg" to trigger live Twilio/Meta webhook response from backend.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Where to Use Kabaad-AI Across the Platform */}
      {activeTab === 'usecases' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/80 rounded-xl">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Where Kabaad-AI Is Deployed Across SYMBIOMESH (कहाँ और कैसे उपयोग करें?)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Kabaad-AI is an omnichannel voice brokerage layer that breaks linguistic and technical barriers for informal scrap dealers, factory workers, and plant managers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Scenario 1: WhatsApp Voice Webhooks */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                📱
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">1. WhatsApp Voice Notes</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Informal kabadiwalas speak on WhatsApp to +91 98260 12345. AI transcribes Hindi voice notes and matches them to factory repair shops with 12x higher cash payouts.
              </p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                ✓ Active on WhatsApp Bot tab
              </div>
            </div>

            {/* Scenario 2: Buyer Sourcing Voice Search */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold">
                🛒
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">2. Marketplace Voice Search</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Procurement managers tap the microphone button on the Marketplace to search materials by voice (e.g. "एल्युमिनियम स्क्रैप चाहिए") with zero manual typing.
              </p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                ✓ Available in Buy Recycled Materials
              </div>
            </div>

            {/* Scenario 3: Hands-Free Shop Floor Dictation */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
                ⚙️
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">3. Factory Floor Dictation</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Machine operators wearing gloves dictate scrap lot quantities, purity levels, and machine availability directly into their phones using speech recognition.
              </p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                ✓ Available in Seller Portal & Floating Widget
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
