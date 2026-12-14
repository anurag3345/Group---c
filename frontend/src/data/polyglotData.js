export const TARGET_LANGUAGES = [
  { code: 'ja', tag: 'JP', name: 'Japanese', native: '日本語', fullLabel: 'JP Japanese (日本語)', script: 'Kanji / Kana' },
  { code: 'ko', tag: 'KR', name: 'Korean', native: '한국어', fullLabel: 'KR Korean (한국어)', script: 'Hangul' },
  { code: 'es', tag: 'ES', name: 'Spanish', native: 'Español', fullLabel: 'ES Spanish (Español)', script: 'Latin' },
  { code: 'en', tag: 'US', name: 'English', native: 'English', fullLabel: 'US English', script: 'Latin' },
];

export const ALL_REGISTER_TARGET_LANGUAGES = [
  ...TARGET_LANGUAGES,
  { code: 'ne', tag: 'NP', name: 'Nepali', native: 'नेपाली', fullLabel: 'NP नेपाली (Nepali)', script: 'Devanagari' },
];

export const SUPPORT_LANGUAGES = [
  { code: 'en', tag: 'GB', shortLabel: 'EN', name: 'English', fullLabel: 'GB English' },
  { code: 'ne', tag: 'NP', shortLabel: 'नेपाली', name: 'Nepali', fullLabel: 'NP नेपाली (Nepali)' },
];

