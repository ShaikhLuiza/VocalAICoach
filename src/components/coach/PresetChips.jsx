import React from 'react';
import { useApp } from '../../context/AppContext';
import { MessageSquarePlus } from 'lucide-react';

const PRESETS = [
  {
    label: 'Hectic day + missed gym',
    lang: 'hi-IN',
    text: 'Aaj ka din bahot hectic tha, baki ke tasks kaise manage honge? Gym nahi ja paunga.'
  },
  {
    label: 'Overwhelmed with work',
    lang: 'en-IN',
    text: 'I feel overwhelmed and still have studying to do. Help me make it manageable.'
  },
  {
    label: 'आजचा दिवस खूप धावपळीचा',
    lang: 'mr-IN',
    text: 'आजचा दिवस खूप धावपळीचा होता, आता काय करू?'
  }
];

export function PresetChips() {
  const { setLanguage, setTranscript, runCommand } = useApp();

  const handleChipClick = (preset) => {
    setLanguage(preset.lang);
    setTranscript(preset.text);
    runCommand(preset.text, preset.lang);
  };

  return (
    <div className="presets-wrapper">
      <div className="presets-label">
        <MessageSquarePlus size={14} className="inline-icon" />
        <span>Try saying:</span>
      </div>
      <div className="chips-list">
        {PRESETS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleChipClick(p)}
            className="chip-btn"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="presets-label"><span>Actions:</span></div>
      <div className="chips-list">
        {['Open my schedule', 'I drank water', 'Start 25 minute focus timer', 'Compact view', 'Interactive view'].map((c) => (
          <button key={c} type="button" className="chip-btn alt" onClick={() => runCommand(c)}>{c}</button>))}
      </div>
    </div>
  );
}
