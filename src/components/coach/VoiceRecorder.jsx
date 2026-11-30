import React from 'react';
import { useApp } from '../../context/AppContext';
import { Mic, Send, Volume2 } from 'lucide-react';

export function VoiceRecorder() {
  const {
    transcript,
    setTranscript,
    isListening,
    toggleVoice,
    submitTranscript,
    runCommand,
    statusBanner,
    loading
  } = useApp();

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      runCommand(transcript);
    }
  };

  return (
    <div className="voice-recorder-container">
      <div className="voice-header">
        <div>
          <h2 className="voice-prompt-title">How has your day been?</h2>
          <p className="muted">For example: “Aaj ka din bahot hectic tha, baki tasks kaise manage karun?”</p>
        </div>

        <button
          id="micBtn"
          type="button"
          onClick={toggleVoice}
          className={`mic-btn ${isListening ? 'listening pulse-active' : ''}`}
          aria-label={isListening ? 'Stop listening' : 'Start speaking'}
        >
          <div className="mic-icon-wrapper">
            <Mic size={22} className={isListening ? 'mic-active-svg' : ''} />
            {isListening && <span className="mic-ping" />}
          </div>
          <span id="micLabel" className="mic-label">
            {isListening ? 'Listening...' : 'Start Speaking'}
          </span>
        </button>
      </div>

      <div id="statusBanner" className={`status-banner ${isListening ? 'status-active' : ''}`}>
        <Volume2 size={16} className="inline-icon" />
        <span>{statusBanner}</span>
      </div>

      <div className="transcript-box">
        <label htmlFor="transcriptInput" className="transcript-label">
          Talk or type—whatever feels easier
        </label>
        <div className="input-row">
          <input
            id="transcriptInput"
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Message for your life coach"
            placeholder="Aaj ka din hectic tha..."
            className="input-custom"
            disabled={loading}
          />
          <button
            id="applyVoiceBtn"
            type="button"
            onClick={() => runCommand(transcript)}
            disabled={loading || !transcript.trim()}
            className="btn primary send-btn"
          >
            <Send size={13} />
            <span>Ask Coach</span>
          </button>
        </div>
        <p className="command-help">
          Voice commands: “Update my name to Rahul,” “Wake up at 6:30 am,” “Work hours 9 am to 5 pm,” “Add reading at 8 am,” “Move deep work to 10 am,” “Drank 2 glasses of water,” or “Mark morning walk as done.”
        </p>
      </div>
    </div>
  );
}
