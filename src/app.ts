import fastify from 'fastify';
import { transactionsRoutes } from './routes/transaction.js';
import cookie from '@fastify/cookie';

export const app = fastify();

app.register(cookie)

app.register(transactionsRoutes, {
    prefix: 'transactions'
});
  