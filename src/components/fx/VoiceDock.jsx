import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Mic, Keyboard, X, Timer, Send } from 'lucide-react';
import { speakText } from '../../services/voiceAssistant';

const HINTS = [
  'Open my schedule',
  'What is my schedule?',
  'Wake up at 6:30 am',
  'Work hours 9 am to 5 pm',
  'Add task Team Standup at 10 am',
  'Mark core deep work as done',
  'I drank 2 glasses of water',
  'Slept 8 hours',
  'Open goals',
  'Open journal',
  'Start 25 minute focus timer',
  'Midnight mode'
];

export function VoiceDock() {
  const { isListening, toggleVoice, statusBanner, timer, stopTimer, runCommand, language } = useApp();
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [left, setLeft] = useState(0);
  const [hint, setHint] = useState(0);

  useEffect(() => {
    const i = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 3500);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (!timer) return;
    const tick = () => {
      const l = Math.max(0, Math.round((timer.endsAt - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        stopTimer();
        speakText('Focus session complete. Take a short, refreshing break.', language);
      }
    };
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, [timer, language]);

  const send = (e) => {
    e.preventDefault();
    if (text.trim()) {
      runCommand(text, language);
      setText('');
      setTyping(false);
    }
  };

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <div className="dock">
      {timer && (
        <div className="dock-pill timer-pill">
          <Timer size={13} />
          <span>{mm}:{ss}</span>
          <button type="button" onClick={stopTimer} aria-label="Stop timer">
            <X size={12} />
          </button>
        </div>
      )}
      <div className="dock-pill status" aria-live="polite">
        {isListening ? '🎙 Listening…' : statusBanner}
      </div>
      {typing && (
        <form className="dock-type" onSubmit={send}>
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Try: “${HINTS[hint]}”`}
            aria-label="Type a command"
          />
          <button type="submit" className="icon-only" aria-label="Send">
            <Send size={14} />
          </button>
        </form>
      )}
      <div className="dock-row">
        {!typing && <span className="dock-hint">Say “{HINTS[hint]}”</span>}
        <button
          type="button"
          className="dock-btn small"
          onClick={() => setTyping(!typing)}
          aria-label="Type instead"
        >
          {typing ? <X size={16} /> : <Keyboard size={16} />}
        </button>
        <button
          type="button"
          className={`dock-btn ${isListening ? 'live' : ''}`}
          onClick={toggleVoice}
          aria-label={isListening ? 'Stop listening' : 'Speak a command'}
        >
          <Mic size={20} />
          {isListening && <span className="mic-ping" />}
        </button>
      </div>
    </div>
  );
}
