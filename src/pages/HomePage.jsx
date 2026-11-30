import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Reveal, Tilt, CoachScene } from '../components/fx/Effects';
import { 
  Mic, 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  ShieldCheck, 
  Globe2, 
  Zap, 
  HeartHandshake, 
  CheckCircle2, 
  ChevronDown, 
  Play,
  Volume2
} from 'lucide-react';

export function HomePage() {
  const { navigateTo, submitTranscript, setLanguage } = useApp();
  const [activeFaq, setActiveFaq] = useState(null);
  const [simulatedVoice, setSimulatedVoice] = useState(null);

  const DEMO_PRESETS = [
    {
      title: "Hectic Workday + Missed Workout",
      lang: "hi-IN",
      langLabel: "हिन्दी",
      transcript: "Aaj ka din bahot hectic tha, baki ke tasks kaise manage honge? Gym nahi ja paunga.",
      response: "Koi baat nahi! Hum workout ko kal morning shift kar dete hain aur aaj 15-minute gentle stretch rakh lete hain."
    },
    {
      title: "Evening Burnout & Deep Work",
      lang: "en-IN",
      langLabel: "English",
      transcript: "I feel overwhelmed and still have studying to do. Help me make it manageable.",
      response: "Deep breath. Let's break your study sprint into one single 25-minute Pomodoro, then rest for the night."
    },
    {
      title: "Family Dinner Anchor Protection",
      lang: "mr-IN",
      langLabel: "मराठी",
      transcript: "आजचा दिवस खूप धावपळीचा होता, आता काय करू?",
      response: "काळजी करू नका. तुमचे जेवणाचे महत्त्वाचे नियोजन कायम ठेवून इतर कामे उद्यावर ढकलूया."
    }
  ];

  const FAQS = [
    {
      q: "How does VocaLife recalibrate my schedule?",
      a: "When life gets unpredictable, you don't need a rigid spreadsheet—you need breathing room. VocaLife listens to your natural voice, identifies fixed anchors (like family meals or medicine), and moves flexible tasks with kind next steps."
    },
    {
      q: "Which languages are supported?",
      a: "VocaLife natively supports English (en-IN), Hindi (hi-IN), and Marathi (mr-IN), understanding colloquial everyday phrasing without robotic commands."
    },
    {
      q: "Does it delete my important commitments?",
      a: "Never without explicit confirmation. Fixed anchors are protected, and any major postponement requires your one-tap review and approval."
    },
    {
      q: "Can I use it without speaking?",
      a: "Yes! While designed voice-first for seamless hands-free check-ins, you can also type your thoughts or tap instant prompt chips."
    }
  ];

  const handleTestDemo = (demo) => {
    setSimulatedVoice(demo);
  };

  const handleLaunchWithDemo = (demo) => {
    setLanguage(demo.lang);
    navigateTo('coach');
    submitTranscript(demo.transcript, demo.lang);
  };

  return (
    <div className="home-page animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="badge-glow-pill hero-pill">
            <Sparkles size={14} className="sparkle-icon" />
            <span>Voice-First AI Life Coach · Everyday Access for All</span>
          </div>

          <h1 className="hero-title">
            Your Voice-First Life Coach for <span className="gradient-text">Real, Everyday Life</span>
          </h1>

          <p className="hero-subtitle">
            Turn hectic, overwhelming days into calm, realistic plans. Speak naturally in Hindi, Marathi, or English—VocaLife dynamically protects your anchors and recalibrates your day.
          </p>

          <div className="hero-actions">
            <button 
              type="button" 
              onClick={() => navigateTo('coach')} 
              className="btn primary hero-cta-btn"
            >
              <Mic size={18} />
              <span>Talk to Your Coach</span>
              <ArrowRight size={16} />
            </button>

            <button 
              type="button" 
              onClick={() => navigateTo('dashboard')} 
              className="btn secondary hero-secondary-btn"
            >
              <Calendar size={18} />
              <span>Explore My Day</span>
            </button>
          </div>

          <div className="hero-trust-bar">
            <div className="trust-item">
              <CheckCircle2 size={16} className="ok-icon" />
              <span>Multilingual (EN, HI, MR)</span>
            </div>
            <div className="trust-item">
              <CheckCircle2 size={16} className="ok-icon" />
              <span>Anchor Protection</span>
            </div>
            <div className="trust-item">
              <CheckCircle2 size={16} className="ok-icon" />
              <span>Zero-Judgment Coaching</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Card Preview */}
        <div className="hero-interactive-preview">
          <CoachScene variant="meditate" />
          <div className="interactive-glass-card">
            <div className="preview-top-bar">
              <div className="preview-indicator">
                <span className="live-dot" />
                <span className="preview-label">Interactive Preview</span>
              </div>
              <span className="muted small">Tap to simulate voice check-in</span>
            </div>

            <div className="demo-scenarios-pills">
              {DEMO_PRESETS.map((demo, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleTestDemo(demo)}
                  className={`demo-pill ${simulatedVoice?.title === demo.title ? 'active' : ''}`}
                >
                  <Volume2 size={13} className="inline-icon" />
                  <span>{demo.langLabel}: {demo.title}</span>
                </button>
              ))}
            </div>

            <div className="preview-screen-box">
              <div className="preview-user-bubble">
                <div className="bubble-tag">User Spoke:</div>
                <p>"{simulatedVoice ? simulatedVoice.transcript : DEMO_PRESETS[0].transcript}"</p>
              </div>

              <div className="soundwave-mock">
                <span className="wave-bar h-3" />
                <span className="wave-bar h-6" />
                <span className="wave-bar h-8" />
                <span className="wave-bar h-4" />
                <span className="wave-bar h-7" />
                <span className="wave-bar h-5" />
                <span className="wave-bar h-8" />
                <span className="wave-bar h-3" />
              </div>

              <div className="preview-coach-bubble">
                <div className="bubble-tag coach">Coach Recalibration:</div>
                <p>{simulatedVoice ? simulatedVoice.response : DEMO_PRESETS[0].response}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleLaunchWithDemo(simulatedVoice || DEMO_PRESETS[0])}
              className="btn primary w-full launch-demo-btn"
            >
              <Play size={15} />
              <span>Try this in Voice Coach</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feature Value Props */}
      <section className="features-grid-section"><Reveal>
        <div className="section-header text-center">
          <span className="eyebrow">DESIGNED FOR REAL HUMANS</span>
          <h2 className="section-title">Why VocaLife AI is Different</h2>
          <p className="section-subtitle">
            Most productivity apps shame you when schedules slip. VocaLife adapts to life's chaos with kind, realistic adjustments.
          </p>
        </div>

        <div className="feature-cards-grid">
          <Tilt className="card feature-box">
            <div className="feature-icon-wrapper fi-1">
              <Mic size={24} />
            </div>
            <h3>Natural Voice-First Interface</h3>
            <p className="muted">
              Speak freely without complex form-filling. Speak in English, Hindi, or Marathi while commuting, cooking, or relaxing.
            </p>
          </Tilt>

          <Tilt className="card feature-box">
            <div className="feature-icon-wrapper fi-2">
              <ShieldCheck size={24} />
            </div>
            <h3>Smart Anchor Protection</h3>
            <p className="muted">
              Essential commitments like family dinners, prayers, and doctor appointments stay protected from accidental shifting.
            </p>
          </Tilt>

          <Tilt className="card feature-box">
            <div className="feature-icon-wrapper fi-3">
              <Zap size={24} />
            </div>
            <h3>Dynamic Day Recalibration</h3>
            <p className="muted">
              Running late? Simply tell your coach. Overdue items are gracefully redistributed to keep your energy balanced.
            </p>
          </Tilt>

          <Tilt className="card feature-box">
            <div className="feature-icon-wrapper fi-4">
              <HeartHandshake size={24} />
            </div>
            <h3>Kind, Non-Judgmental Support</h3>
            <p className="muted">
              No guilt trips or red warning alerts. Just gentle next steps designed to get you unstuck with minimum cognitive load.
            </p>
          </Tilt>
        </div>
      </Reveal></section>

      {/* How It Works */}
      <section className="how-it-works-section"><Reveal>
        <div className="section-header text-center">
          <span className="eyebrow">SIMPLE 3-STEP FLOW</span>
          <h2 className="section-title">How It Works</h2>
        </div>

        <div className="steps-row">
          <div className="step-card">
            <div className="step-number">1</div>
            <h4>Share What Happened</h4>
            <p className="muted">
              Hit the mic button and talk about your day, delays, or energy levels in your native tongue.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">2</div>
            <h4>Intelligent Plan Shift</h4>
            <p className="muted">
              VocaLife rearranges non-critical tasks while keeping you in full control of any major moves.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">3</div>
            <h4>Take One Small Step</h4>
            <p className="muted">
              Follow a bite-sized suggestion, regain momentum, and finish your day peacefully.
            </p>
          </div>
        </div>
      </Reveal></section>

      {/* Interactive FAQ Accordion */}
      <section className="faq-section"><Reveal>
        <div className="section-header text-center">
          <span className="eyebrow">COMMON QUESTIONS</span>
          <h2 className="section-title">Frequently Asked Questions</h2>
        </div>

        <div className="faq-accordion">
          {FAQS.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div 
                key={index} 
                className={`faq-item card ${isOpen ? 'open' : ''}`}
                onClick={() => setActiveFaq(isOpen ? null : index)}
              >
                <div className="faq-question">
                  <h4>{faq.q}</h4>
                  <ChevronDown size={18} className={`faq-arrow ${isOpen ? 'rotate-180' : ''}`} />
                </div>
                {isOpen && <p className="faq-answer animate-fade-in">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </Reveal></section>

      {/* Bottom CTA Banner */}
      <section className="bottom-cta-banner"><Reveal>
        <div className="cta-banner-content">
          <span className="eyebrow">START TODAY IN SECONDS</span>
          <h2>Make Today Work for You, Not Against You</h2>
          <p>
            Experience dynamic recalibration and voice-first peace of mind. Free to test right in your browser.
          </p>
          <button 
            type="button" 
            onClick={() => navigateTo('coach')} 
            className="btn primary cta-pulse-btn"
          >
            <Mic size={18} />
            <span>Start Voice Session</span>
          </button>
        </div>
      </Reveal></section>
    </div>
  );
}
