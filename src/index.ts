import express, { Express, Request, Response } from 'express';
import usersRouter from './routes/users';

const app: Express = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use('/api/users', usersRouter);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});