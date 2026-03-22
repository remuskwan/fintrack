import type { FastifyInstance } from 'fastify'
import accountRoutes from './accounts.js'
import transactionRoutes from './transactions.js'
import categoryRoutes from './categories.js'
import budgetRoutes from './budgets.js'
import netWorthRoutes from './netWorth.js'
import dashboardRoutes from './dashboard.js'

export async function registerRoutes(fastify: FastifyInstance) {
  const prefix = '/api/v1'
  await fastify.register(accountRoutes, { prefix: `${prefix}/accounts` })
  await fastify.register(transactionRoutes, { prefix: `${prefix}/transactions` })
  await fastify.register(categoryRoutes, { prefix: `${prefix}/categories` })
  await fastify.register(budgetRoutes, { prefix: `${prefix}/budgets` })
  await fastify.register(netWorthRoutes, { prefix: `${prefix}/net-worth` })
  await fastify.register(dashboardRoutes, { prefix: `${prefix}/dashboard` })
}
