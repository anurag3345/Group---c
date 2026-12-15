import { BookOpen, Languages, LayoutGrid, LogOut, MessageSquare } from 'lucide-react';
import { getSupportLanguage, getTargetLanguage } from '../constants/languages';
import { translateUi } from '../constants/uiTranslations';

const MODULES = [
  { id: 'dashboard', label: 'Dashboard & Progress', icon: LayoutGrid },
  { id: 'studio', label: 'Multilingual Learning Studio', icon: Languages },
  { id: 'reading', label: 'AI Reading & PDF Assistant', icon: BookOpen },
  { id: 'coach', label: 'Conversation & Interview Coach', icon: MessageSquare },
];

export default function Sidebar({
  activeModule,
  onSelectModule,
  targetLanguage,
  supportLanguage,
  apiHealth,
  dailyGoalPercent,
  onSignOut,
}) {
  const target = getTargetLanguage(targetLanguage);
  const support = getSupportLanguage(supportLanguage);
  const t = (text) => translateUi(text, supportLanguage);

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-4">
      {/* Platform Modules */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs">
        <p className="px-2.5 pb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          {t('Platform Modules')}
        </p>
        <nav className="space-y-1">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span className="leading-snug">{t(mod.label)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Session Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            {t('Active Session')}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
              apiHealth?.status === 'ok' ? 'text-emerald-600' : 'text-amber-600'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                apiHealth?.status === 'ok' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {apiHealth?.status === 'ok' ? t('API Ready') : t('Connecting...')}
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">{t('Target Language')}</span>
            <span className="font-bold text-slate-800">
              {target.badge} {target.name}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">{t('Support Mode')}</span>
            <span className="font-bold text-teal-700">{support.name}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">{t('AI Engines')}</span>
            <span className="font-semibold text-slate-800">
              {apiHealth?.ai_provider
                ? `${apiHealth.ai_provider.toUpperCase()} ${t('API Ready')}`
                : t('Gemini + Groq')}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">{t('Daily Goal')}</span>
            <span className="font-bold text-indigo-700">{dailyGoalPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full polyglot-btn-gradient transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(4, dailyGoalPercent))}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-500" />
          <span>{t('Sign Out')}</span>
        </button>
      </div>
    </aside>
  );
}
