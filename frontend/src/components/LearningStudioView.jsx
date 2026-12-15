import { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  Wand2,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { getSupportLanguage, getTargetLanguage, speakText } from '../constants/languages';
import { translateUi } from '../constants/uiTranslations';

export default function LearningStudioView({
  targetLanguage,
  supportLanguage,
  savedVocabulary,
  onSaveVocab,
  onDeleteVocab,
  onRefreshDashboard,
}) {
  const target = getTargetLanguage(targetLanguage);
  const support = getSupportLanguage(supportLanguage);
  const t = (text) => translateUi(text, supportLanguage);

  const [text, setText] = useState(target.sampleText);
  const [romanization, setRomanization] = useState(target.sampleRomanization);
  const [englishTranslation, setEnglishTranslation] = useState(target.sampleEnglish);
  const [nepaliTranslation, setNepaliTranslation] = useState(target.sampleNepali);
  const [grammarTokens, setGrammarTokens] = useState(target.sampleTokens);
  const [vocabularyCards, setVocabularyCards] = useState(target.sampleVocabulary);
  const [correctionNote, setCorrectionNote] = useState('');

  const [quizDifficulty, setQuizDifficulty] = useState('Easy');
  const [quizQuestions, setQuizQuestions] = useState(target.sampleQuiz);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const [analyzing, setAnalyzing] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [correctLoading, setCorrectLoading] = useState(false);
  const [correctionDetail, setCorrectionDetail] = useState('');
  const [error, setError] = useState('');

  // Reset sample content when the active target language changes
  useEffect(() => {
    const lang = getTargetLanguage(targetLanguage);
    setText(lang.sampleText);
    setRomanization(lang.sampleRomanization);
    setEnglishTranslation(lang.sampleEnglish);
    setNepaliTranslation(lang.sampleNepali);
    setGrammarTokens(lang.sampleTokens);
    setVocabularyCards(lang.sampleVocabulary);
    setQuizQuestions(lang.sampleQuiz);
    setSelectedAnswers({});
    setCorrectionNote('');
    setCorrectionDetail('');
    setError('');
  }, [targetLanguage]);

  const handleResetSample = () => {
    setText(target.sampleText);
    setRomanization(target.sampleRomanization);
    setEnglishTranslation(target.sampleEnglish);
    setNepaliTranslation(target.sampleNepali);
    setGrammarTokens(target.sampleTokens);
    setVocabularyCards(target.sampleVocabulary);
    setQuizQuestions(target.sampleQuiz);
    setSelectedAnswers({});
    setCorrectionNote('');
    setCorrectionDetail('');
    setError('');
  };

  const handleAnalyzeSentence = async () => {
    if (!text.trim()) return;
    setAnalyzing(true);
    setError('');
    try {
      const [studioRes, quizRes] = await Promise.all([
        api.learning.studio({
          text,
          language: targetLanguage,
          explanation_language: supportLanguage,
          difficulty: quizDifficulty,
        }),
        api.learning.quiz({
          content: text.trim().length >= 10 ? text : `${text} (${target.name} sentence practice)`,
          language: targetLanguage,
          difficulty: quizDifficulty,
          number_of_questions: 2,
        }),
      ]);

      const studio = studioRes.studio || {};
      setRomanization(studio.romanization || '');
      setEnglishTranslation(studio.english_translation || '');
      setNepaliTranslation(studio.nepali_translation || '');
      if (Array.isArray(studio.grammar_tokens) && studio.grammar_tokens.length > 0) {
        setGrammarTokens(studio.grammar_tokens);
      }
      if (Array.isArray(studio.vocabulary) && studio.vocabulary.length > 0) {
        setVocabularyCards(studio.vocabulary);
      }
      setCorrectionNote(studio.correction_note || '');

      if (Array.isArray(quizRes.questions) && quizRes.questions.length > 0) {
        setQuizQuestions(quizRes.questions);
        setSelectedAnswers({});
      }
      onRefreshDashboard();
    } catch (err) {
      setError(t(err.message || 'Analysis failed.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDifficultyChange = async (diff) => {
    setQuizDifficulty(diff);
    if (!text.trim()) return;
    setQuizLoading(true);
    setError('');
    try {
      const res = await api.learning.quiz({
        content: text.trim().length >= 10 ? text : `${text} (${target.name} sentence practice)`,
        language: targetLanguage,
        difficulty: diff,
        number_of_questions: 2,
      });
      if (Array.isArray(res.questions) && res.questions.length > 0) {
        setQuizQuestions(res.questions);
        setSelectedAnswers({});
      }
    } catch (err) {
      setError(t(err.message || 'Could not refresh quiz.'));
    } finally {
      setQuizLoading(false);
    }
  };

  const handleCheckCorrection = async () => {
    if (!text.trim()) return;
    setCorrectLoading(true);
    setError('');
    try {
      const res = await api.learning.correct({
        text,
        language: targetLanguage,
      });
      setCorrectionDetail(res.result || '');
      onRefreshDashboard();
    } catch (err) {
      setError(t(err.message || 'Sentence check failed.'));
    } finally {
      setCorrectLoading(false);
    }
  };

  const findSavedEntry = (word) =>
    savedVocabulary.find((item) => item.word === word && item.language === targetLanguage);

  const toggleBookmark = async (card) => {
    const existing = findSavedEntry(card.word);
    if (existing) {
      await onDeleteVocab(existing.id);
    } else {
      await onSaveVocab({
        word: card.word,
        reading: card.reading || '',
        meaning: card.meaning,
        example: card.example || '',
        language: targetLanguage,
        level: card.level || 'Study',
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Studio Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            <span className="text-slate-500 font-semibold mr-1.5">{target.badge}</span>
            {target.name} {t('Learning & Grammar Studio')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('Powered by Gemini & Groq Prompts • Explanations in')}{' '}
            <span className="font-semibold text-teal-700">{support.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetSample}
            className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('Reset Sample')}</span>
          </button>
          <button
            type="button"
            onClick={handleCheckCorrection}
            disabled={correctLoading || analyzing}
            className="px-3 py-2 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 text-xs font-semibold text-teal-800 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
          >
            {correctLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
            <span>{t('Check Grammar')}</span>
          </button>
          <button
            type="button"
            onClick={handleAnalyzeSentence}
            disabled={analyzing}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-200 transition cursor-pointer"
          >
            {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{analyzing ? t('Analyzing...') : t('Analyze Sentence')}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Top Row: Target Text + Bilingual Translation Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Target Text Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                {t('Target Text ({language})').replace('{language}', target.native)}
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                {t('Script: {script}').replace('{script}', target.script)}
              </span>
            </div>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('Enter {language} text to translate and analyze...').replace('{language}', target.name)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white p-3.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 resize-y"
            />
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <p className="text-xs italic text-slate-500 truncate">
              {romanization || t('Click "Analyze Sentence" for phonetic reading')}
            </p>
            <button
              type="button"
              onClick={() => speakText(text, targetLanguage)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-indigo-700 flex items-center gap-1.5 shrink-0 transition cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t('Listen')}</span>
            </button>
          </div>
        </div>

        {/* Bilingual Translation Output */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-teal-700 uppercase">
              {t('Bilingual Translation Output')}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-[10px] font-bold text-teal-700">
              {t('EN + NE Ready')}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1">
              {t('GB English Translation')}
            </p>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              {englishTranslation || '—'}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5">
            <p className="text-[10px] font-bold tracking-wider text-emerald-700 uppercase mb-1">
              {t('NP नेपाली अनुवाद (Nepali)')}
            </p>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              {nepaliTranslation || '—'}
            </p>
          </div>

          {(correctionNote || correctionDetail) && (
            <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/60 p-3 text-xs text-indigo-900 whitespace-pre-line">
              <span className="font-bold block mb-0.5">{t('Grammar & Naturalness Note:')}</span>
              {correctionDetail || correctionNote}
            </div>
          )}
        </div>
      </div>

      {/* Middle Row: Sentence Structure & Grammar Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900">{t('Sentence Structure & Grammar Breakdown')}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('Token-by-token syntactic explanation in {language}').replace('{language}', support.name)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {grammarTokens.map((tok, idx) => (
            <div
              key={`${tok.token}-${idx}`}
              className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3.5 flex flex-col gap-2"
            >
              <p className="text-sm font-bold text-indigo-700">{tok.token}</p>
              <span className="inline-block self-start px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                {tok.tag}
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">{tok.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Row: Key Vocabulary Cards + Practice Quiz */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Key Vocabulary Cards */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">{t('Key Vocabulary Cards')}</h3>
            <span className="text-xs text-slate-400">{t('Click bookmark to save')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {vocabularyCards.map((card, idx) => {
              const saved = Boolean(findSavedEntry(card.word));
              return (
                <div
                  key={`${card.word}-${idx}`}
                  className="rounded-xl border border-slate-200/90 p-3.5 flex flex-col justify-between bg-white hover:border-indigo-200 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-base font-bold text-slate-900">{card.word}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{card.reading}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(card)}
                        title={t(saved ? 'Remove bookmark' : 'Save to SQLite vocabulary')}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center border transition cursor-pointer ${
                          saved
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <p className="text-xs font-bold text-teal-700 mt-2.5">{card.meaning}</p>
                    {card.example && (
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">“{card.example}”</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Practice Quiz */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-bold text-slate-900">{t('Practice Quiz')}</h3>
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100">
              {['Easy', 'Medium', 'Hard'].map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => handleDifficultyChange(diff)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                    quizDifficulty === diff
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t(diff)}
                </button>
              ))}
            </div>
          </div>

          {quizLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>{t('Generating {difficulty} quiz questions...').replace('{difficulty}', t(quizDifficulty))}</span>
            </div>
          ) : (
            <div className="space-y-4">
              {quizQuestions.map((q, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                return (
                  <div
                    key={qIdx}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 space-y-2.5"
                  >
                    <p className="text-xs font-bold text-slate-900 leading-relaxed">{q.question}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt) => {
                        const isPicked = chosen === opt;
                        const isCorrect = opt === q.correct_answer;
                        let style = 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300';
                        if (chosen) {
                          if (isCorrect) {
                            style = 'bg-emerald-50 border-emerald-400 text-emerald-800 font-semibold';
                          } else if (isPicked) {
                            style = 'bg-rose-50 border-rose-400 text-rose-800';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: opt }))}
                            className={`px-3 py-2 rounded-lg border text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${style}`}
                          >
                            <span>{opt}</span>
                            {chosen && isCorrect && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                            {chosen && isPicked && !isCorrect && <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && q.explanation && (
                      <p className="text-[11px] text-slate-600 bg-white rounded-lg border border-slate-200/70 px-3 py-2">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