export const STUDIO_SAMPLES = {
  en: {
    sentence: 'Consistent daily practice significantly accelerates second-language acquisition.',
    ipa: '/kənˈsɪstənt ˈdeɪli ˈpræktɪs sɪɡˈnɪfɪkəntli əkˈseləreɪts.../',
    enTranslation: 'Consistent daily practice significantly accelerates second-language acquisition.',
    neTranslation: 'निरन्तर दैनिक अभ्यासले दोस्रो भाषा सिकाइलाई उल्लेखनीय रूपमा तीव्र बनाउँछ।',
    tokens: [
      {
        phrase: 'Consistent daily practice',
        role: 'Noun Phrase (Subject)',
        ne: 'दुई विशेषणहरूले मुख्य नाम "practice" को विशेषता जनाएका छन्।',
        en: 'Two adjectives modify the head noun "practice" to form the subject.',
      },
      {
        phrase: 'significantly',
        role: 'Adverb of Degree',
        ne: 'क्रिया "accelerates" को प्रभावलाई जोड दिने क्रियाविशेषण।',
        en: 'Adverb emphasizing the degree or impact of the verb "accelerates".',
      },
      {
        phrase: 'accelerates',
        role: 'Transitive Verb',
        ne: 'एकवचन कर्तासँग मिल्ने वर्तमान कालको सकर्मक क्रिया।',
        en: 'Present-tense transitive verb agreeing with the singular subject.',
      },
      {
        phrase: 'second-language acquisition',
        role: 'Compound Object',
        ne: 'वाक्यको कर्म (Object) को रूपमा रहेको संयुक्त पदावली।',
        en: 'Compound noun phrase acting as the direct object of the verb.',
      },
    ],
    vocab: [
      {
        word: 'Consistent',
        level: 'B2',
        ipa: '/kənˈsɪstənt/',
        ne: 'निरन्तर / एकनासको',
        enMeaning: 'Steady and unchanging over time',
        example: '"Consistent effort brings results."',
      },
      {
        word: 'Accelerate',
        level: 'B2',
        ipa: '/əkˈseləreɪt/',
        ne: 'तीव्र बनाउनु / गति बढाउनु',
        enMeaning: 'To speed up or cause to happen sooner',
        example: '"AI tools accelerate research."',
      },
      {
        word: 'Acquisition',
        level: 'C1',
        ipa: '/ˌækwɪˈzɪʃən/',
        ne: 'आर्जन / सिकाइ',
        enMeaning: 'The process of gaining a skill or knowledge',
        example: '"Language acquisition takes time."',
      },
      {
        word: 'Articulate',
        level: 'C1',
        ipa: '/ɑːrˈtɪkjələt/',
        ne: 'स्पष्ट रूपमा व्यक्त गर्न सक्ने',
        enMeaning: 'Able to express ideas clearly and fluently',
        example: '"She is a very articulate speaker."',
      },
    ],
    quizzes: {
      Easy: {
        question: 'What part of speech is "significantly" in the sample sentence?',
        options: ['Adjective', 'Noun', 'Adverb', 'Preposition'],
        answer: 'Adverb',
      },
      Medium: {
        question: 'Which phrase functions as the grammatical subject of the sentence?',
        options: [
          'second-language acquisition',
          'Consistent daily practice',
          'significantly accelerates',
          'daily practice significantly',
        ],
        answer: 'Consistent daily practice',
      },
      Hard: {
        question: 'Which synonym best replaces "accelerates" while keeping the academic register?',
        options: ['delays', 'expedites', 'obstructs', 'diminishes'],
        answer: 'expedites',
      },
    },
  },
  ja: {
    sentence: '毎日の継続的な練習は、第二言語の習得を大きく加速させます。',
    ipa: 'Mainichi no keizokuteki na renshuu wa, daini gengo no shuutoku o ookiku kasoku sasemasu.',
    enTranslation: 'Consistent daily practice significantly accelerates second-language acquisition.',
    neTranslation: 'दैनिक निरन्तर अभ्यासले दोस्रो भाषा सिकाइलाई ठूलो मात्रामा तीव्र बनाउँछ।',
    tokens: [
      {
        phrase: '毎日の継続的な練習は',
        role: 'Topic Phrase (は)',
        ne: 'वाक्यको मुख्य विषय (Topic) जनाउने नाम पदावली।',
        en: 'Noun phrase marked by は (wa) as the sentence topic.',
      },
      {
        phrase: '第二言語の習得を',
        role: 'Direct Object (を)',
        ne: 'कर्म कारक चिन्ह "を" सँग आएको संयुक्त नाम।',
        en: 'Direct object marked by the particle を (o).',
      },
      {
        phrase: '大きく',
        role: 'Adverbial Form',
        ne: 'क्रियाको प्रभावलाई जोड दिने क्रियाविशेषण रूप।',
        en: 'Adverbial form of 大きい modifying the verb.',
      },
      {
        phrase: '加速させます',
        role: 'Causative Polite Verb',
        ne: '"तीव्र बनाउँछ" अर्थ दिने विनम्र (ます) क्रिया रूप।',
        en: 'Polite causative verb meaning "causes to accelerate".',
      },
    ],
    vocab: [
      {
        word: '図書館',
        level: 'N5',
        ipa: '/toshokan/',
        ne: 'पुस्तकालय',
        enMeaning: 'Library',
        example: '"毎日図書館で勉強します。"',
      },
      {
        word: '経験',
        level: 'N4',
        ipa: '/keiken/',
        ne: 'अनुभव',
        enMeaning: 'Experience',
        example: '"良い経験になりました。"',
      },
      {
        word: '準備する',
        level: 'N4',
        ipa: '/junbi suru/',
        ne: 'तयारी गर्नु',
        enMeaning: 'To prepare',
        example: '"面接の準備をする。"',
      },
      {
        word: '継続的',
        level: 'N2',
        ipa: '/keizokuteki/',
        ne: 'निरन्तर / लगातार',
        enMeaning: 'Continuous, ongoing',
        example: '"継続的な努力が大切です。"',
      },
    ],
    quizzes: {
      Easy: {
        question: 'Which particle marks the topic of the Japanese sentence?',
        options: ['を (o)', 'は (wa)', 'に (ni)', 'で (de)'],
        answer: 'は (wa)',
      },
      Medium: {
        question: 'What is the role of を (o) after 第二言語の習得?',
        options: ['Marks location', 'Marks direct object', 'Marks time', 'Marks possession'],
        answer: 'Marks direct object',
      },
      Hard: {
        question: 'Why does 加速させます end in 〜ます?',
        options: ['Past tense', 'Polite register', 'Negative command', 'Conditional'],
        answer: 'Polite register',
      },
    },
  },
  ko: {
    sentence: '꾸준한 매일의 연습은 제2외국어 습득을 크게 가속화합니다.',
    ipa: 'Kkujunhan maeil-ui yeonseub-eun je-2-oegugeo seupdeug-eul keuge gasokhwahamnida.',
    enTranslation: 'Consistent daily practice significantly accelerates second-language acquisition.',
    neTranslation: 'निरन्तर दैनिक अभ्यासले दोस्रो भाषा सिकाइलाई उल्लेखनीय रूपमा तीव्र बनाउँछ।',
    tokens: [
      {
        phrase: '꾸준한 매일의 연습은',
        role: 'Topic Phrase (은)',
        ne: 'वाक्यको विषय जनाउने नाम पदावली।',
        en: 'Noun phrase marked with topic particle 은.',
      },
      {
        phrase: '제2외국어 습득을',
        role: 'Object (을)',
        ne: 'कर्म चिन्ह "을" सँग आएको पदावली।',
        en: 'Direct object marked with 을.',
      },
      {
        phrase: '크게',
        role: 'Adverb',
        ne: 'क्रियाको गति वा मात्रा जनाउने क्रियाविशेषण।',
        en: 'Adverbial modifier meaning "greatly".',
      },
      {
        phrase: '가속화합니다',
        role: 'Formal Verb (-ㅂ니다)',
        ne: 'औपचारिक विनम्र वर्तमान कालको क्रिया।',
        en: 'Formal polite declarative verb.',
      },
    ],
    vocab: [
      {
        word: '도서관',
        level: 'TOPIK 1',
        ipa: '/toseogwan/',
        ne: 'पुस्तकालय',
        enMeaning: 'Library',
        example: '"도서관에서 한국어를 공부해요."',
      },
      {
        word: '면접',
        level: 'TOPIK 2',
        ipa: '/myeonjeop/',
        ne: 'अन्तर्वार्ता',
        enMeaning: 'Job interview',
        example: '"내일 회사 면접이 있어요."',
      },
      {
        word: '노력하다',
        level: 'TOPIK 2',
        ipa: '/noryeokhada/',
        ne: 'प्रयास गर्नु',
        enMeaning: 'To make an effort',
        example: '"매일 열심히 노력하고 있어요."',
      },
      {
        word: '습득',
        level: 'C1',
        ipa: '/seupdeuk/',
        ne: 'आर्जन / सिकाइ',
        enMeaning: 'Acquisition',
        example: '"어휘 습득이 빨라졌어요."',
      },
    ],
    quizzes: {
      Easy: {
        question: 'Which particle marks the topic in 꾸준한 매일의 연습은?',
        options: ['은', '을', '에', '와'],
        answer: '은',
      },
      Medium: {
        question: 'What does 습득 mean?',
        options: ['Translation', 'Acquisition', 'Pronunciation', 'Question'],
        answer: 'Acquisition',
      },
      Hard: {
        question: 'What speech level is 가속화합니다?',
        options: ['Informal plain', 'Formal polite (-ㅂ니다)', 'Imperative', 'Past casual'],
        answer: 'Formal polite (-ㅂ니다)',
      },
    },
  },
  es: {
    sentence: 'La práctica diaria constante acelera significativamente la adquisición de una segunda lengua.',
    ipa: '/la ˈpɾaktika ˈdjaɾja konsˈtante aθeˈleɾa siɣnifikaˌtiβaˈmente.../',
    enTranslation: 'Consistent daily practice significantly accelerates second-language acquisition.',
    neTranslation: 'निरन्तर दैनिक अभ्यासले दोस्रो भाषा सिकाइलाई उल्लेखनीय रूपमा तीव्र बनाउँछ।',
    tokens: [
      {
        phrase: 'La práctica diaria constante',
        role: 'Subject Noun Phrase',
        ne: 'वाक्यको कर्ता जनाउने स्त्रीलिंगी नाम पदावली।',
        en: 'Feminine singular subject noun phrase.',
      },
      {
        phrase: 'acelera',
        role: 'Present Indicative Verb',
        ne: 'एकवचन कर्तासँग मिल्ने वर्तमान कालको क्रिया।',
        en: '3rd-person singular present indicative verb.',
      },
      {
        phrase: 'significativamente',
        role: 'Manner Adverb (-mente)',
        ne: '"-mente" प्रत्यय लागेको क्रियाविशेषण।',
        en: 'Adverb formed with the -mente suffix.',
      },
      {
        phrase: 'la adquisición de una segunda lengua',
        role: 'Direct Object',
        ne: 'पूर्वसर्ग "de" सँग जोडिएको कर्म पदावली।',
        en: 'Prepositional noun phrase serving as direct object.',
      },
    ],
    vocab: [
      {
        word: 'Constante',
        level: 'B1',
        ipa: '/konsˈtante/',
        ne: 'निरन्तर / स्थिर',
        enMeaning: 'Consistent, steady',
        example: '"El esfuerzo constante da frutos."',
      },
      {
        word: 'Acelerar',
        level: 'B2',
        ipa: '/aθeleˈɾaɾ/',
        ne: 'तीव्र बनाउनु',
        enMeaning: 'To accelerate',
        example: '"Esta app acelera el aprendizaje."',
      },
      {
        word: 'Adquisición',
        level: 'C1',
        ipa: '/adkisiˈθjon/',
        ne: 'आर्जन / सिकाइ',
        enMeaning: 'Acquisition',
        example: '"La adquisición del idioma requiere tiempo."',
      },
      {
        word: 'Diaria',
        level: 'A2',
        ipa: '/ˈdjaɾja/',
        ne: 'दैनिक',
        enMeaning: 'Daily (feminine)',
        example: '"La lectura diaria ayuda mucho."',
      },
    ],
    quizzes: {
      Easy: {
        question: 'Which suffix turns "significativa" into the adverb "significativamente"?',
        options: ['-ción', '-mente', '-ando', '-oso'],
        answer: '-mente',
      },
      Medium: {
        question: 'Why does "diaria" end in -a instead of -o?',
        options: ['It is plural', 'It agrees with feminine "práctica"', 'It is a verb', 'It is past tense'],
        answer: 'It agrees with feminine "práctica"',
      },
      Hard: {
        question: 'What mood is "acelera" in this sentence?',
        options: ['Subjunctive', 'Imperative', 'Present Indicative', 'Conditional'],
        answer: 'Present Indicative',
      },
    },
  },
};

