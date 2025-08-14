import { app } from './app';
import { env } from './env';

const start = async () => {
  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    app.log.info(`Server listening on http://localhost:3333`);
    app.log.info(`API Docs available on http://localhost:3333/docs`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();