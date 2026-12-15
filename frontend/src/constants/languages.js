export const TARGET_LANGUAGES = [
  {
    id: 'ja',
    badge: 'JP',
    name: 'Japanese',
    native: '日本語',
    script: 'Kanji/Kana',
    bcp47: 'ja-JP',
    sampleText: '私は毎朝図書館で日本語を勉強しています。',
    sampleRomanization: 'Watashi wa maiasa toshokan de Nihongo o benkyo shite imasu.',
    sampleEnglish: 'I study Japanese at the library every morning.',
    sampleNepali: 'म हरेक बिहान पुस्तकालयमा जापानी भाषा अध्ययन गर्छु।',
    sampleTokens: [
      { token: '私は (Watashi wa)', tag: 'Topic Marker', explanation: 'Marks "I" as the topic of the sentence.' },
      { token: '毎朝 (Maiasa)', tag: 'Time Expression', explanation: 'Means "every morning". No particle needed.' },
      { token: '図書館で (Toshokan de)', tag: 'Location of Action', explanation: 'Particle で (de) indicates the place where an action occurs.' },
      { token: '勉強しています', tag: 'Present Progressive', explanation: 'Te-form + imasu indicates an ongoing or habitual action.' },
    ],
    sampleVocabulary: [
      { word: '図書館', reading: 'としょかん (Toshokan)', meaning: 'Library', example: '図書館で本を読みます。', level: 'N5' },
      { word: '経験', reading: 'けいけん (Keiken)', meaning: 'Experience', example: 'いい経験になりました。', level: 'N4' },
      { word: '準備する', reading: 'じゅんびする (Junbi suru)', meaning: 'To prepare', example: '面接の準備をします。', level: 'N4' },
      { word: '環境', reading: 'かんきょう (Kankyo)', meaning: 'Environment', example: '静かな環境が好きです。', level: 'N4' },
    ],
    sampleQuiz: [
      {
        question: 'Which particle marks the location where an action takes place in "図書館___勉強します"?',
        options: ['に (ni)', 'で (de)', 'を (o)', 'へ (e)'],
        correct_answer: 'で (de)',
        explanation: 'Use で (de) to mark the location where an action (studying) occurs.',
      },
      {
        question: 'What does "毎朝 (Maiasa)" mean?',
        options: ['Every night', 'Tomorrow morning', 'Every morning', 'Yesterday'],
        correct_answer: 'Every morning',
        explanation: '毎 (mai) means every, and 朝 (asa) means morning.',
      },
    ],
    initialChat: [
      {
        id: 'init-1',
        role: 'assistant',
        content: 'こんにちは！今日はどんな一日でしたか？',
        romanization: 'Konnichiwa! Kyō wa donna ichinichi deshita ka?',
        translation: 'Hello! How was your day today?',
      },
    ],
    sampleInterviewQuestion: 'Tell me about a project or skill you are proud of learning recently.',
  },
  {
    id: 'ko',
    badge: 'KR',
    name: 'Korean',
    native: '한국어',
    script: 'Hangul',
    bcp47: 'ko-KR',
    sampleText: '저는 매일 아침 도서관에서 한국어를 공부합니다.',
    sampleRomanization: 'Jeoneun maeil achim doseogwaneseo Hangugeoreul gongbuhamnida.',
    sampleEnglish: 'I study Korean at the library every morning.',
    sampleNepali: 'म हरेक बिहान पुस्तकालयमा कोरियन भाषा अध्ययन गर्छु।',
    sampleTokens: [
      { token: '저는 (Jeoneun)', tag: 'Topic Marker', explanation: 'Polite "I" marked with the topic particle 는.' },
      { token: '매일 아침', tag: 'Time Phrase', explanation: 'Means "every morning".' },
      { token: '도서관에서', tag: 'Action Location', explanation: 'Particle 에서 marks where an action takes place.' },
      { token: '공부합니다', tag: 'Formal Verb', explanation: 'Formal polite declarative form of 공부하다 (to study).' },
    ],
    sampleVocabulary: [
      { word: '도서관', reading: 'doseogwan', meaning: 'Library', example: '도서관에서 책을 읽어요.', level: 'TOPIK 1' },
      { word: '경험', reading: 'gyeongheom', meaning: 'Experience', example: '좋은 경험이 되었어요.', level: 'TOPIK 2' },
      { word: '준비하다', reading: 'junbihada', meaning: 'To prepare', example: '면접을 준비합니다.', level: 'TOPIK 2' },
      { word: '연습', reading: 'yeonseup', meaning: 'Practice', example: '매일 말하기 연습을 해요.', level: 'TOPIK 1' },
    ],
    sampleQuiz: [
      {
        question: 'Which particle indicates the place where an action happens in "도서관___ 공부합니다"?',
        options: ['에', '에서', '를', '은'],
        correct_answer: '에서',
        explanation: '에서 is used with action verbs to indicate where the action takes place.',
      },
      {
        question: 'What does "매일 (maeil)" mean?',
        options: ['Every day', 'Last week', 'Next year', 'Sometimes'],
        correct_answer: 'Every day',
        explanation: '매일 (maeil) means every day.',
      },
    ],
    initialChat: [
      {
        id: 'init-1',
        role: 'assistant',
        content: '안녕하세요! 오늘 하루는 어땠어요?',
        romanization: 'Annyeonghaseyo! Oneul haruneun eottaesseoyo?',
        translation: 'Hello! How was your day today?',
      },
    ],
    sampleInterviewQuestion: 'What motivates you to improve your Korean communication skills?',
  },
  {
    id: 'es',
    badge: 'ES',
    name: 'Spanish',
    native: 'Español',
    script: 'Latin',
    bcp47: 'es-ES',
    sampleText: 'Estudio español en la biblioteca todas las mañanas.',
    sampleRomanization: 'es-TU-dyo es-pa-ÑOL en la bi-blio-TE-ca TO-das las ma-ÑA-nas',
    sampleEnglish: 'I study Spanish at the library every morning.',
    sampleNepali: 'म हरेक बिहान पुस्तकालयमा स्पेनिश भाषा अध्ययन गर्छु।',
    sampleTokens: [
      { token: 'Estudio', tag: '1st Person Present', explanation: 'Conjugated from estudiar (yo); subject pronoun "yo" is implied.' },
      { token: 'en la biblioteca', tag: 'Prepositional Phrase', explanation: 'Indicates location: "at the library".' },
      { token: 'todas las mañanas', tag: 'Frequency Phrase', explanation: 'Habitual time expression meaning "every morning".' },
    ],
    sampleVocabulary: [
      { word: 'biblioteca', reading: 'bi-blio-te-ca', meaning: 'Library', example: 'Voy a la biblioteca.', level: 'A1' },
      { word: 'experiencia', reading: 'ex-pe-rien-cia', meaning: 'Experience', example: 'Fue una gran experiencia.', level: 'A2' },
      { word: 'preparar', reading: 'pre-pa-rar', meaning: 'To prepare', example: 'Preparo mi entrevista.', level: 'A2' },
      { word: 'entorno', reading: 'en-tor-no', meaning: 'Environment', example: 'Me gusta un entorno tranquilo.', level: 'B1' },
    ],
    sampleQuiz: [
      {
        question: 'Why can "yo" be omitted before "Estudio"?',
        options: ['It is plural', 'The -o ending already indicates 1st person singular', 'It is past tense', 'Spanish has no pronouns'],
        correct_answer: 'The -o ending already indicates 1st person singular',
        explanation: 'Spanish verb endings encode the subject person and number.',
      },
      {
        question: 'What does "todas las mañanas" mean?',
        options: ['Every evening', 'Every morning', 'Only Monday', 'Tomorrow night'],
        correct_answer: 'Every morning',
        explanation: 'Mañanas means mornings; todas las mañanas means every morning.',
      },
    ],
    initialChat: [
      {
        id: 'init-1',
        role: 'assistant',
        content: '¡Hola! ¿Cómo estuvo tu día hoy?',
        romanization: 'OH-lah! KOH-mo es-TOO-vo too DEE-ah oy?',
        translation: 'Hello! How was your day today?',
      },
    ],
    sampleInterviewQuestion: 'Describe a challenge you solved recently and what you learned from it.',
  },
  {
    id: 'en',
    badge: 'US',
    name: 'English',
    native: 'English',
    script: 'Latin',
    bcp47: 'en-US',
    sampleText: 'I study technical articles at the library every morning to strengthen my fluency.',
    sampleRomanization: 'Natural academic English cadence',
    sampleEnglish: 'I study technical articles at the library every morning to strengthen my fluency.',
    sampleNepali: 'म आफ्नो भाषा दक्षता बढाउन हरेक बिहान पुस्तकालयमा प्राविधिक लेखहरू अध्ययन गर्छु।',
    sampleTokens: [
      { token: 'I study', tag: 'Subject + Simple Present', explanation: 'Simple present describes a regular habit or routine.' },
      { token: 'technical articles', tag: 'Direct Object', explanation: 'Noun phrase specifying what is studied.' },
      { token: 'to strengthen my fluency', tag: 'Infinitive of Purpose', explanation: 'Explains why the action is performed.' },
    ],
    sampleVocabulary: [
      { word: 'Fluency', reading: '/ˈfluː.ən.si/', meaning: 'Smooth, natural command of a language', example: 'Daily practice builds fluency.', level: 'B2' },
      { word: 'Articulate', reading: '/ɑːrˈtɪk.jə.lət/', meaning: 'Able to express ideas clearly', example: 'She gave an articulate answer.', level: 'C1' },
      { word: 'Concise', reading: '/kənˈsaɪs/', meaning: 'Brief and clear without extra words', example: 'Keep interview answers concise.', level: 'B2' },
      { word: 'Synthesize', reading: '/ˈsɪn.θə.saɪz/', meaning: 'Combine ideas into a coherent whole', example: 'Synthesize key findings from the PDF.', level: 'C1' },
    ],
    sampleQuiz: [
      {
        question: 'What role does "to strengthen my fluency" play in the sentence?',
        options: ['Passive voice', 'Infinitive of purpose', 'Past participle', 'Relative pronoun'],
        correct_answer: 'Infinitive of purpose',
        explanation: '"To + verb" expresses the goal or purpose of the main action.',
      },
      {
        question: 'Which word means "brief and clearly expressed"?',
        options: ['Concise', 'Ambiguous', 'Redundant', 'Verbose'],
        correct_answer: 'Concise',
        explanation: 'Concise means giving clear information in few words.',
      },
    ],
    initialChat: [
      {
        id: 'init-1',
        role: 'assistant',
        content: 'Hello! How was your study session today? Tell me what you practiced!',
        romanization: '',
        translation: '',
      },
    ],
    sampleInterviewQuestion: 'Tell me about a time you collaborated with a team to solve a difficult problem.',
  },
];

export const SUPPORT_LANGUAGES = [
  { id: 'en', badge: 'GB', shortLabel: 'EN', name: 'English' },
  { id: 'ne', badge: 'NP', shortLabel: 'नेपाली', name: 'Nepali' },
];

export const ALL_LANGUAGE_MAP = {
  en: { badge: 'US', name: 'English', native: 'English' },
  ja: { badge: 'JP', name: 'Japanese', native: '日本語' },
  ko: { badge: 'KR', name: 'Korean', native: '한국어' },
  es: { badge: 'ES', name: 'Spanish', native: 'Español' },
  ne: { badge: 'NP', name: 'Nepali', native: 'नेपाली' },
};

export function getTargetLanguage(id) {
  return TARGET_LANGUAGES.find((lang) => lang.id === id) || TARGET_LANGUAGES[0];
}

export function getSupportLanguage(id) {
  return SUPPORT_LANGUAGES.find((lang) => lang.id === id) || SUPPORT_LANGUAGES[0];
}

export function speakText(text, langId) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    return false;
  }
  const target = getTargetLanguage(langId);
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = target.bcp47;
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
  return true;
}
