import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api/client';
import { translateUi } from '../constants/uiTranslations';

export default function SettingsModal({ user, supportLanguage, onClose, onSaved }) {
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [targetLang, setTargetLang] = useState(user?.preferred_target_language || 'ja');
  const [supportLang, setSupportLang] = useState(user?.explanation_language || 'en');
  const [dailyGoal, setDailyGoal] = useState(user?.daily_goal_target || 50);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const t = (text) => translateUi(text, supportLanguage);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await api.auth.updateMe({
        full_name: fullName,
        preferred_target_language: targetLang,
        explanation_language: supportLang,
        daily_goal_target: Number(dailyGoal),
      });
      onSaved(res.user);
      onClose();
    } catch (err) {
      setError(t(err.message || 'Could not update settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">{t('Account & Language Settings')}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Full Name')}</label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('Default Target Language')}
              </label>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200"
              >
                <option value="ja">JP Japanese</option>
                <option value="ko">KR Korean</option>
                <option value="es">ES Spanish</option>
                <option value="en">US English</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('Explanation Language')}
              </label>
              <select
                value={supportLang}
                onChange={(e) => setSupportLang(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200"
              >
                <option value="en">GB English</option>
                <option value="ne">NP Nepali (नेपाली)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('Daily XP Goal ({goal} XP)').replace('{goal}', dailyGoal)}
            </label>
            <input
              type="range"
              min="20"
              max="200"
              step="10"
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              {t('Cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving ? t('Saving...') : t('Save Preferences')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