export const PDF_DOCUMENTS = [
  {
    id: 'ai-edu',
    filename: 'Artificial_Intelligence_in_Education.pdf',
    shortTitle: 'Artificial_Intelligenc...',
    pages: '4 Pages • Extracted via PyMuPDF',
    passage:
      'Artificial Intelligence (AI) is rapidly transforming modern education by enabling personalized learning pathways. Unlike traditional one-size-fits-all classrooms, adaptive AI tutors analyze a student’s strengths, error patterns, and pacing to deliver tailored exercises in real time. Furthermore, Large Language Models (LLMs) assist students in summarizing dense academic literature, practicing foreign languages, and preparing for technical interviews. However, educators emphasize that AI should complement human mentorship and critical thinking rather than replace them.',
    summaryNe:
      'आर्टिफिसियल इन्टेलिजेन्स (AI) ले विद्यार्थीको क्षमता अनुसार व्यक्तिगत सिकाइ र तत्काल प्रतिक्रिया प्रदान गरेर आधुनिक शिक्षामा परिवर्तन ल्याइरहेको छ। यसले भाषा अभ्यास र सारांश तयार गर्न मद्दत गरे तापनि विज्ञहरूले मानव शिक्षक र आलोचनात्मक सोचलाई प्रतिस्थापन नगरी सहयोगीको रूपमा प्रयोग गर्नुपर्नेमा जोड दिएका छन्।',
    summaryEn:
      'AI is reshaping education through adaptive, personalized tutoring and instant feedback powered by LLMs. While it helps students summarize texts and practice languages, experts stress it should complement—not replace—human teachers and critical thinking.',
    keyTerms: [
      { term: 'Adaptive AI Tutor', definition: 'System that adjusts difficulty and exercises based on learner error patterns.' },
      { term: 'Personalized Pathways', definition: 'Individualized study sequences tailored to a student’s pace and goals.' },
      { term: 'Large Language Model (LLM)', definition: 'Foundation model capable of summarizing, translating, and conversational coaching.' },
      { term: 'Dense Literature', definition: 'Complex academic texts with high technical vocabulary density.' },
      { term: 'Critical Thinking', definition: 'Independent analysis and judgment that AI tools should support rather than replace.' },
    ],
    mcqs: [
      {
        q: 'How do adaptive AI tutors differ from traditional classrooms?',
        options: [
          'They use identical pacing for all students',
          'They analyze strengths and error patterns to tailor exercises',
          'They eliminate all reading assignments',
          'They only work offline',
        ],
        answer: 'They analyze strengths and error patterns to tailor exercises',
      },
      {
        q: 'What role do LLMs play in language and academic study according to the text?',
        options: [
          'Replacing human teachers completely',
          'Summarizing literature and supporting language/interview practice',
          'Printing physical textbooks',
          'Grading handwritten art',
        ],
        answer: 'Summarizing literature and supporting language/interview practice',
      },
      {
        q: 'What do educators emphasize regarding AI in education?',
        options: [
          'It should complement human mentorship and critical thinking',
          'It should replace all classroom discussions',
          'It is only useful for math',
          'It removes the need for practice',
        ],
        answer: 'It should complement human mentorship and critical thinking',
      },
      {
        q: 'Which library is noted in the workspace for extracting text from PDFs?',
        options: ['NumPy', 'PyMuPDF', 'Matplotlib', 'Pillow'],
        answer: 'PyMuPDF',
      },
      {
        q: 'What does "personalized learning pathways" mean?',
        options: [
          'Random quizzes without feedback',
          'Study routes adapted to each learner’s pace and needs',
          'Memorizing a dictionary alphabetically',
          'Sharing one static syllabus',
        ],
        answer: 'Study routes adapted to each learner’s pace and needs',
      },
    ],
    simpleExplanationNe:
      'सरल भाषामा भन्नुपर्दा, AI ले प्रत्येक विद्यार्थीको कमजोरी र गति बुझेर सोही अनुसार अभ्यास दिन्छ। तर यो शिक्षकको विकल्प होइन, सिकाइलाई सजिलो बनाउने स्मार्ट सहयोगी मात्र हो।',
    simpleExplanationEn:
      'In simple terms, AI acts like a smart study partner that spots where you struggle and adapts your practice. Still, it works best alongside human teachers and your own critical thinking.',
  },
  {
    id: 'glaciers',
    filename: 'Himalayan_Glaciers_Research.pdf',
    shortTitle: 'Himalayan_Glaciers_Res...',
    pages: '6 Pages • Extracted via PyMuPDF',
    passage:
      'The Himalayan cryosphere supplies freshwater to more than one billion people across South and East Asia. Recent satellite observations indicate accelerated glacier mass loss driven by rising regional temperatures and black carbon deposition. Researchers highlight the urgency of high-altitude monitoring stations and community-led early warning systems to mitigate glacial lake outburst floods (GLOFs) in vulnerable mountain valleys.',
    summaryNe:
      'हिमालयन हिमनदीहरूले दक्षिण र पूर्वी एसियाका एक अर्बभन्दा बढी मानिसहरूलाई ताजा पानी आपूर्ति गर्दछन्। तापक्रम वृद्धि र ब्ल्याक कार्बनका कारण हिमनदी पग्लने क्रम बढेकाले उच्च-हिमाली अनुगमन र पूर्व-सूचना प्रणाली आवश्यक रहेको अनुसन्धानले देखाएको छ।',
    summaryEn:
      'Himalayan glaciers supply freshwater to over a billion people. Rising temperatures and black carbon are accelerating ice loss, making high-altitude monitoring and early warning systems critical against glacial lake outburst floods.',
    keyTerms: [
      { term: 'Cryosphere', definition: 'Frozen water parts of the Earth system, including glaciers and snowpack.' },
      { term: 'Black Carbon', definition: 'Dark soot particles that absorb sunlight and speed up snow/ice melting.' },
      { term: 'GLOFs', definition: 'Glacial Lake Outburst Floods caused by unstable moraine-dammed lakes.' },
      { term: 'Mass Loss', definition: 'Net reduction in glacier ice volume over time.' },
      { term: 'Early Warning System', definition: 'Sensor and alert network protecting downstream valleys from sudden floods.' },
    ],
    mcqs: [
      {
        q: 'How many people depend on freshwater from the Himalayan cryosphere?',
        options: ['Around 10 million', 'Over 1 billion', 'Under 50 million', 'About 200 million'],
        answer: 'Over 1 billion',
      },
      {
        q: 'What accelerates glacier mass loss besides rising temperatures?',
        options: ['Ocean tides', 'Black carbon deposition', 'Solar eclipses', 'Deep earthquakes'],
        answer: 'Black carbon deposition',
      },
      {
        q: 'What does GLOF stand for?',
        options: [
          'Global Land Observation Framework',
          'Glacial Lake Outburst Flood',
          'Granite Layer Overflow Factor',
          'General Climate Output Forecast',
        ],
        answer: 'Glacial Lake Outburst Flood',
      },
      {
        q: 'What do researchers recommend for mountain valleys?',
        options: [
          'Closing all weather stations',
          'High-altitude monitoring and community early warning systems',
          'Draining major rivers',
          'Ignoring satellite data',
        ],
        answer: 'High-altitude monitoring and community early warning systems',
      },
      {
        q: 'What tool observed the accelerated mass loss?',
        options: ['Submarines', 'Satellite observations', 'Wind tunnels', 'Microscopes'],
        answer: 'Satellite observations',
      },
    ],
    simpleExplanationNe:
      'हिमालका हिमनदीहरू करोडौं मानिसका लागि पानीको स्रोत हुन्। तर तापक्रम बढ्दा हिउँ छिटो पग्लिएर हिमताल फुट्ने खतरा बढेकाले समयमै चेतावनी दिने प्रणाली जरूरी छ।',
    simpleExplanationEn:
      'Himalayan glaciers feed rivers for over a billion people. Because warmer air melts them faster, mountain communities need early warning systems to stay safe from sudden glacial lake floods.',
  },
];

