import { Injectable } from '@nestjs/common';
import {
  USERNAME_DICTIONARIES,
  SupportedLocale,
} from '../constants/username-words';

@Injectable()
export class UsernameService {
  private getRandomElement(list: string[]): string {
    return list[Math.floor(Math.random() * list.length)];
  }

  private getRandomNumber(min = 10, max = 99): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  generate(locale: SupportedLocale = 'en'): string {
    const config = USERNAME_DICTIONARIES[locale] || USERNAME_DICTIONARIES.en;
    const adjective = this.getRandomElement(config.adjectives);
    const noun = this.getRandomElement(config.nouns);
    const num = this.getRandomNumber(10, 99);

    if (config.order === 'noun_adj') {
      return `${noun}${config.separator}${adjective}${config.separator}${num}`;
    }

    return `${adjective}${config.separator}${noun}${config.separator}${num}`;
  }
}
