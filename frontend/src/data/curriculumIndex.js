import { curriculumJa } from "./curriculumJa";
import { curriculumKo } from "./curriculumKo";
import { curriculumEs } from "./curriculumEs";
import { curriculumEn } from "./curriculumEn";
import { curriculumNe } from "./curriculumNe";
import { getLangMeta } from "./i18n";

export const CURRICULA = {
  ja: curriculumJa,
  ko: curriculumKo,
  es: curriculumEs,
  en: curriculumEn,
  ne: curriculumNe,
};

export function getCurriculum(langCode) {
  return CURRICULA[langCode] || CURRICULA.ja;
}

export function speakText(text, langCode, rate = 1.0) {
  if (typeof window === "undefined" || !window.speechSynthesis || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text));
    const meta = getLangMeta(langCode);
    utterance.lang = meta.speechLang;
    utterance.rate = rate;
    const voices = window.speechSynthesis.getVoices() || [];
    const prefix = meta.speechLang.split("-")[0];
    const match =
      voices.find((v) => v.lang.toLowerCase() === meta.speechLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) utterance.voice = match;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful no-op when speech synthesis is unavailable
  }
}
