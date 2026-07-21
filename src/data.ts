/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Expense, ChartPoint, BudgetSummary } from './types';

export const BUDGET_LIMIT = 3500000;

export const MOCK_EXPENSES: Expense[] = [
  {
    id: '1',
    name: 'Mercado Mensual',
    amount: 256000,
    category: 'Alimentación',
    date: '2026-06-28',
    time: '14:30',
    type: 'Económico',
    status: 'Pagado',
    initials: 'MM',
    avatarColor: 'bg-indigo-500',
    description: 'Compra de víveres para el mes en Éxito.',
    paymentMethod: 'Efectivo',
  },
  {
    id: '2',
    name: 'Suscripción Internet',
    amount: 89900,
    category: 'Servicios',
    date: '2026-06-25',
    time: '09:15',
    type: 'Necesidad',
    status: 'Pendiente',
    initials: 'SI',
    avatarColor: 'bg-emerald-500',
    description: 'Pago mensual de fibra óptica Claro.',
    paymentMethod: 'Débito Automático',
  },
  {
    id: '3',
    name: 'Gasolina',
    amount: 120000,
    category: 'Transporte',
    date: '2026-06-22',
    time: '18:45',
    type: 'Prescindible',
    status: 'Pagado',
    initials: 'GA',
    avatarColor: 'bg-orange-500',
    description: 'Tanqueo en Primax de la 100.',
    paymentMethod: 'Tarjeta Crédito',
  },
  {
    id: '4',
    name: 'Cine y Cena',
    amount: 60000,
    category: 'Entretenimiento',
    date: '2026-06-12',
    time: '21:00',
    type: 'Prescindible',
    status: 'Cancelado',
    initials: 'CC',
    avatarColor: 'bg-purple-500',
    description: 'Salida con amigos el viernes.',
    paymentMethod: 'N/A',
  },
];

export const CHART_DATA: ChartPoint[] = [
  { date: '1 Jun', spent: 0, budget: 0 },
  { date: '7 Jun', spent: 450000, budget: 800000 },
  { date: '14 Jun', spent: 1100000, budget: 1600000 },
  { date: '21 Jun', spent: 1550000, budget: 2400000 },
  { date: '28 Jun', spent: 1780000, budget: 3200000 },
  { date: '30 Jun', spent: 1837000, budget: 3500000 },
];

export const SUMMARY: BudgetSummary = {
  monthlyBudget: BUDGET_LIMIT,
  totalSpent: 1837000,
  availableBalance: BUDGET_LIMIT - 1837000,
  percentSpent: (1837000 / BUDGET_LIMIT) * 100,
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};
