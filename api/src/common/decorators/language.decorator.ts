import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { SupportedLocale } from '../constants/username-words';

export const Language = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): SupportedLocale => {
    const req = ctx.switchToHttp().getRequest();
    const rawHeader: string = req.headers['accept-language'] || '';

    return rawHeader.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  },
);
