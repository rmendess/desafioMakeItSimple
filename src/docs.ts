import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const SWAGGER_UI = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.36.0';

export function setupDocs(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Weather Records API')
    .setDescription('Consulta o clima e guarda o histórico de cada usuário.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  SwaggerModule.setup(
    'docs',
    app,
    () => SwaggerModule.createDocument(app, config),
    {
      customCssUrl: `${SWAGGER_UI}/swagger-ui.css`,
      customJs: [
        `${SWAGGER_UI}/swagger-ui-bundle.js`,
        `${SWAGGER_UI}/swagger-ui-standalone-preset.js`,
      ],
    },
  );
}
