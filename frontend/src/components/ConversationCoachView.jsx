import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Volume2,
} from 'lucide-react';
import { api } from '../api/client';
import { getTargetLanguage, speakText } from '../constants/languages';
import { translateUi } from '../constants/uiTranslations';

const DEFAULT_EVALUATION = {
  overall_score: 88,
  grammar_accuracy: 92,
  vocabulary_range: 84,
  sentence_clarity: 90,
  answer_relevance: 86,
  key_strength: 'Natural use of polite form and clear context.',
  suggested_improvement: 'Try adding a connecting clause to expand your sentence complexity.',
};

export default function ConversationCoachView({ targetLanguage, supportLanguage, onRefreshDashboard }) {
  const target = getTargetLanguage(targetLanguage);
  const t = (text) => translateUi(text, supportLanguage);
  const [mode, setMode] = useState('chat'); // 'chat' | 'interview'
  const [role, setRole] = useState('Software Engineer');
  const [interviewQuestion, setInterviewQuestion] = useState(target.sampleInterviewQuestion);

  const [messages, setMessages] = useState(target.initialChat);
  const [input, setInput] = useState('');
  const [evaluation, setEvaluation] = useState(DEFAULT_EVALUATION);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const lang = getTargetLanguage(targetLanguage);
    setMessages(lang.initialChat);
    setInterviewQuestion(lang.sampleInterviewQuestion);
    setEvaluation(DEFAULT_EVALUATION);
    setError('');
  }, [targetLanguage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleToggleVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      // Graceful fallback simulation when browser lacks Web SpeechRecognition
      setInput(target.sampleText);
      setError(t('Browser SpeechRecognition is unavailable; inserted a sample phrase you can edit or send.'));
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setError('');
    const recognition = new SpeechRec();
    recognition.lang = target.bcp47;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => {
      setListening(false);
      setError(t('Microphone permission denied or speech not recognized.'));
    };
    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);
    setError('');

    try {
      let res;
      if (mode === 'chat') {
        const contextPayload = nextHistory.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        }));
        res = await api.conversation.chat({
          message: trimmed,
          language: targetLanguage,
          conversation_context: contextPayload,
        });
      } else {
        res = await api.conversation.interview({
          answer: trimmed,
          question: interviewQuestion,
          role,
          language: targetLanguage,
        });
      }

      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply || res.feedback || 'Great effort! Keep practicing.',
        romanization: res.romanization || '',
        translation: res.translation || (mode === 'interview' ? res.feedback : ''),
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (res.evaluation) {
        setEvaluation(res.evaluation);
      }
      onRefreshDashboard();
    } catch (err) {
      setError(t(err.message || 'Could not reach AI Coach.'));
    } finally {
      setSending(false);
    }
  };

  const rubricBars = [
    { label: t('Grammar Accuracy'), value: evaluation.grammar_accuracy, color: 'bg-indigo-600' },
    { label: t('Vocabulary Range'), value: evaluation.vocabulary_range, color: 'bg-teal-600' },
    { label: t('Sentence Clarity'), value: evaluation.sentence_clarity, color: 'bg-sky-500' },
    { label: t('Answer Relevance'), value: evaluation.answer_relevance, color: 'bg-purple-600' },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Main Chat / Interview Column */}
      <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col min-h-[560px] max-h-[720px]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
              AI
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                <span className="text-slate-400 mr-1.5">{target.badge}</span>
                {target.name} {t('AI Coach')}
              </h2>
              <p className="text-[11px] text-slate-500">
                {mode === 'chat'
                  ? t('Everyday Casual Conversation Mode')
                  : t('Structured Interview Coaching Mode')}
              </p>
            </div>
          </div>

          <div className="flex items-center p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'chat' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t('Everyday Chat')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('interview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'interview' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>{t('Interview Practice')}</span>
            </button>
          </div>
        </div>

        {/* Interview Role & Question Banner */}
        {mode === 'interview' && (
          <div className="px-5 py-3 bg-indigo-50/50 border-b border-indigo-100 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-4">
              <label className="block text-[10px] font-bold uppercase text-indigo-700 mb-1">
                {t('Target Role')}
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white text-xs font-semibold text-slate-800"
              />
            </div>
            <div className="sm:col-span-8">
              <label className="block text-[10px] font-bold uppercase text-indigo-700 mb-1">
                {t('Interview Question')}
              </label>
              <input
                type="text"
                value={interviewQuestion}
                onChange={(e) => setInterviewQuestion(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white text-xs text-slate-800"
              />
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/40">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200/90 text-slate-900 rounded-bl-sm'
                  }`}
                >
                  <p className="text-sm font-medium whitespace-pre-line">
                    {msg.content}
                    {!isUser && msg.romanization ? ` (${msg.romanization})` : ''}
                  </p>

                  {!isUser && msg.translation && (
                    <p className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500 whitespace-pre-line">
                      {msg.translation}
                    </p>
                  )}

                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => speakText(msg.content, targetLanguage)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>{t('Listen')}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>{t('Evaluating & composing reply...')}</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div className="mx-5 mb-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-800">
            {error}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-200/80 bg-white flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleVoice}
            title={t('Voice input')}
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition cursor-pointer ${
              listening
                ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-indigo-600'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'chat'
                ? t('Reply in {language} or click mic to simulate voice...').replace('{language}', target.name)
                : t('Type your {role} interview answer in {language}...').replace('{role}', role).replace('{language}', target.name)
            }
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          />

          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <span>{t('Send')}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Right Column: Live Feedback & Scoring */}
      <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-5">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{t('Live Feedback & Scoring')}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{t('Real-time AI evaluation rubric')}</p>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100 text-center">
              <p className="text-base font-extrabold text-indigo-700 leading-none">
                {evaluation.overall_score}
              </p>
              <p className="text-[9px] font-bold tracking-wider text-indigo-500 uppercase mt-0.5">
                {t('Score')}
              </p>
            </div>
          </div>

          <div className="space-y-3.5">
            {rubricBars.map((bar) => (
              <div key={bar.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-600">{bar.label}</span>
                  <span className="font-bold text-slate-900">{bar.value}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${bar.color} transition-all duration-500`}
                    style={{ width: `${bar.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('Key Strength')}</span>
            </div>
            <p className="text-xs text-emerald-900/90 leading-relaxed">
              {evaluation.key_strength}
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 mb-1">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>{t('Suggested Improvement')}</span>
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              {evaluation.suggested_improvement}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>{t('Prompt Mode: {mode}').replace('{mode}', t(mode === 'chat' ? 'Natural Flow' : 'Interview Rubric'))}</span>
          <span className="font-semibold text-teal-700">{t('SQLite Logged')}</span>
        </div>
      </div>
    </div>
  );
}
