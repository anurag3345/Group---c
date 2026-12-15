import { useRef, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { getSupportLanguage } from '../constants/languages';
import { translateUi } from '../constants/uiTranslations';

const SAMPLE_DOCUMENTS = [
  {
    id: 'ai-edu',
    title: 'Artificial Intelligence in Education.pdf',
    shortLabel: 'Artificial Intelligenc...',
    meta: '4 Pages • Sample Study Material',
    text: `Artificial Intelligence (AI) is rapidly transforming modern education by enabling personalized learning pathways. Unlike traditional one-size-fits-all classrooms, adaptive AI tutors analyze a student's strengths, error patterns, and pacing to deliver tailored exercises in real time. Furthermore, Large Language Models (LLMs) assist students in summarizing dense academic literature, practicing foreign languages through interactive dialogue, and generating self-assessment quizzes. However, educators emphasize that AI should complement—not replace—human teachers and critical thinking skills.`,
    structured: {
      summary:
        'AI is reshaping education through adaptive, personalized tutoring and instant feedback powered by LLMs. While it helps students summarize texts and practice languages, experts stress it should complement—not replace—human teachers and critical thinking.',
      bilingual_summary:
        'आर्टिफिसियल इन्टेलिजेन्स (AI) ले विद्यार्थीको क्षमता अनुसार व्यक्तिगत सिकाइ र तत्काल प्रतिक्रिया प्रदान गरेर आधुनिक शिक्षामा परिवर्तन ल्याइरहेको छ। यसले भाषा अभ्यास र सारांश तयार गर्न मद्दत गरे तापनि विज्ञहरूले मानव शिक्षक र आलोचनात्मक सोचलाई प्रतिस्थापन नगरी सहयोगीको रूपमा प्रयोग गर्नुपर्नेमा जोड दिएका छन्।',
      key_terms: [
        { term: 'Adaptive AI Tutors', reading: 'Educational Tech', meaning: 'Systems that tailor exercises to each learner’s pace and errors.', context: 'Adaptive AI tutors analyze a student’s strengths.' },
        { term: 'Personalized Learning', reading: 'Pedagogy', meaning: 'Customizing instruction based on individual student needs.', context: 'Enabling personalized learning pathways.' },
        { term: 'Large Language Models', reading: 'LLMs', meaning: 'Deep learning models trained to understand and generate human text.', context: 'LLMs assist students in summarizing dense literature.' },
        { term: 'Self-Assessment', reading: 'Study Skill', meaning: 'Evaluating one’s own understanding using quizzes and checks.', context: 'Generating self-assessment quizzes.' },
        { term: 'Critical Thinking', reading: 'Cognitive Skill', meaning: 'Objective analysis and evaluation of information before accepting it.', context: 'Complement human teachers and critical thinking.' },
      ],
      mcqs: [
        {
          question: 'How do adaptive AI tutors differ from traditional classrooms?',
          options: [
            'They eliminate all homework',
            'They adjust exercises in real time to each student’s strengths and errors',
            'They only grade multiple-choice exams',
            'They replace school buildings entirely',
          ],
          correct_answer: 'They adjust exercises in real time to each student’s strengths and errors',
          explanation: 'The passage states adaptive AI tutors analyze strengths, error patterns, and pacing to tailor exercises.',
        },
        {
          question: 'Which task are Large Language Models (LLMs) mentioned as helping with?',
          options: [
            'Repairing classroom hardware',
            'Summarizing dense literature and practicing languages',
            'Managing school bus schedules',
            'Replacing laboratory equipment',
          ],
          correct_answer: 'Summarizing dense literature and practicing languages',
          explanation: 'LLMs assist with summarizing dense academic text, language dialogue, and quiz generation.',
        },
        {
          question: 'What caution do educators emphasize regarding AI in education?',
          options: [
            'AI should never be used for languages',
            'AI should complement rather than replace human teachers',
            'Students should avoid self-assessment quizzes',
            'AI only works in university courses',
          ],
          correct_answer: 'AI should complement rather than replace human teachers',
          explanation: 'Educators stress AI must support—not replace—teachers and critical thinking.',
        },
        {
          question: 'What does "one-size-fits-all" refer to in the passage?',
          options: [
            'Uniform classroom pacing that ignores individual differences',
            'Adaptive software interfaces',
            'Bilingual dictionary tools',
            'Standardized PDF formatting',
          ],
          correct_answer: 'Uniform classroom pacing that ignores individual differences',
          explanation: 'Traditional classrooms often deliver identical material at the same pace for everyone.',
        },
        {
          question: 'Which skill must remain central alongside AI study tools?',
          options: ['Critical thinking', 'Memorizing raw URLs', 'Manual typesetting', 'Ignoring feedback'],
          correct_answer: 'Critical thinking',
          explanation: 'The final sentence highlights preserving human teachers and critical thinking.',
        },
      ],
      simple_explanation:
        'Think of AI in education like a smart study coach sitting beside you. Instead of giving every student the exact same worksheet, it notices where you make mistakes and gives you targeted practice—while your teacher and your own critical thinking remain in charge.',
    },
  },
  {
    id: 'glaciers',
    title: 'Himalayan Glaciers Research.pdf',
    shortLabel: 'Himalayan Glaciers Res...',
    meta: '6 Pages • Sample Study Material',
    text: `Glaciers across the Hindu Kush Himalaya (HKH) region act as vital freshwater reservoirs, feeding ten major Asian river systems that sustain over one billion people downstream. Recent satellite observations indicate accelerating ice loss driven by rising regional temperatures and black carbon deposition on snow surfaces, which lowers albedo and increases solar heat absorption. Rapid glacier retreat also expands unstable moraine-dammed glacial lakes, heightening the risk of Glacial Lake Outburst Floods (GLOFs) for mountain communities in Nepal and neighboring countries.`,
    structured: {
      summary:
        'Himalayan glaciers supply freshwater to major Asian rivers supporting over a billion people. Rising temperatures and black carbon are accelerating melt, increasing the danger of Glacial Lake Outburst Floods (GLOFs) in mountain regions like Nepal.',
      bilingual_summary:
        'हिन्दुकुश हिमालय क्षेत्रका हिमनदीहरू एक अर्बभन्दा बढी मानिसलाई स्वच्छ पानी उपलब्ध गराउने प्रमुख स्रोत हुन्। बढ्दो तापक्रम र हिउँमा जम्ने कालो कार्बनले हिउँ पग्लिने क्रम तीव्र बनाउँदै नेपाल लगायतका हिमाली समुदायमा हिमताल विस्फोटन बाढी (GLOF) को जोखिम बढाएको छ।',
      key_terms: [
        { term: 'Albedo', reading: 'Physics / Climate', meaning: 'The fraction of sunlight reflected by a surface such as snow or ice.', context: 'Black carbon lowers albedo and increases heat absorption.' },
        { term: 'Black Carbon', reading: 'Pollutant', meaning: 'Dark soot particles from incomplete combustion that absorb solar heat on snow.', context: 'Black carbon deposition on snow surfaces.' },
        { term: 'GLOFs', reading: 'Glacial Hazard', meaning: 'Glacial Lake Outburst Floods caused when natural dams holding meltwater fail.', context: 'Heightening the risk of GLOFs for mountain communities.' },
        { term: 'Moraine-dammed Lake', reading: 'Geology', meaning: 'A lake held back by loose rock and debris left behind by a retreating glacier.', context: 'Expands unstable moraine-dammed glacial lakes.' },
        { term: 'Freshwater Reservoir', reading: 'Hydrology', meaning: 'Natural long-term storage of water in ice and snow.', context: 'Glaciers act as vital freshwater reservoirs.' },
      ],
      mcqs: [
        {
          question: 'Roughly how many people rely on rivers fed by Hindu Kush Himalaya glaciers?',
          options: ['Ten million', 'Over one billion', 'Fifty thousand', 'Five million'],
          correct_answer: 'Over one billion',
          explanation: 'The passage notes these ten river systems sustain over one billion people downstream.',
        },
        {
          question: 'How does black carbon on snow accelerate glacier melting?',
          options: [
            'It freezes river water',
            'It lowers albedo and increases solar heat absorption',
            'It blocks mountain rainfall',
            'It thickens glacial ice',
          ],
          correct_answer: 'It lowers albedo and increases solar heat absorption',
          explanation: 'Darker snow reflects less sunlight (lower albedo) and absorbs more heat.',
        },
        {
          question: 'What does GLOF stand for?',
          options: [
            'Global Land Observation Forecast',
            'Glacial Lake Outburst Flood',
            'Granite Layer Overflow Factor',
            'Glacier Level Ocean Flow',
          ],
          correct_answer: 'Glacial Lake Outburst Flood',
          explanation: 'GLOF stands for Glacial Lake Outburst Flood.',
        },
        {
          question: 'Why are expanding moraine-dammed lakes hazardous?',
          options: [
            'They are held back by unstable rock/debris dams that can burst',
            'They turn freshwater into saltwater',
            'They permanently stop river flow',
            'They eliminate satellite visibility',
          ],
          correct_answer: 'They are held back by unstable rock/debris dams that can burst',
          explanation: 'Loose moraine walls can fail as meltwater volume grows.',
        },
        {
          question: 'Which country is explicitly mentioned as facing GLOF risks?',
          options: ['Nepal', 'Japan', 'Spain', 'Norway'],
          correct_answer: 'Nepal',
          explanation: 'The text highlights mountain communities in Nepal and neighboring countries.',
        },
      ],
      simple_explanation:
        'Imagine snow as a white shirt that reflects sunlight and stays cool. When soot (black carbon) lands on it, it acts like a dark shirt—absorbing heat and melting faster. As the melted water pools behind loose piles of rock, those natural walls can break and cause sudden floods.',
    },
  },
];

const TABS = [
  { id: 0, label: '1. Summary' },
  { id: 1, label: '2. 5 Key Terms' },
  { id: 2, label: '3. 5 Interactive MCQs' },
  { id: 3, label: '4. Simple Explanation' },
];

export default function ReadingAssistantView({
  supportLanguage,
  apiHealth,
  savedVocabulary,
  onSaveVocab,
  onDeleteVocab,
  onRefreshDashboard,
}) {
  const fileInputRef = useRef(null);
  const [activeDoc, setActiveDoc] = useState(SAMPLE_DOCUMENTS[0]);
  const [docTitle, setDocTitle] = useState(SAMPLE_DOCUMENTS[0].title);
  const [docMeta, setDocMeta] = useState(SAMPLE_DOCUMENTS[0].meta);
  const [sourceText, setSourceText] = useState(SAMPLE_DOCUMENTS[0].text);
  const [selectedPdfFile, setSelectedPdfFile] = useState(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [activeTab, setActiveTab] = useState(0);

  const [structured, setStructured] = useState(SAMPLE_DOCUMENTS[0].structured);
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const support = getSupportLanguage(supportLanguage);
  const t = (text) => translateUi(text, supportLanguage);
  const bilingualLang = supportLanguage === 'ne' ? 'en' : 'ne';
  const bilingualLabel = supportLanguage === 'ne' ? 'ENGLISH' : 'नेपाली';

  const handleSelectSample = (sample) => {
    setActiveDoc(sample);
    setDocTitle(sample.title);
    setDocMeta(sample.meta);
    setSourceText(sample.text);
    setSelectedPdfFile(null);
    setStructured(sample.structured);
    setMcqAnswers({});
    setError('');
  };

  const handleFilePicked = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError(t('Please select a valid .pdf file.'));
      return;
    }
    setSelectedPdfFile(file);
    setDocTitle(file.name);
    setDocMeta(`${(file.size / 1024).toFixed(1)} KB • Ready for PyMuPDF Extraction`);
    setError('');
  };

  const handleGenerateStudyKit = async () => {
    setLoading(true);
    setError('');
    try {
      let res;
      if (selectedPdfFile) {
        res = await api.reading.analyzePdf(selectedPdfFile, {
          output_language: supportLanguage,
          difficulty,
          bilingual_language: bilingualLang,
        });
        if (res.extracted_text) {
          setSourceText(res.extracted_text);
        }
        setDocMeta(`${res.extracted_characters || 0} chars • Extracted via PyMuPDF`);
      } else {
        if (sourceText.trim().length < 30) {
          throw new Error(t('Please enter at least 30 characters of study material or upload a PDF.'));
        }
        res = await api.reading.analyzeText({
          text: sourceText,
          output_language: supportLanguage,
          difficulty,
          bilingual_language: bilingualLang,
          title: docTitle,
        });
      }

      if (res.structured) {
        setStructured(res.structured);
        setMcqAnswers({});
      }
      onRefreshDashboard();
    } catch (err) {
      setError(t(err.message || 'Could not generate AI study kit.'));
    } finally {
      setLoading(false);
    }
  };

  const isTermSaved = (term) => savedVocabulary.find((v) => v.word === term);

  const toggleSaveTerm = async (item) => {
    const existing = isTermSaved(item.term);
    if (existing) {
      await onDeleteVocab(existing.id);
    } else {
      await onSaveVocab({
        word: item.term,
        reading: item.reading || '',
        meaning: item.meaning,
        example: item.context || '',
        language: supportLanguage,
        level: 'Reading',
      });
    }
  };

  const mcqs = structured?.mcqs || [];
  const keyTerms = structured?.key_terms || [];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">{t('AI Reading & PDF Study Assistant')}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('PyMuPDF Text Extraction — Summary, 5 Key Terms, 5 MCQs & Simple Explanations')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SAMPLE_DOCUMENTS.map((sample) => {
            const active = !selectedPdfFile && activeDoc.id === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 text-indigo-700'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{sample.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Source Study Material */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              {t('Source Study Material')}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
              {docMeta}
            </span>
          </div>

          {/* PDF Drop/Click Zone */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => handleFilePicked(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePicked(e.dataTransfer.files?.[0]);
            }}
            className="w-full rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/60 hover:bg-indigo-50/30 px-4 py-5 text-center transition cursor-pointer"
          >
            <UploadCloud className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
            <p className="text-xs font-bold text-slate-700">
              {selectedPdfFile
                ? t('Selected PDF: {name}').replace('{name}', selectedPdfFile.name)
                : t('Click to upload PDF or switch sample document')}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {t('Supports .PDF via PyMuPDF or raw pasted text')}
            </p>
          </button>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold text-slate-500 truncate">
                {t('Extracted Passage ({title})').replace('{title}', docTitle)}
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="px-2 py-0.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 bg-slate-50"
              >
                <option value="Easy">{t('Easy')}</option>
                <option value="Medium">{t('Medium')}</option>
                <option value="Hard">{t('Hard')}</option>
              </select>
            </div>
            <textarea
              rows={9}
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                if (selectedPdfFile) setSelectedPdfFile(null);
              }}
              placeholder={t('Paste study material here or upload a PDF above...')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white p-3.5 text-xs text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/25 resize-y"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerateStudyKit}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm shadow-indigo-200 transition cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? t('Generating AI Study Kit...') : t('Generate AI Study Kit')}</span>
          </button>
        </div>

        {/* 4-Tab Study Kit Output */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col">
          {/* Tab Headers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 border-b border-slate-200 pb-2">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-2 text-xs font-bold rounded-lg transition cursor-pointer truncate ${
                    active
                      ? 'text-indigo-700 bg-indigo-50/80 border-b-2 border-indigo-600'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {t(tab.label)}
                </button>
              );
            })}
          </div>

          {/* Stepper Bar */}
          <div className="flex items-center gap-2 my-3">
            <button
              type="button"
              onClick={() => setActiveTab((prev) => Math.max(0, prev - 1))}
              disabled={activeTab === 0}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-slate-500 rounded-full transition-all duration-300"
                style={{ width: `${((activeTab + 1) / TABS.length) * 100}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveTab((prev) => Math.min(TABS.length - 1, prev + 1))}
              disabled={activeTab === TABS.length - 1}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 pt-1">
            {activeTab === 0 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold tracking-wider text-indigo-700 uppercase">
                      {t('Concise AI Summary ({language})').replace('{language}', support.name.toUpperCase())}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {apiHealth?.model || t('Gemini / Groq AI')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                    {structured?.summary || t('Generate the AI Study Kit to see a concise summary.')}
                  </p>
                </div>

                {structured?.bilingual_summary && (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                    <span className="text-[11px] font-bold tracking-wider text-teal-700 uppercase block mb-2">
                      {t('Bilingual Cross-Reference ({language})').replace('{language}', bilingualLabel)}
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {structured.bilingual_summary}
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 1 && (
              <div className="space-y-3">
                {keyTerms.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    {t('No key terms extracted yet. Click “Generate AI Study Kit”.')}
                  </p>
                ) : (
                  keyTerms.map((item, idx) => {
                    const saved = Boolean(isTermSaved(item.term));
                    return (
                      <div
                        key={`${item.term}-${idx}`}
                        className="rounded-xl border border-slate-200/90 p-3.5 flex items-start justify-between gap-3 bg-slate-50/40"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-indigo-700">#{idx + 1}</span>
                            <h4 className="text-sm font-bold text-slate-900">{item.term}</h4>
                            {item.reading && (
                              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-500">
                                {item.reading}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-700 mt-1">{item.meaning}</p>
                          {item.context && (
                            <p className="text-[11px] text-slate-500 mt-1 italic">“{item.context}”</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSaveTerm(item)}
                          title={t(saved ? 'Saved in vocabulary' : 'Save term to vocabulary')}
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition cursor-pointer ${
                            saved
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-indigo-600'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 2 && (
              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {mcqs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    {t('No MCQs available yet. Click “Generate AI Study Kit”.')}
                  </p>
                ) : (
                  mcqs.map((q, qIdx) => {
                    const chosen = mcqAnswers[qIdx];
                    return (
                      <div
                        key={qIdx}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 space-y-2.5"
                      >
                        <p className="text-xs font-bold text-slate-900">
                          Q{qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(q.options || []).map((opt) => {
                            const isPicked = chosen === opt;
                            const isCorrect = opt === q.correct_answer;
                            let cls = 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300';
                            if (chosen) {
                              if (isCorrect) cls = 'bg-emerald-50 border-emerald-400 text-emerald-800 font-semibold';
                              else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setMcqAnswers((prev) => ({ ...prev, [qIdx]: opt }))}
                                className={`px-3 py-2 rounded-lg border text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${cls}`}
                              >
                                <span>{opt}</span>
                                {chosen && isCorrect && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                )}
                                {chosen && isPicked && !isCorrect && (
                                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                )}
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
                  })
                )}
              </div>
            )}

            {activeTab === 3 && (
              <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/40 p-5">
                <h4 className="text-xs font-bold tracking-wider text-indigo-700 uppercase mb-2">
                  {t('Simple Explanation of Central Ideas')}
                </h4>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {structured?.simple_explanation ||
                    t('Generate the AI Study Kit to get a plain-language breakdown of difficult concepts.')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
