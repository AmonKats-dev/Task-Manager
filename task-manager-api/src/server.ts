import { createApp } from './app';
import { env } from './config/env';
import { logger } from './middleware/requestLogger';

const app = createApp();

app.listen(env.port, () => {
  logger.info(`task-manager-api listening on port ${env.port}`);
});
