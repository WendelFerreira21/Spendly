import type { FastifyInstance } from "fastify";
import { setupknex } from "../database.js";
import z from "zod";
import { randomUUID } from "node:crypto";
import { checkSessionId } from "../middlewares/check-session-id.js";


export async function transactionsRoutes(app: FastifyInstance){
    app.get('/', {preHandler: [checkSessionId]},async (request) => {
       const sessionId = request.cookies.sessionId;

       const transactions = await setupknex('transactions')
        .where('session_id', sessionId)
        .select()

        return {transactions};
    })

    app.get('/:id', {preHandler: [checkSessionId]}, async (request) => {

      const getTransactionParamsSchema = z.object({
      id: z.string().uuid(),
    })

     const { id } = getTransactionParamsSchema.parse(request.params)

     const sessionId = request.cookies.sessionId;

     const transaction = await setupknex('transactions')
      .where({
        session_id: sessionId,
        id,
      })
      .first()

      return { transaction }
    })

    app.get('/summary', {preHandler: [checkSessionId]}, async (request) => {
      const sessionId = request.cookies.sessionId
      
      const summary = await setupknex('transactions')
      .where('session_id', sessionId)
      .sum('amount', { as: 'amount' })
      .first()
      
      return { summary }
    })

    app.post('/', async (req, reply) => {
      const createTransactionBody = z.object({
        title: z.string(),
        amount: z.number(),
        type: z.enum(['credit', 'debit']),
      });

      const {title, amount, type} = createTransactionBody.parse(req.body);

        let sessionId = req.cookies.sessionId;

        if(!sessionId){
          sessionId = randomUUID();

          reply.cookie('sessionId', sessionId, {
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
          })
        }
        
        await setupknex('transactions').insert({
            id: randomUUID(),
            title,
            amount: type === 'credit' ? amount : amount * -1,
            session_id: sessionId,
        })
    
      
        return reply.status(201).send();

    })
}


