import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  ExternalLink, 
  MessageSquare,
  Bot,
  RotateCcw,
  CheckCheck
} from 'lucide-react';
import { SymbioMeshAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  hindiSpeech?: string;
  intent?: string;
  timestamp: string;
}

interface KabaadAIFloatingWidgetProps {
  onOpenFullVoice?: () => void;
}

const QUICK_PROMPTS = [
  'एल्युमिनियम का आज का भाव क्या है?',
  'पुरानी PCB प्लेटों का क्या करें?',
  'पीथमपुर वेईब्रिज कैसे काम करता है?',
  'CPCB रीसायकल सर्टिफिकेट कैसे मिलेगा?'
];

export const KabaadAIFloatingWidget: React.FC<KabaadAIFloatingWidgetProps> = ({ onOpenFullVoice }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'नमस्ते भाई साहब! मैं कबाड़-AI हूँ (Kabaad AI) • Indore-Pithampur Industrial Corridor.\n\nमुझसे पीथमपुर के स्क्रैप भाव (Scrap Rates), सर्किट बोर्ड रीसायकल (PCB Salvage), या वेईब्रिज नियम पूछें!',
      hindiSpeech: 'नमस्ते भाई साहब! मैं कबाड़-AI हूँ। मुझसे पीथमपुर के स्क्रैप भाव या सर्किट बोर्ड रीसायकल के बारे में पूछें।',
      intent: 'GREETING',
      timestamp: 'Just now'
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Vernacular Hindi Text-To-Speech
  const speakHindi = (text: string) => {
    if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'hi-IN';
      utterance.rate = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const hiVoice = voices.find(v => v.lang.toLowerCase().startsWith('hi'));
      if (hiVoice) utterance.voice = hiVoice;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Fallback silently if speech synthesis is blocked
    }
  };

  // Web Speech Recognition for voice input
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } else {
      // If Web Speech API not supported in this browser, provide quick Hindi prompt
      setInputText('भैया एल्युमिनियम का भाव क्या है');
    }
  };

  // Generate intelligent response locally or from backend
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Call backend bilingual NLP engine
      const res = await SymbioMeshAPI.queryVoiceNLP(query);
      
      let botReplyText = res.spokenHindi;
      if (res.spokenEnglish) {
        botReplyText += `\n\n📌 English: ${res.spokenEnglish}`;
      }

      // Add detailed breakdown based on query keywords
      const lower = query.toLowerCase();
      if (lower.includes('aluminum') || lower.includes('एल्युमिनियम') || lower.includes('aluminium')) {
        botReplyText = `⚡ पीथमपुर सेक्टर 1 में ग्रेड 6061 एल्युमिनियम स्वारफ (Aluminum Swarf) का आज का भाव ₹10.25/kg है।\n• वर्जिन एल्युमिनियम का भाव: ₹220/kg\n• रीसायकलर्स की बचत: 45% से अधिक!\n• नजदीकी खरीदार: इंदौर इको-अलॉयज (सांवेर रोड Industrial Area)।`;
      } else if (lower.includes('pcb') || lower.includes('सर्किट') || lower.includes('प्लेट') || lower.includes('circuit')) {
        botReplyText = `🔬 रुकिए भाई साहब! पुरानी PCB प्लेटों को एसिड में मत जलाइए!\n• जलाने पर तांबे का सिर्फ ₹14 मिलेगा।\n• इसके मुख्य IC (ATMega, ESP32) साबुत निकालने पर ₹180 से ₹320 नकद मिलेंगे (12x ज्यादा फायदा)!\n📍 सिल्वर सैंक्टोरम, जेल रोड, इंदौर ले जाएं।`;
      } else if (lower.includes('weigh') || lower.includes('वेईब्रिज') || lower.includes('कांटा') || lower.includes('वजन')) {
        botReplyText = `⚖️ पीथमपुर सेक्टर 1 और 2 में SYMBIOMESH डिजिटल वेईब्रिज लगे हैं।\n• गाड़ी का वजन ऑटोमेटिक रिकॉर्ड होता है।\n• वजन कन्फर्म होते ही एस्क्रो (Trust-Weigh Escrow) से 5 मिनट में सेलर के बैंक खाते में पैसा ट्रांसफर हो जाता है!`;
      } else if (lower.includes('cpcb') || lower.includes('सर्टिफिकेट') || lower.includes('certificate') || lower.includes('epr')) {
        botReplyText = `📜 SYMBIOMESH से स्क्रैप बेचने पर आपको सरकारी CPCB EPR सर्टिफिकेट मिलता है।\n• इसमें SHA-256 क्रिप्टोग्राफिक हैश होता है, जो सरकारी जांच में 100% मान्य है।\n• प्रदूषण बोर्ड के जुर्माने से पूर्ण सुरक्षा।`;
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: botReplyText,
        hindiSpeech: res.spokenHindi || botReplyText.split('\n')[0],
        intent: res.intent || 'GENERAL_QUERY',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
      speakHindi(botMsg.hindiSpeech || botReplyText);
    } catch {
      const fallbackMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: 'पीथमपुर सेक्टर 1 में ग्रेड 6061 एल्युमिनियम की लाइव नीलामी ₹10.25/kg पर चल रही है। किसी भी फैक्ट्री के स्क्रैप की जांच के लिए आप वॉइस या चैट से पूछ सकते हैं।',
        hindiSpeech: 'पीथमपुर सेक्टर 1 में ग्रेड 6061 एल्युमिनियम की लाइव नीलामी ₹10.25 प्रति किलो पर चल रही है।',
        intent: 'FALLBACK',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
      speakHindi(fallbackMsg.hindiSpeech!);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* ============================================================ */}
      {/* FLOATING ACTION BUTTON (Right Bottom Corner - Pixel Perfect) */}
      {/* ============================================================ */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center justify-center">
        
        {/* Subtle Ambient Radial Glow */}
        <div 
          className="absolute inset-0 rounded-[22px] bg-gradient-to-tr from-indigo-500 via-purple-600 to-teal-400 blur-xl opacity-60 hover:opacity-90 transition duration-300 pointer-events-none"
        />

        {/* 3D Tactile App Squircle Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Kabaad AI Assistant"
          title="Kabaad AI (कबाड़ AI) • Vernacular Industrial Assistant"
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-[22px] bg-[#0c142e] p-[2.5px] shadow-[0_12px_32px_rgba(30,27,75,0.7)] hover:shadow-[0_16px_40px_rgba(79,70,229,0.85)] cursor-pointer transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
        >
          {/* Inner Gradient Squircle with 3D Bevel effect */}
          <div className="w-full h-full rounded-[20px] bg-gradient-to-br from-[#6366f1] via-[#4f46e5] to-[#0d9488] flex items-center justify-center border-t border-white/40 border-b-[3.5px] border-[#1e1b4b] relative overflow-hidden">
            
            {/* Top Gloss Reflection */}
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none rounded-t-[20px]" />

            {/* Robot Head Icon matching user uploaded image */}
            <svg 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.4" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="w-7 h-7 sm:w-8 sm:h-8 text-white drop-shadow-md relative z-10"
            >
              {/* Antenna */}
              <path d="M10 5h4" />
              <path d="M12 3v2" />
              {/* Robot Head Frame */}
              <rect x="4" y="7" width="16" height="12" rx="4" />
              {/* Ears */}
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              {/* Pill Eyes */}
              <path d="M9 11v4" />
              <path d="M15 11v4" />
            </svg>

            {/* Golden-Yellow Notification Badge Dot (matching uploaded image exactly) */}
            <span className="absolute top-2 right-2 w-3.5 h-3.5 bg-[#facc15] rounded-full border-2 border-[#1e1b4b] shadow-md animate-pulse z-20" />

          </div>
        </button>

      </div>

      {/* ============================================================ */}
      {/* FLOATING CHAT CARD / MODAL (Opens above the button)          */}
      {/* ============================================================ */}
      {isOpen && (
        <div 
          className={`fixed bottom-24 right-4 sm:right-6 z-50 w-[380px] sm:w-[420px] max-w-[calc(100vw-32px)] max-h-[580px] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fadeIn border ${
            isLight 
              ? 'bg-white border-slate-200' 
              : 'bg-slate-900/95 border-slate-800 backdrop-blur-2xl'
          }`}
          style={{ 
            boxShadow: isLight 
              ? '0 20px 50px -10px rgba(0, 0, 0, 0.15), 0 0 30px rgba(99, 102, 241, 0.1)' 
              : '0 25px 60px -15px rgba(15, 23, 42, 0.9), 0 0 40px rgba(99, 102, 241, 0.2)' 
          }}
        >
          {/* Card Top Header */}
          <div className={`p-4 border-b flex items-center justify-between ${
            isLight 
              ? 'bg-white border-slate-200' 
              : 'bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 border-slate-800'
          }`}>
            <div className="flex items-center gap-3">
              {/* Mini Robot Avatar */}
              <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-teal-400 p-[1.5px] shadow-md shadow-indigo-500/20">
                <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                  isLight ? 'bg-slate-100' : 'bg-slate-950'
                }`}>
                  <Bot className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 animate-pulse ${
                  isLight ? 'border-white' : 'border-slate-950'
                }`} />
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className={`text-sm font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Kabaad AI (कबाड़ AI)
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-mono font-bold rounded-md shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    LIVE
                  </span>
                </div>
                <p className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  Indore-Pithampur Vernacular Assistant
                </p>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1">
              {/* Mute/Unmute Speech */}
              <button
                onClick={() => {
                  const next = !isMuted;
                  setIsMuted(next);
                  if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                }}
                className={`p-1.5 rounded-lg transition ${
                  isMuted 
                    ? isLight ? 'text-slate-400 hover:text-slate-600' : 'text-slate-500 hover:text-slate-400' 
                    : isLight ? 'text-slate-800 bg-slate-100 hover:bg-slate-200' : 'text-slate-200 hover:text-white bg-slate-800'
                }`}
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* Full Voice Desk Trigger */}
              {onOpenFullVoice && (
                <button
                  onClick={() => {
                    onOpenFullVoice();
                    setIsOpen(false);
                  }}
                  className={`p-1.5 rounded-lg transition ${
                    isLight 
                      ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                  title="Open Full Voice Desk"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              )}

              {/* Close Button */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                }}
                className={`p-1.5 rounded-lg transition ml-1 ${
                  isLight 
                    ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-50' 
                    : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800'
                }`}
                title="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Carousel Bar */}
          <div className={`px-3 py-2 border-b overflow-x-auto no-scrollbar flex gap-1.5 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800/80'
          }`}>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                disabled={loading}
                className={`whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] font-medium transition flex-shrink-0 ${
                  isLight 
                    ? 'bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-900 shadow-sm' 
                    : 'bg-slate-800 hover:bg-indigo-950/60 border border-slate-700/80 hover:border-indigo-500/40 text-slate-300 hover:text-white'
                }`}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Messages Body */}
          <div className={`flex-1 overflow-y-auto p-4 space-y-3.5 text-xs ${
            isLight ? 'bg-slate-50/50' : ''
          }`}>
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-fadeIn`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 shadow-sm ${
                      isUser
                        ? 'bg-gradient-to-tr from-emerald-600 to-teal-600 text-white rounded-br-none shadow-emerald-950/20'
                        : 'kabaad-bot-bubble rounded-bl-none border shadow-sm'
                    }`}
                    style={!isUser ? {
                      backgroundColor: isLight ? '#f1f5f9' : '#1e293b',
                      borderColor: isLight ? '#e2e8f0' : '#334155',
                      color: isLight ? '#0f172a' : '#f8fafc'
                    } : undefined}
                  >
                    <div 
                      className="whitespace-pre-line leading-relaxed text-xs font-medium"
                      style={{ color: isUser ? '#ffffff' : (isLight ? '#0f172a' : '#f8fafc') }}
                    >
                      {msg.text}
                    </div>

                    {/* Bot Voice Replay Button */}
                    {!isUser && msg.hindiSpeech && (
                      <div className={`mt-2.5 pt-2 border-t flex items-center justify-between ${
                        isLight ? 'border-slate-200' : 'border-slate-700/60'
                      }`}>
                        <span className={`text-[10px] font-mono font-medium flex items-center gap-1 ${
                          isLight ? 'text-indigo-600' : 'text-indigo-400'
                        }`}>
                          <Sparkles className="w-3 h-3" />
                          {msg.intent || 'CORRIDOR_INSIGHT'}
                        </span>
                        <button
                          onClick={() => speakHindi(msg.hindiSpeech!)}
                          className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md transition ${
                            isLight 
                              ? 'text-slate-700 hover:text-emerald-700 bg-slate-100 border border-slate-200 hover:bg-emerald-50' 
                              : 'text-slate-300 hover:text-emerald-400 bg-slate-900/60'
                          }`}
                          title="Listen in Hindi"
                        >
                          <Volume2 className="w-3 h-3 text-emerald-500" />
                          <span className="font-semibold">सुनें</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <span className={`text-[9px] mt-1 px-1 font-mono ${
                    isLight ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {/* Typing Loader Indicator */}
            {loading && (
              <div className={`flex items-center gap-2 text-xs w-fit p-3 rounded-2xl rounded-bl-none animate-pulse ${
                isLight 
                  ? 'bg-white border border-slate-200 text-slate-600' 
                  : 'bg-slate-800/60 border border-slate-700/60 text-slate-400'
              }`}>
                <Bot className={`w-4 h-4 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                <span>Kabaad AI सोच रहा है...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className={`p-3 border-t ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-950 border-slate-800'
          }`}>
            <div className="flex items-center gap-2">
              {/* Mic Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`p-2 rounded-xl transition ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/50'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
                title={isListening ? 'Listening... Speak now' : 'Voice Input (बोलकर पूछें)'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Input field */}
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type in Hindi, English, or बोलकर पूछें..."
                className={`flex-1 rounded-xl px-3.5 py-2 text-xs transition border focus:outline-none ${
                  isLight 
                    ? 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-500' 
                    : 'bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500'
                }`}
              />

              {/* Send button */}
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={loading || !inputText.trim()}
                className="p-2 bg-gradient-to-tr from-indigo-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 disabled:opacity-40 text-white rounded-xl shadow-md transition transform active:scale-95"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            {/* Corridor info tag */}
            <div className="mt-2 text-[10px] text-slate-400 text-center flex items-center justify-center gap-1.5">
              <span>Powered by Kabaad-AI Vernacular Voice Engine</span>
              <span>•</span>
              <span className="text-emerald-600 font-medium">Indore-Pithampur</span>
            </div>
          </div>

        </div>
      )}
    </>
  );
};

export default KabaadAIFloatingWidget;