export const COACH_MODES = {
  everyday: {
    subtitle: 'Everyday Casual Conversation Mode',
    promptMode: 'Prompt Mode: Natural Flow',
    initialMessages: [
      {
        sender: 'ai',
        text: 'Hi there! How has your week been going so far? Working on anything exciting?',
        subtext: 'नमस्ते! तपाईंको यो हप्ता कस्तो बितिरहेको छ? केही रमाइलो काम गर्दै हुनुहुन्छ?',
      },
      {
        sender: 'user',
        text: 'Yes! Our 3-person team is building an AI language assistant using React and FastAPI.',
      },
      {
        sender: 'ai',
        text: 'That sounds like a fantastic full-stack project! Which feature has been the most fun to design?',
        subtext: 'यो त निकै राम्रो फुल-स्ट्याक प्रोजेक्ट रहेछ! कुन फिचर डिजाइन गर्न सबैभन्दा रमाइलो भयो?',
      },
    ],
    score: 88,
    rubric: [
      { label: 'Grammar Accuracy', value: 92, color: '#434EC7' },
      { label: 'Vocabulary Range', value: 84, color: '#0D9488' },
      { label: 'Sentence Clarity', value: 90, color: '#0284C7' },
      { label: 'Answer Relevance', value: 86, color: '#7C3AED' },
    ],
    strengthNe: 'विनम्र भूतकाल (〜ました) को स्वाभाविक प्रयोग र स्पष्ट सन्दर्भ।',
    strengthEn: 'Clear project framing and natural use of technical vocabulary.',
    improvementNe: 'वाक्यलाई अझ प्रभावकारी बनाउन "〜ので" (किनभने) जस्ता संयोजक शब्दहरू थप्ने प्रयास गर्नुहोस्।',
    improvementEn: 'Try adding causal connectors like "because" or "specifically" to expand your explanation.',
  },
  interview: {
    subtitle: 'Technical & Behavioral Interview Mode',
    promptMode: 'Prompt Mode: STAR Rubric',
    initialMessages: [
      {
        sender: 'ai',
        text: 'Welcome to your mock interview. Could you walk me through a challenging technical bug your team solved recently?',
        subtext: 'अन्तर्वार्ता अभ्यासमा स्वागत छ। तपाईंको टोलीले हालसालै समाधान गरेको एक कठिन प्राविधिक समस्या बारे बताउन सक्नुहुन्छ?',
      },
      {
        sender: 'user',
        text: 'We resolved an authentication token expiry issue by adding clean 401 handling and Pydantic validation.',
      },
      {
        sender: 'ai',
        text: 'Great structure! How did you verify that edge cases were covered before deploying?',
        subtext: 'राम्रो प्रस्तुति! डिप्लोय गर्नुअघि एज-केसहरू कसरी जाँच गर्नुभयो?',
      },
    ],
    score: 91,
    rubric: [
      { label: 'Grammar Accuracy', value: 94, color: '#434EC7' },
      { label: 'Vocabulary Range', value: 89, color: '#0D9488' },
      { label: 'Sentence Clarity', value: 92, color: '#0284C7' },
      { label: 'Answer Relevance', value: 90, color: '#7C3AED' },
    ],
    strengthNe: 'प्राविधिक शब्दावली र स्पष्ट कारण-परिणाम संरचना।',
    strengthEn: 'Strong STAR structure with concise technical terminology.',
    improvementNe: 'परिणामलाई संख्यात्मक रूपमा (जस्तै: latency वा error rate) उल्लेख गर्दा उत्तर अझ बलियो हुन्छ।',
    improvementEn: 'Quantifying the outcome (e.g., error rate reduction) will make your answer even stronger.',
  },
};
