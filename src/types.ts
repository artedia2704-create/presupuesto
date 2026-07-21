/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  time: string;
  type: 'Económico' | 'Necesidad' | 'Prescindible' | 'Ingreso';
  status: 'Pagado' | 'Pendiente' | 'Cancelado' | 'Recibido';
  initials: string;
  avatarColor: string;
  description?: string;
  paymentMethod?: string;
  isIncome?: boolean;
}

export interface ChartPoint {
  date: string;
  spent: number;
  budget: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  percentSpent: number;
}
