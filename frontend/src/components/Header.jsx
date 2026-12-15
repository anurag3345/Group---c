import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Settings, Sparkles } from 'lucide-react';
import { SUPPORT_LANGUAGES, TARGET_LANGUAGES, getTargetLanguage } from '../constants/languages';
import { translateUi } from '../constants/uiTranslations';

function getInitials(name = 'Student') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function Header({
  user,
  targetLanguage,
  onTargetLanguageChange,
  supportLanguage,
  onSupportLanguageChange,
  onOpenSettings,
  onSignOut,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeTarget = getTargetLanguage(targetLanguage);
  const t = (text) => translateUi(text, supportLanguage);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl polyglot-gradient flex items-center justify-center shadow-sm shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-slate-900 tracking-tight">Polyglot AI</span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              {t('Student Workspace')}
            </span>
          </div>
          <p className="hidden md:block text-[11px] text-slate-500 truncate">
            {t('Multilingual Learning, Reading & Conversation Assistant')}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Target Language Selector */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
          <span className="text-[11px] font-medium text-slate-500 px-2">{t('Target:')}</span>
          {TARGET_LANGUAGES.map((lang) => {
            const active = lang.id === targetLanguage;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => onTargetLanguageChange(lang.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white/80'
                }`}
              >
                <span className={`text-[10px] font-bold ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                  {lang.badge}
                </span>
                <span>{lang.name}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile/Tablet Target Select */}
        <select
          aria-label={t('Target language')}
          value={targetLanguage}
          onChange={(e) => onTargetLanguageChange(e.target.value)}
          className="lg:hidden px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
        >
          {TARGET_LANGUAGES.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.badge} {lang.name}
            </option>
          ))}
        </select>

        {/* Explanation / Support Mode Pill */}
        <div className="flex items-center p-0.5 rounded-full border border-teal-500/60 bg-teal-50/40">
          {SUPPORT_LANGUAGES.map((sup) => {
            const active = sup.id === supportLanguage;
            return (
              <button
                key={sup.id}
                type="button"
                onClick={() => onSupportLanguageChange(sup.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-teal-800 hover:bg-teal-100/70'
                }`}
              >
                <span className="text-[10px] opacity-80">{sup.badge}</span>
                <span>{sup.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-slate-200 hover:border-slate-300 bg-white transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-indigo-900 text-white text-xs font-bold flex items-center justify-center">
              {getInitials(user?.full_name)}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <div className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                {user?.full_name || t('Student')}
              </div>
              <div className="text-[10px] text-slate-500">
                {activeTarget.badge} {activeTarget.name}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white shadow-xl border border-slate-200/90 py-2 z-50">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-sm font-bold text-slate-900 truncate">{user?.full_name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                  {t('Student Learner')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSettings();
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>{t('Account & Language Settings')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('Sign Out')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
