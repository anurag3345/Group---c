import { Award, BookOpen, Bookmark, FileText, Flame, Languages, MessageSquare, Mic } from 'lucide-react';
import { getTargetLanguage } from '../constants/languages';
import { translateUi } from '../constants/uiTranslations';

export default function DashboardView({
  user,
  targetLanguage,
  dashboard,
  onNavigate,
  onDeleteVocab,
  supportLanguage,
}) {
  const target = getTargetLanguage(targetLanguage);
  const t = (text) => translateUi(text, supportLanguage);
  const stats = dashboard?.stats || {
    streak_days: 1,
    xp_today: 0,
    saved_vocab_count: 0,
    pdfs_analyzed: 0,
    mcqs_generated: 0,
    coach_score: 0,
  };
  const recentVocab = dashboard?.recent_vocabulary || [];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="polyglot-gradient rounded-2xl p-6 sm:p-8 text-white shadow-md shadow-indigo-200/50">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-medium mb-4">
          <Flame className="w-3.5 h-3.5 text-amber-300" />
          <span>
            {t('{days}-Day Learning Streak • Signed in as {name}')
              .replace('{days}', stats.streak_days)
              .replace('{name}', user?.full_name || t('Student'))}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
          {t('Welcome back, {name}! Ready for {language}?')
            .replace('{name}', user?.full_name || t('Student'))
            .replace('{language}', target.name)}
        </h1>
        <p className="text-sm text-indigo-100/90 max-w-2xl mb-6 leading-relaxed">
          {t('Combine grammar breakdowns, PDF study summaries, and AI interview coaching in one unified workspace.')}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Languages className="w-4 h-4" />
            <span>{t('Start Learning Studio')}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('coach')}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-2 transition cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            <span>{t('Practice Speaking')}</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">{t('Daily Streak')}</p>
            <p className="text-xl font-extrabold text-slate-900">{t('{count} Days').replace('{count}', stats.streak_days)}</p>
            <p className="text-[11px] font-semibold text-emerald-600">{t('+{count} XP today').replace('{count}', stats.xp_today)}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
            <Bookmark className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">{t('Saved Vocab')}</p>
            <p className="text-xl font-extrabold text-slate-900">{t('{count} Words').replace('{count}', stats.saved_vocab_count)}</p>
            <p className="text-[11px] text-slate-500">{t('Across 5 languages')}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">{t('PDFs Analyzed')}</p>
            <p className="text-xl font-extrabold text-slate-900">{t('{count} Docs').replace('{count}', stats.pdfs_analyzed)}</p>
            <p className="text-[11px] text-slate-500">{t('{count} MCQs generated').replace('{count}', stats.mcqs_generated)}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">{t('Coach Score')}</p>
            <p className="text-xl font-extrabold text-slate-900">{stats.coach_score || 0}%</p>
            <p className="text-[11px] font-semibold text-emerald-600">
              {(stats.coach_score || 0) >= 75 ? t('Interview Ready') : t('Keep Practicing')}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Split: Core Modules + Recent Vocabulary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Core Learning Modules */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">{t('Core Learning Modules')}</h2>
            <span className="text-xs text-slate-400">{t('Select a module to begin')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between hover:border-indigo-200 hover:shadow-sm transition">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  <Languages className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t('Multilingual Studio')}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  {t('Translate, inspect grammar tokens & take tiered quizzes.')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 text-left cursor-pointer"
              >
                {t('Open Module ›')}
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between hover:border-emerald-200 hover:shadow-sm transition">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t('Reading & PDF AI')}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  {t('Extract summaries, 5 key terms & 5 interactive MCQs.')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reading')}
                className="text-xs font-bold text-teal-600 hover:text-teal-800 text-left cursor-pointer"
              >
                {t('Open Module ›')}
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between hover:border-purple-200 hover:shadow-sm transition">
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t('AI Interview Coach')}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  {t('Chat or speak with live grammar & clarity scoring.')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('coach')}
                className="text-xs font-bold text-purple-600 hover:text-purple-800 text-left cursor-pointer"
              >
                {t('Open Module ›')}
              </button>
            </div>
          </div>
        </div>

        {/* Recent Vocabulary */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">{t('Recent Vocabulary')}</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              {t('SQLite Synced')}
            </span>
          </div>

          {recentVocab.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
              <p className="text-xs text-slate-500">
                {t('No saved words yet. Bookmark vocabulary cards in the Learning Studio!')}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {recentVocab.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">{item.word}</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-200/70 text-[10px] font-semibold text-slate-600">
                        {item.level || item.language.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{item.meaning}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteVocab(item.id)}
                    title={t('Remove from saved vocabulary')}
                    className="w-8 h-8 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 flex items-center justify-center shrink-0 transition cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
