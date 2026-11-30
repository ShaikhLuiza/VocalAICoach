import React from 'react';
import { Logo } from '../common/Logo';
import { useApp } from '../../context/AppContext';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  const { navigateTo } = useApp();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-brand-column">
          <Logo size={32} />
          <p className="footer-desc">
            Multilingual voice-first life coach, daily planner, and dynamic schedule recovery. Built for real, unpredictable everyday lives.
          </p>
          <div className="status-pill active footer-runtime-pill">
            <span className="live-dot" />
            <ShieldCheck size={13} />
            <span>Local Engine: Active (Zero-Key Mode)</span>
          </div>
        </div>

        <div className="footer-links-group">
          <div className="footer-col">
            <h5 className="footer-col-title">Navigation</h5>
            <ul className="footer-links-list">
              <li><button type="button" onClick={() => navigateTo('home')}>Home</button></li>
              <li><button type="button" onClick={() => navigateTo('dashboard')}>Dashboard</button></li>
              <li><button type="button" onClick={() => navigateTo('schedule')}>Daily Planner</button></li>
              <li><button type="button" onClick={() => navigateTo('goals')}>Goals</button></li>
              <li><button type="button" onClick={() => navigateTo('tracker')}>Habits &amp; Tracker</button></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5 className="footer-col-title">Reflect &amp; Review</h5>
            <ul className="footer-links-list">
              <li><button type="button" onClick={() => navigateTo('journal')}>Daily Journal</button></li>
              <li><button type="button" onClick={() => navigateTo('weekly-report')}>Weekly Report</button></li>
              <li><button type="button" onClick={() => navigateTo('coach')}>Voice Assistant</button></li>
              <li><button type="button" onClick={() => navigateTo('history')}>Activity Log</button></li>
              <li><button type="button" onClick={() => navigateTo('settings')}>Settings &amp; Backup</button></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5 className="footer-col-title">Privacy &amp; System</h5>
            <ul className="footer-links-list">
              <li><span>100% Client-Side Rules</span></li>
              <li><span>Zero-Key Architecture</span></li>
              <li><span>Anchor Protection</span></li>
              <li><span>Web Speech Synthesis</span></li>
              <li><span>Local Data Persistence</span></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="footer-copy">
          © {new Date().getFullYear()} VocaLife AI. Everyday access for all.
        </div>
        <div className="footer-extra-links">
          <span>Zero Paid Services</span>
          <span>·</span>
          <span>No External AI APIs</span>
          <span>·</span>
          <span>Pure JavaScript Logic</span>
        </div>
      </div>
    </footer>
  );
}
