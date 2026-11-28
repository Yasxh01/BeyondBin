import React, { useState } from 'react';

interface VoiceAssistantProps {
  onClose: () => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onClose }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const cannedQueries = [
    {
      q: 'पीथमपुर में एल्युमिनियम स्क्रैप के रेट क्या हैं?',
      a: 'वर्तमान में पीथमपुर सेक्टर 1 में ग्रेड 6061 एल्युमिनियम स्वारफ का भाव ₹65.00 प्रति किलो चल रहा है, जो सीधे री-मेल्टिंग फाउंड्रीज के लिए उपलब्ध है।'
    },
    {
      q: 'प्रतिभा सिंटेक्स के पास कौन सा वेस्ट मटेरियल उपलब्ध है?',
      a: 'प्रतिभा सिंटेक्स (पीथमपुर सेक्टर 2) के पास 3,500 किलो कॉटन-पॉली फैब्रिक ऑफकट्स उपलब्ध हैं। एकॉस्टिक इंसुलेशन बनाने के लिए यह सबसे उपयुक्त है।'
    },
    {
      q: 'Show nearest idle induction furnace in corridor',
      a: 'Malwa Auto Castings Ltd (Sector 1) has an idle Induction Furnace available between 2:00 PM and 6:00 PM today via FactoryMesh.'
    }
  ];

  const handleSelectQuery = (q: string, a: string) => {
    setTranscript(q);
    setAiResponse(a);
  };

  const handleSimulateVoice = () => {
    setIsListening(true);
    setTranscript('सुन रहे हैं... (Listening in Hindi/English)');
    setTimeout(() => {
      setIsListening(false);
      setTranscript('पीथमपुर में एल्युमिनियम स्क्रैप के रेट क्या हैं?');
      setAiResponse('वर्तमान में पीथमपुर सेक्टर 1 में ग्रेड 6061 एल्युमिनियम स्वारफ का भाव ₹65.00 प्रति किलो चल रहा है, जो सीधे री-मेल्टिंग फाउंड्रीज के लिए उपलब्ध है।');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-purple-500/40 w-full max-w-lg rounded-2xl shadow-2xl p-6 relative">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xl">
              🎙️
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Indore Corridor Voice Assistant</h3>
              <p className="text-xs text-purple-400">द्विभाषी वॉइस एजेंट (Hindi & English Voice Support)</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl font-bold">✕</button>
        </div>

        <div className="my-6 space-y-4">
          {/* Voice Input Animation / Trigger */}
          <div className="text-center py-6 bg-slate-950/70 border border-slate-800 rounded-xl">
            <button
              onClick={handleSimulateVoice}
              className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl mx-auto transition ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-900/50'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/50'
              }`}
            >
              🎙️
            </button>
            <p className="text-xs text-slate-300 mt-3 font-medium">
              {isListening ? 'बोलिए, हम सुन रहे हैं... (Speak now)' : 'Tap microphone to speak or test sample below'}
            </p>
          </div>

          {/* Quick Voice Prompt Suggestions */}
          <div>
            <span className="text-xs text-slate-400 block mb-2">Example Voice Queries:</span>
            <div className="space-y-1.5">
              {cannedQueries.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectQuery(item.q, item.a)}
                  className="w-full text-left text-xs p-2 bg-slate-800/60 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-700/60 transition"
                >
                  💬 "{item.q}"
                </button>
              ))}
            </div>
          </div>

          {/* Transcript & Response */}
          {transcript && (
            <div className="bg-slate-950/90 border border-purple-500/30 rounded-xl p-4 text-xs space-y-2">
              <div className="text-slate-400">
                🗣️ Query: <span className="text-white font-medium">{transcript}</span>
              </div>
              {aiResponse && (
                <div className="text-purple-300 pt-2 border-t border-slate-800 font-medium">
                  🤖 SymbioMesh AI: {aiResponse}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
