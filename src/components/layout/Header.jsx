import React, { useState } from 'react';
import { useApp, MODES } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import {
  RefreshCw,
  Globe,
  Palette,
  LogOut,
  LogIn,
  Home,
  LayoutDashboard,
  Calendar,
  HeartPulse,
  Mic,
  Activity,
  Menu,
  X,
  Target,
  BookOpen,
  FileText,
  Settings,
  MoreHorizontal,
  Compass
} from 'lucide-react';

// Streamlined Primary Tabs: Only 5 core views
const PRIMARY_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'schedule', label: 'Planner', icon: Calendar },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'tracker', label: 'Tracker', icon: HeartPulse },
  { id: 'coach', label: 'Coach', icon: Mic }
];

// Secondary views placed inside clean 'More' popover
const SECONDARY_TABS = [
  { id: 'journal', label: 'Daily Journal', icon: BookOpen },
  { id: 'weekly-report', label: 'Weekly Report', icon: FileText },
  { id: 'history', label: 'Activity Log', icon: Activity },
  { id: 'settings', label: 'Settings & Profile', icon: Settings },
  { id: 'onboarding', label: 'Recalibrate Rhythm', icon: Compass }
];

const MODE_LABEL = {
  aurora: 'Aurora',
  sunrise: 'Sunrise',
  midnight: 'Midnight',
  forest: 'Forest',
  focus: 'Focus'
};

export function Header() {
  const {
    language,
    setLanguage,
    handleReset,
    loading,
    navigateTo,
    activeView,
    user,
    logout,
    mode,
    setMode
  } = useApp();

  const [open, setOpen] = useState(false);
  const [modes, setModes] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const go = (v) => {
    navigateTo(v);
    setOpen(false);
    setMoreMenuOpen(false);
  };

  const isSecondaryActive = SECONDARY_TABS.some((t) => t.id === activeView);

  return (
    <header className="topbar">
      <button
        type="button"
        className="brand-btn"
        onClick={() => go(user ? 'dashboard' : 'home')}
        aria-label="VocaLife AI home"
      >
        <Logo size={36} />
      </button>

      {/* Main Navigation - Streamlined to 5 core items */}
      <nav className={`main-nav ${open ? 'open' : ''}`} aria-label="Main navigation">
        {!user && (
          <button
            type="button"
            className={`nav-tab ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => go('home')}
          >
            <Home size={15} />
            <span>Home</span>
          </button>
        )}

        {user &&
          PRIMARY_TABS.map((t) => {
            const I = t.icon;
            const on = activeView === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`nav-tab ${on ? 'active' : ''}`}
                aria-current={on ? 'page' : undefined}
                onClick={() => go(t.id)}
              >
                <I size={15} />
                <span>{t.label}</span>
              </button>
            );
          })}

        {/* Clean 'More' Dropdown for secondary pages */}
        {user && (
          <div className="nav-more-wrap">
            <button
              type="button"
              className={`nav-tab ${isSecondaryActive ? 'active' : ''}`}
              onClick={() => setMoreMenuOpen(!moreMenuOpen)}
              aria-expanded={moreMenuOpen}
              aria-haspopup="menu"
            >
              <MoreHorizontal size={15} />
              <span>More</span>
            </button>

            {moreMenuOpen && (
              <div className="nav-more-pop animate-slide-up" role="menu">
                {SECONDARY_TABS.map((t) => {
                  const I = t.icon;
                  const on = activeView === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="menuitem"
                      className={`nav-more-item ${on ? 'on' : ''}`}
                      onClick={() => go(t.id)}
                    >
                      <I size={14} className="text-accent" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>

      <div className="controls-inline">
        {/* Mode / Theme Selector */}
        <div className="mode-wrap">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setModes(!modes)}
            aria-expanded={modes}
            aria-label="Choose mode"
            title="Theme Mode"
          >
            <Palette size={15} />
            <span className="hide-sm">{MODE_LABEL[mode]}</span>
          </button>
          {modes && (
            <div className="mode-pop" role="menu">
              {MODES.map((m) => (
                <button
                  key={m}
                  role="menuitemradio"
                  aria-checked={mode === m}
                  className={`mode-opt ${mode === m ? 'on' : ''}`}
                  onClick={() => {
                    setMode(m);
                    setModes(false);
                  }}
                >
                  <i className={`swatch sw-${m}`} />
                  {MODE_LABEL[m]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Language Selector */}
        <div className="language-selector-wrap">
          <Globe size={14} />
          <label htmlFor="langSelect" className="sr-only">
            Language
          </label>
          <select
            id="langSelect"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="select-custom"
          >
            <option value="en-IN">English</option>
            <option value="hi-IN">हिन्दी</option>
            <option value="mr-IN">मराठी</option>
          </select>
        </div>

        {/* Reset / Recalibrate Schedule */}
        {user && (
          <button
            id="resetBtn"
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="icon-btn hide-sm"
            title="Recalibrate Schedule to Daily Baseline"
          >
            <RefreshCw size={13} className={loading ? 'spin-icon' : ''} />
            <span>Reset Day</span>
          </button>
        )}

        {/* User Profile / Logout */}
        {user ? (
          <div className="user-chip">
            <span
              className="avatar cursor-pointer"
              onClick={() => go('settings')}
              title="Open Settings & Profile"
            >
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <span
              className="hide-sm cursor-pointer"
              onClick={() => go('settings')}
              title="Open Settings & Profile"
            >
              {user.name.split(' ')[0]}
            </span>
            <button
              type="button"
              className="icon-only"
              onClick={logout}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button type="button" className="btn primary" onClick={() => go('auth')}>
            <LogIn size={14} />
            <span>Log In</span>
          </button>
        )}

        {/* Burger Button for Mobile */}
        <button
          type="button"
          className="icon-only burger"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
