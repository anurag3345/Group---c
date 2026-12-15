export const curriculumEs = {
  code: "es",
  scripts: [
    {
      id: "vowels",
      labelEn: "5 Pure Vowels (Vocales)",
      labelNe: "५ शुद्ध स्वर (Vocales)",
      descEn: "Spanish has 5 clean, steady vowels that never change sound.",
      descNe: "स्पेनिसमा ५ शुद्ध र स्थिर स्वर हुन्छन् जसको ध्वनि कहिल्यै बदलिँदैन।",
      chars: [
        { char: "A a", reading: "a", ipa: "/a/", pronEn: "Always like 'a' in 'father'.", pronNe: "सधैं 'आ' जस्तै स्पष्ट उच्चारण हुन्छ।", example: "agua", exampleMeaningEn: "Water", exampleMeaningNe: "पानी", distractors: ["e", "o"] },
        { char: "E e", reading: "e", ipa: "/e/", pronEn: "Clean 'e' as in 'met'.", pronNe: "'ए' जस्तै सफा उच्चारण हुन्छ।", example: "escuela", exampleMeaningEn: "School", exampleMeaningNe: "विद्यालय", distractors: ["i", "a"] },
        { char: "I i", reading: "i", ipa: "/i/", pronEn: "Like 'ee' in 'see'.", pronNe: "'इ' वा 'ई' जस्तै उच्चारण हुन्छ।", example: "isla", exampleMeaningEn: "Island", exampleMeaningNe: "टापु", distractors: ["e", "u"] },
        { char: "O o", reading: "o", ipa: "/o/", pronEn: "Round, short 'o' as in 'more'.", pronNe: "छोटो र स्पष्ट 'ओ' ध्वनि।", example: "ojo", exampleMeaningEn: "Eye", exampleMeaningNe: "आँखा", distractors: ["u", "a"] },
        { char: "U u", reading: "u", ipa: "/u/", pronEn: "Like 'oo' in 'food'.", pronNe: "'उ' वा 'ऊ' जस्तै उच्चारण हुन्छ।", example: "uno", exampleMeaningEn: "One", exampleMeaningNe: "एक", distractors: ["o", "i"] },
      ],
    },
    {
      id: "special",
      labelEn: "Special Letters (ñ, ll, rr, h)",
      labelNe: "विशेष अक्षर (ñ, ll, rr, h)",
      descEn: "Master Spanish's unique sounds: ñ, silent h, and rolled r.",
      descNe: "स्पेनिसका विशेष ध्वनि सिक्नुहोस्: ñ, मौन h, र घुमाउरो r।",
      chars: [
        { char: "Ñ ñ", reading: "eñe (ny)", ipa: "/ɲ/", pronEn: "Sounds like 'ny' in 'canyon'.", pronNe: "'न्य' जस्तै (canyon को ny) उच्चारण हुन्छ।", example: "mañana", exampleMeaningEn: "Tomorrow / Morning", exampleMeaningNe: "भोलि / बिहान", distractors: ["n", "ll"] },
        { char: "H h", reading: "silent", ipa: "∅", pronEn: "Always silent! 'Hola' is pronounced 'ola'.", pronNe: "सधैं मौन हुन्छ! 'Hola' लाई 'ओला' भनिन्छ।", example: "hola", exampleMeaningEn: "Hello", exampleMeaningNe: "नमस्ते", distractors: ["j", "r"] },
        { char: "J j", reading: "hota (kh)", ipa: "/x/", pronEn: "Breathy 'h' from the back of the throat.", pronNe: "घाँटीबाट निस्कने बलियो 'ह/ख' ध्वनि।", example: "jugo", exampleMeaningEn: "Juice", exampleMeaningNe: "जुस", distractors: ["y", "g"] },
        { char: "LL ll", reading: "y", ipa: "/ʝ/", pronEn: "Sounds like 'y' in 'yes' in most dialects.", pronNe: "धेरैजसो स्थानमा 'य' जस्तै उच्चारण हुन्छ।", example: "llamo", exampleMeaningEn: "I call", exampleMeaningNe: "म बोलाउँछु / मेरो नाम", distractors: ["l", "n"] },
      ],
    },
    {
      id: "accents",
      labelEn: "Accents & Marks (á, é, ¿, ¡)",
      labelNe: "उच्चारण चिन्ह (á, é, ¿, ¡)",
      descEn: "Accent marks tell you exactly which syllable to stress, and questions open with ¿.",
      descNe: "उच्चारण चिन्हले कुन अक्षरमा जोड दिने बताउँछ, र प्रश्नको सुरुमा ¿ राखिन्छ।",
      chars: [
        { char: "á / é / í", reading: "stressed", ipa: "/ˈ/", pronEn: "Stress the accented vowel strongly.", pronNe: "चिन्ह भएको स्वरमा स्पष्ट जोड दिनुहोस्।", example: "café", exampleMeaningEn: "Coffee", exampleMeaningNe: "कफी", distractors: ["silent", "short"] },
        { char: "¿ ?", reading: "question", ipa: "?", pronEn: "Questions begin with ¿ and end with ?.", pronNe: "स्पेनिस प्रश्न ¿ बाट सुरु भई ? मा अन्त्य हुन्छ।", example: "¿Cómo estás?", exampleMeaningEn: "How are you?", exampleMeaningNe: "तपाईंलाई कस्तो छ?", distractors: ["accent", "pause"] },
      ],
    },
  ],
  vocabCategories: [
    {
      id: "greetings",
      labelEn: "Greetings",
      labelNe: "अभिवादन",
      items: [
        { word: "Hola", reading: "O-la", meaningEn: "Hello", meaningNe: "नमस्ते", example: "¡Hola! ¿Cómo estás?", exampleMeaningEn: "Hello! How are you?", exampleMeaningNe: "नमस्ते! तपाईंलाई कस्तो छ?" },
        { word: "Buenos días", reading: "BWE-nos DEE-as", meaningEn: "Good morning", meaningNe: "शुभ प्रभात", example: "Buenos días, profesor.", exampleMeaningEn: "Good morning, teacher.", exampleMeaningNe: "शुभ प्रभात, गुरु।" },
        { word: "Gracias", reading: "GRA-syas", meaningEn: "Thank you", meaningNe: "धन्यवाद", example: "Muchas gracias por tu ayuda.", exampleMeaningEn: "Thank you very much for your help.", exampleMeaningNe: "तपाईंको सहयोगको लागि धेरै धन्यवाद।" },
        { word: "Por favor", reading: "por fa-VOR", meaningEn: "Please", meaningNe: "कृपया", example: "Agua, por favor.", exampleMeaningEn: "Water, please.", exampleMeaningNe: "कृपया पानी दिनुहोस्।" },
      ],
    },
    {
      id: "numbers",
      labelEn: "Numbers",
      labelNe: "सङ्ख्या",
      items: [
        { word: "Uno", reading: "OO-no", meaningEn: "One (1)", meaningNe: "एक (१)", example: "Tengo un libro.", exampleMeaningEn: "I have one book.", exampleMeaningNe: "मसँग एउटा किताब छ।" },
        { word: "Dos", reading: "dohs", meaningEn: "Two (2)", meaningNe: "दुई (२)", example: "Dos cafés, por favor.", exampleMeaningEn: "Two coffees, please.", exampleMeaningNe: "कृपया दुई कप कफी दिनुहोस्।" },
        { word: "Tres", reading: "trehs", meaningEn: "Three (3)", meaningNe: "तीन (३)", example: "Son las tres.", exampleMeaningEn: "It is three o'clock.", exampleMeaningNe: "तीन बजेको छ।" },
        { word: "Diez", reading: "dyehs", meaningEn: "Ten (10)", meaningNe: "दस (१०)", example: "Diez minutos más.", exampleMeaningEn: "Ten more minutes.", exampleMeaningNe: "थप दस मिनेट।" },
      ],
    },
    {
      id: "food",
      labelEn: "Food & Drinks",
      labelNe: "खाना र पेय",
      items: [
        { word: "Agua", reading: "AH-gwa", meaningEn: "Water", meaningNe: "पानी", example: "Bebo agua fría.", exampleMeaningEn: "I drink cold water.", exampleMeaningNe: "म चिसो पानी पिउँछु।" },
        { word: "Pan", reading: "pahn", meaningEn: "Bread", meaningNe: "पाउरोटी", example: "Como pan por la mañana.", exampleMeaningEn: "I eat bread in the morning.", exampleMeaningNe: "म बिहान पाउरोटी खान्छु।" },
        { word: "Café", reading: "ka-FEH", meaningEn: "Coffee", meaningNe: "कफी", example: "Quiero un café.", exampleMeaningEn: "I want a coffee.", exampleMeaningNe: "मलाई एक कप कफी चाहिन्छ।" },
        { word: "Manzana", reading: "man-SA-na", meaningEn: "Apple", meaningNe: "स्याउ", example: "La manzana es roja.", exampleMeaningEn: "The apple is red.", exampleMeaningNe: "स्याउ रातो छ।" },
      ],
    },
    {
      id: "family",
      labelEn: "Family & Colors",
      labelNe: "परिवार र रङ",
      items: [
        { word: "Madre", reading: "MA-dre", meaningEn: "Mother", meaningNe: "आमा", example: "Mi madre es amable.", exampleMeaningEn: "My mother is kind.", exampleMeaningNe: "मेरी आमा दयालु हुनुहुन्छ।" },
        { word: "Padre", reading: "PA-dre", meaningEn: "Father", meaningNe: "बुबा", example: "Mi padre trabaja hoy.", exampleMeaningEn: "My father works today.", exampleMeaningNe: "मेरो बुबा आज काम गर्नुहुन्छ।" },
        { word: "Rojo", reading: "RO-ho", meaningEn: "Red", meaningNe: "रातो", example: "El coche es rojo.", exampleMeaningEn: "The car is red.", exampleMeaningNe: "गाडी रातो छ।" },
        { word: "Azul", reading: "a-SOOL", meaningEn: "Blue", meaningNe: "नीलो", example: "El cielo es azul.", exampleMeaningEn: "The sky is blue.", exampleMeaningNe: "आकाश नीलो छ।" },
      ],
    },
  ],
  grammar: [
    {
      id: "es-svo",
      titleEn: "1. Sentence Structure & Subject Drop (SVO)",
      titleNe: "१. वाक्य संरचना र सर्वनाम (SVO)",
      explanationEn: "Spanish uses Subject + Verb + Object order, and you can often drop 'yo' (I) because the verb ending already tells who is speaking!",
      explanationNe: "स्पेनिस वाक्य कर्ता + क्रिया + कर्म (SVO) क्रममा हुन्छ, र क्रियाको अन्त्यले नै कर्ता जनाउने हुँदा 'yo' (म) प्रायः नलेख्दा पनि हुन्छ।",
      pattern: "(Yo) + [Verb] + [Object]",
      breakdown: [
        { token: "(Yo)", roleEn: "I (optional)", roleNe: "म (ऐच्छिक)" },
        { token: "bebo", roleEn: "drink (1st person)", roleNe: "पिउँछु" },
        { token: "agua", roleEn: "water (Object)", roleNe: "पानी (कर्म)" },
      ],
      quiz: {
        questionEn: "Why can you say 'Bebo agua' without 'Yo'?",
        questionNe: "'Yo' नराखी 'Bebo agua' किन भन्न सकिन्छ?",
        options: [
          { en: "The -o ending on 'bebo' already means 'I'", ne: "'bebo' को अन्त्यमा रहेको -o ले नै 'म' जनाउँछ" },
          { en: "Spanish has no word for 'I'", ne: "स्पेनिसमा 'म' भन्ने शब्द हुँदैन" },
          { en: "Verbs always come last", ne: "क्रिया सधैं अन्त्यमा आउँछ" },
        ],
        answerIndex: 0,
      },
    },
    {
      id: "es-gender",
      titleEn: "2. Noun Gender & Articles (el / la)",
      titleNe: "२. नामको लिङ्ग र आर्टिकल (el / la)",
      explanationEn: "Every Spanish noun is masculine (el, often ending in -o) or feminine (la, often ending in -a).",
      explanationNe: "प्रत्येक स्पेनिस नाम पुल्लिङ्ग (el, प्रायः -o बाट अन्त्य) वा स्त्रीलिङ्ग (la, प्रायः -a बाट अन्त्य) हुन्छ।",
      pattern: "el libro (the book, m.) • la casa (the house, f.)",
      breakdown: [
        { token: "el", roleEn: "the (masculine)", roleNe: "पुल्लिङ्ग आर्टिकल" },
        { token: "la", roleEn: "the (feminine)", roleNe: "स्त्रीलिङ्ग आर्टिकल" },
        { token: "casa", roleEn: "house (ends in -a)", roleNe: "घर (-a मा अन्त्य)" },
      ],
      quiz: {
        questionEn: "Which article fits 'manzana' (apple)?",
        questionNe: "'manzana' (स्याउ) को अगाडि कुन आर्टिकल लाग्छ?",
        options: [
          { en: "la manzana", ne: "la manzana" },
          { en: "el manzana", ne: "el manzana" },
          { en: "los manzana", ne: "los manzana" },
        ],
        answerIndex: 0,
      },
    },
  ],
  listening: {
    identify: [
      {
        id: "es-l1",
        audioText: "Buenos días",
        options: [
          { en: "Good morning", ne: "शुभ प्रभात" },
          { en: "Thank you", ne: "धन्यवाद" },
          { en: "Water", ne: "पानी" },
          { en: "Goodbye", ne: "अलविदा" },
        ],
        answerIndex: 0,
      },
      {
        id: "es-l2",
        audioText: "Muchas gracias",
        options: [
          { en: "Excuse me", ne: "माफ गर्नुहोस्" },
          { en: "Thank you very much", ne: "धेरै धन्यवाद" },
          { en: "My father", ne: "मेरो बुबा" },
          { en: "Three apples", ne: "तीन स्याउ" },
        ],
        answerIndex: 1,
      },
      {
        id: "es-l3",
        audioText: "Yo bebo agua",
        options: [
          { en: "I eat bread", ne: "म पाउरोटी खान्छु" },
          { en: "I am a student", ne: "म विद्यार्थी हुँ" },
          { en: "I drink water", ne: "म पानी पिउँछु" },
          { en: "I like coffee", ne: "मलाई कफी मन पर्छ" },
        ],
        answerIndex: 2,
      },
    ],
    shadowing: [
      { id: "es-s1", text: "¡Hola! ¿Cómo estás?", reading: "O-la, KO-mo es-TAS?", meaningEn: "Hello! How are you?", meaningNe: "नमस्ते! तपाईंलाई कस्तो छ?" },
      { id: "es-s2", text: "Soy estudiante", reading: "Soy es-tu-DYAN-te", meaningEn: "I am a student", meaningNe: "म विद्यार्थी हुँ" },
      { id: "es-s3", text: "Agua, por favor", reading: "AH-gwa, por fa-VOR", meaningEn: "Water, please", meaningNe: "कृपया पानी दिनुहोस्" },
    ],
  },
  lessons: [
    ...[
      ["es-1", 1, "5", "Introduction to Spanish & Pronunciation", "स्पेनिस परिचय र उच्चारण", "Alphabet", "वर्णमाला", "overview", "Spanish is phonetic — almost every letter sounds just like it looks! Start with its 5 pure vowels.", "स्पेनिस उच्चारणमा धेरै नियमित छ — अक्षर जस्तो लेखिन्छ त्यस्तै बोलिन्छ!", [{ char: "a e i o u", reading: "5 pure vowels", meaningEn: "Consistent single sounds", meaningNe: "स्थिर ध्वनि भएका ५ स्वर" }, { char: "Hola", reading: "O-la (silent h)", meaningEn: "Hello", meaningNe: "नमस्ते" }]],
      ["es-2", 2, "8", "The 5 Pure Vowels (a, e, i, o, u)", "५ शुद्ध स्वर (a, e, i, o, u)", "Vowels", "स्वर", "alphabet", "Practice crisp Spanish vowels in real words like agua, escuela, isla, ojo, uno.", "agua, escuela, isla, ojo, uno जस्ता शब्दमा स्पेनिस स्वर अभ्यास गर्नुहोस्।", [{ char: "A / E / I / O / U", reading: "a / e / i / o / u", meaningEn: "Never glide or change", meaningNe: "ध्वनि नबदलिने शुद्ध स्वर" }]],
      ["es-3", 3, "8", "Special Letters: ñ, ll, h, j", "विशेष अक्षर: ñ, ll, h, j", "Special Letters", "विशेष अक्षर", "alphabet", "Learn why H is silent in 'hola' and how ñ sounds like 'ny' in 'mañana'.", "'hola' मा H किन मौन हुन्छ र 'mañana' मा ñ कसरी उच्चारण हुन्छ सिक्नुहोस्।", [{ char: "ñ", reading: "ny (mañana)", meaningEn: "Tomorrow / Morning", meaningNe: "भोलि / बिहान" }, { char: "h", reading: "silent (hola)", meaningEn: "Hello", meaningNe: "नमस्ते" }]],
      ["es-4", 4, "8", "Accents & Inverted Punctuation (¿ ¡)", "उच्चारण चिन्ह र ¿ ¡", "Writing Rules", "लेखन नियम", "writing", "Spanish questions start with ¿ and accent marks like café show which syllable to stress.", "स्पेनिस प्रश्न ¿ बाट सुरु हुन्छन् र café जस्ता चिन्हले जोड देखाउँछन्।", [{ char: "¿Cómo estás?", reading: "KO-mo es-TAS?", meaningEn: "How are you?", meaningNe: "कस्तो छ?" }]],
      ["es-5", 5, "7", "Essential Polite Greetings", "आवश्यक विनम्र अभिवादन", "Greetings", "अभिवादन", "vocabulary", "Greet anyone warmly with Hola, Buenos días, Gracias, and Por favor.", "Hola, Buenos días, Gracias र Por favor प्रयोग गरेर अभिवादन गर्नुहोस्।", [{ char: "Gracias", reading: "GRA-syas", meaningEn: "Thank you", meaningNe: "धन्यवाद" }]],
      ["es-6", 6, "9", "Everyday Food & Family Words", "दैनिक खाना र परिवार शब्द", "Food & Family", "खाना र परिवार", "vocabulary", "Learn agua, pan, café, madre, and padre.", "agua, pan, café, madre र padre सिक्नुहोस्।", [{ char: "Agua / Pan", reading: "AH-gwa / pahn", meaningEn: "Water / Bread", meaningNe: "पानी / पाउरोटी" }]],
      ["es-7", 7, "8", "Definite Articles: el & la", "निश्चित आर्टिकल: el र la", "Gender & Articles", "लिङ्ग र आर्टिकल", "grammar", "Pair masculine nouns with 'el' and feminine nouns with 'la'.", "पुल्लिङ्ग नामसँग 'el' र स्त्रीलिङ्गसँग 'la' प्रयोग गर्नुहोस्।", [{ char: "el / la", reading: "masculine / feminine", meaningEn: "el libro / la casa", meaningNe: "el libro / la casa" }]],
      ["es-8", 8, "8", "Adjectives & Colors Agreement", "विशेषण र रङको मिलान", "Colors", "रङहरू", "vocabulary", "In Spanish, adjectives usually follow the noun and match gender: manzana roja.", "स्पेनिसमा विशेषण नामको पछाडि आउँछ र लिङ्गअनुसार मिल्छ।", [{ char: "rojo / azul", reading: "RO-ho / a-SOOL", meaningEn: "Red / Blue", meaningNe: "रातो / नीलो" }]],
      ["es-9", 9, "7", "Numbers 1–10 (Uno a Diez)", "सङ्ख्या १–१० (Uno देखि Diez)", "Numbers", "सङ्ख्या", "vocabulary", "Count smoothly from uno to diez.", "uno देखि diez सम्म सहजै गन्नुहोस्।", [{ char: "uno, dos, tres", reading: "1, 2, 3", meaningEn: "One, two, three", meaningNe: "एक, दुई, तीन" }]],
      ["es-10", 10, "10", "The Verb Ser (I am / You are)", "क्रिया Ser (म हुँ / तपाईं हुनुहुन्छ)", "Verbs", "क्रिया", "grammar", "Use 'soy' (I am) and 'eres' (you are) for identity and origin.", "परिचय र स्थान बताउन 'soy' र 'eres' प्रयोग गर्नुहोस्।", [{ char: "Soy estudiante", reading: "soy es-tu-DYAN-te", meaningEn: "I am a student", meaningNe: "म विद्यार्थी हुँ" }]],
      ["es-11", 11, "9", "Everyday Action Verbs (-ar / -er)", "दैनिक कार्य क्रिया (-ar / -er)", "Action Verbs", "कार्य क्रिया", "grammar", "Conjugate common verbs like hablo (I speak), como (I eat), bebo (I drink).", "hablo (बोल्छु), como (खान्छु), bebo (पिउँछु) प्रयोग गर्नुहोस्।", [{ char: "Bebo agua", reading: "BE-bo AH-gwa", meaningEn: "I drink water", meaningNe: "म पानी पिउँछु" }]],
      ["es-12", 12, "10", "Asking Simple Questions", "सरल प्रश्न सोध्ने तरिका", "Questions", "प्रश्नहरू", "grammar", "Ask ¿Dónde está...? (Where is...?) and ¿Cuánto cuesta? (How much?).", "¿Dónde está...? र ¿Cuánto cuesta? जस्ता प्रश्न सोध्नुहोस्।", [{ char: "¿Cómo te llamas?", reading: "KO-mo te YA-mas?", meaningEn: "What is your name?", meaningNe: "तपाईंको नाम के हो?" }]],
      ["es-13", 13, "12", "Simple First Conversations", "सरल पहिलो कुराकानी", "Conversation", "कुराकानी", "conversation", "Put greetings, introductions, and cafe orders together!", "अभिवादन, परिचय र क्याफे अर्डरलाई एकै कुराकानीमा जोड्नुहोस्!", [{ char: "Mucho gusto", reading: "MOO-cho GOOS-to", meaningEn: "Nice to meet you", meaningNe: "भेटेर खुसी लाग्यो" }]],
    ].map(([id, number, duration, titleEn, titleNe, tagEn, tagNe, type, explanationEn, explanationNe, items]) => ({
      id, number, duration, titleEn, titleNe, tagEn, tagNe, type, explanationEn, explanationNe, items,
      quiz: [
        { qEn: `In "${titleEn}", what does "${items[0].char}" mean?`, qNe: `"${titleNe}" मा "${items[0].char}" को अर्थ के हो?`, optsEn: [items[0].meaningEn, "Train station", "Good night"], optsNe: [items[0].meaningNe, "रेल स्टेसन", "शुभ रात्रि"], ans: 0, expEn: `"${items[0].char}" means ${items[0].meaningEn}.`, expNe: `"${items[0].char}" को अर्थ ${items[0].meaningNe} हो।` },
        { qEn: "In Spanish, how is the letter 'h' in 'hola' pronounced?", qNe: "'hola' मा 'h' अक्षर कसरी उच्चारण गरिन्छ?", optsEn: ["Silent", "Like 'k'", "Like 'ch'"], optsNe: ["मौन (उच्चारण हुँदैन)", "'क' जस्तो", "'च' जस्तो"], ans: 0, expEn: "Spanish 'h' is always silent.", expNe: "स्पेनिसमा 'h' सधैं मौन हुन्छ।" },
        { qEn: "Which opening mark begins a Spanish question?", qNe: "स्पेनिस प्रश्नको सुरुमा कुन चिन्ह राखिन्छ?", optsEn: ["¿", "¡", "@"], optsNe: ["¿", "¡", "@"], ans: 0, expEn: "Questions open with ¿ and close with ?.", expNe: "प्रश्न ¿ बाट सुरु हुन्छ।" },
        { qEn: "Which word means 'Water' in Spanish?", qNe: "स्पेनिसमा 'पानी' लाई के भनिन्छ?", optsEn: ["agua", "pan", "hola"], optsNe: ["agua", "pan", "hola"], ans: 0, expEn: "Agua means water.", expNe: "Agua को अर्थ पानी हो।" },
      ],
    })),
  ],
};
