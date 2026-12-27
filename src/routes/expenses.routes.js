import { Router } from 'express';
import {
  createExpense,
  deleteExpense,
  getExpenseById,
  listExpenses,
  replaceExpense,
  updateExpense,
} from '../controllers/expenses.controller.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';
import { validate } from '../middleware/validate.js';
import { validateExpense } from '../models/expenses.model.js';

const router = Router();

router
  .route('/')
  .get(listExpenses)
  .post(validate(validateExpense), createExpense)
  .all(methodNotAllowed(['GET', 'POST']));

router
  .route('/:id')
  .get(getExpenseById)
  .put(validate(validateExpense), replaceExpense)
  .patch(validate(validateExpense, { partial: true }), updateExpense)
  .delete(deleteExpense)
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

export default router;
