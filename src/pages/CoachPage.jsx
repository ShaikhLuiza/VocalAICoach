import React from 'react';
import { useApp } from '../context/AppContext';
import { CoachScene } from '../components/fx/Effects';
import { ViewToggle } from '../components/common/ViewToggle';
import { Card } from '../components/common/Card';
import { VoiceRecorder } from '../components/coach/VoiceRecorder';
import { PresetChips } from '../components/coach/PresetChips';
import { ConfirmationModal } from '../components/coach/ConfirmationModal';
import { SuggestionList } from '../components/suggestions/SuggestionList';
import { Bot, Lightbulb, MessageSquare } from 'lucide-react';

export function CoachPage() {
  const { coachMessage, suggestions } = useApp();

  return (
    <div className="page-view animate-fade-in">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Life Coach</h2>
          <p className="muted">
            Tell me what happened. We can figure out one kind, realistic next step together.
          </p>
        </div>
        <div className="heading-right"><ViewToggle /><CoachScene variant="talk" /></div>
      </div>

      <Card className="voice-panel">
        {/* Voice and input controls */}
        <VoiceRecorder />

        {/* Preset query chips */}
        <PresetChips />

        {/* Coach reply highlight */}
        <div className="coach-reply animate-fade-in">
          <div className="coach-avatar">
            <Bot size={20} />
          </div>
          <div className="coach-reply-body">
            <strong>Your coach:</strong>
            <p className="coach-text">{coachMessage}</p>
          </div>
        </div>

        {/* Dynamic Coach Suggestions */}
        <section className="coach-suggestions" aria-live="polite">
          <div className="section-subhead">
            <Lightbulb size={16} className="text-accent" />
            <h3>Some gentle options</h3>
          </div>
          <SuggestionList suggestions={suggestions} />
        </section>

        {/* Action Confirmation Modal */}
        <ConfirmationModal />
      </Card>
    </div>
  );
}
