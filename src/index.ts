

//import express, { Express, Request, Response } from 'express';
//import usersRouter from './routes/users';

//const app: Express = express();
//const port = 3000;

// Middleware
//app.use(express.json());
//app.use('/api/users', usersRouter);

//app.listen(port, () => {
  //console.log(`Server is running at http://localhost:${port}`);
//});
import 'dotenv/config';
import express from 'express';
import { connectMongo } from './db/mongo';
import webhookRouter from './webhooks';

const app = express();

// raw body JUST for /webhooks
app.use('/webhooks', express.raw({ type: '*/*' }), (req, _res, next) => {
  (req as any).rawBody = req.body; next();
});

// normal JSON for the rest of your routes
app.use(express.json());

// demo route
app.get('/health', (_req, res) => res.send('ok'));

app.use('/webhooks', webhookRouter);

(async () => {
  await connectMongo();
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => console.log(`Server http://localhost:${port}`));
})();
