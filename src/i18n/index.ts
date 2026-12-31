import { en, type TranslationDict } from './en';
import { hi } from './hi';
import type { Language, LocalizedText } from '../types/app';

export const dictionaries: Record<Language, TranslationDict> = { en, hi };

export function getLocalized(text: LocalizedText, lang: Language): string {
  return lang === 'hi' ? text.hi : text.en;
}
