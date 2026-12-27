import * as expenseModel from '../models/expenses.model.js';
import { HttpError } from '../utils/httpError.js';

const BASE_PATH = '/api/expenses';

const ENDPOINTS = [
  { method: 'GET', path: '/', description: 'API info and endpoint list' },
  {
    method: 'GET',
    path: '/api/expenses',
    description: 'List all expenses (optional filter: ?category=<value>)',
  },
  { method: 'GET', path: '/api/expenses/:id', description: 'Get one expense by ID' },
  { method: 'POST', path: '/api/expenses', description: 'Create a new expense' },
  { method: 'PUT', path: '/api/expenses/:id', description: 'Replace an existing expense' },
  {
    method: 'PATCH',
    path: '/api/expenses/:id',
    description: 'Partially update an existing expense',
  },
  { method: 'DELETE', path: '/api/expenses/:id', description: 'Delete an expense' },
];

export function getApiInfo(req, res) {
  res.status(200).json({
    data: {
      fullName: 'Dias Tursynbay',
      group: 'SE-2537',
      studentIdLastDigit: 9,
      variant: 9,
      resource: 'Expenses',
      basePath: BASE_PATH,
      filterBy: 'category',
      endpoints: ENDPOINTS,
    },
  });
}

export async function listExpenses(req, res) {
  const expenses = await expenseModel.findAll({ category: req.query.category });

  res.status(200).json({
    count: expenses.length,
    data: expenses,
  });
}

export async function getExpenseById(req, res) {
  const expense = await expenseModel.findById(req.params.id);

  if (!expense) {
    throw new HttpError(404, 'Expense not found');
  }

  res.status(200).json({ data: expense });
}

export async function createExpense(req, res) {
  const created = await expenseModel.create(req.body);

  res.set('Location', `${BASE_PATH}/${created.id}`);
  res.status(201).json({ data: created });
}

export async function replaceExpense(req, res) {
  const replaced = await expenseModel.replace(req.params.id, req.body);

  if (!replaced) {
    throw new HttpError(404, 'Expense not found');
  }

  res.status(200).json({ data: replaced });
}

export async function updateExpense(req, res) {
  const updated = await expenseModel.update(req.params.id, req.body);

  if (!updated) {
    throw new HttpError(404, 'Expense not found');
  }

  res.status(200).json({ data: updated });
}

export async function deleteExpense(req, res) {
  const deleted = await expenseModel.remove(req.params.id);

  if (!deleted) {
    throw new HttpError(404, 'Expense not found');
  }

  res.status(204).end();
}
