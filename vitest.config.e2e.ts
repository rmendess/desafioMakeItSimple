import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      MONGODB_URI: 'mongodb://127.0.0.1:27017/weather_records_test',
    },
    fileParallelism: false,
  },
});
