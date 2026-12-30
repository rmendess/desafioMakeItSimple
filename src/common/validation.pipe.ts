import {
  BadRequestException,
  StandardSchemaValidationPipe,
} from '@nestjs/common';

export const validationPipe = new StandardSchemaValidationPipe({
  exceptionFactory: (issues) =>
    new BadRequestException(issues.map((issue) => issue.message).join('. ')),
});
