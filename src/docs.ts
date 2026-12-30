import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupDocs(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Weather Records API')
    .setDescription('Consulta o clima e guarda o histórico de cada usuário.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, config),
  );
}
