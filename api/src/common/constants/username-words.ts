export interface LanguageDictionary {
  adjectives: string[];
  nouns: string[];
  order: 'adj_noun' | 'noun_adj';
  separator: string;
}

export type SupportedLocale = 'en' | 'ar';

export const USERNAME_DICTIONARIES: Record<
  SupportedLocale,
  LanguageDictionary
> = {
  en: {
    order: 'adj_noun',
    separator: '',
    adjectives: [
      'Fried',
      'Crazy',
      'Handsome',
      'Slow',
      'Fluffy',
      'Sneaky',
      'Epic',
      'Jumpy',
      'Silly',
      'Clumsy',
    ],
    nouns: [
      'Taco',
      'Goat',
      'Sandwich',
      'Bunny',
      'Potato',
      'Waffle',
      'Penguin',
      'Ninja',
      'Falcon',
      'Muffin',
    ],
  },
  ar: {
    order: 'noun_adj',
    separator: '_',
    nouns: [
      'بطة',
      'فلافل',
      'صاروخ',
      'بطاطس',
      'كنغر',
      'شاورما',
      'تمساح',
      'كفتة',
      'طماطم',
      'باندا',
    ],
    adjectives: [
      'سريعة',
      'مجنونة',
      'طائرة',
      'مقرمشة',
      'غاضبة',
      'فضائية',
      'كسولة',
      'حائرة',
      'ذكية',
      'ضاحكة',
    ],
  },
};
