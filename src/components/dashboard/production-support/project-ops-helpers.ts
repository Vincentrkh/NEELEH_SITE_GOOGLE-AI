import {
  DELIVERABLE_QC_LABELS,
  OPS_PROJECT_ALLOWED_TRANSITIONS,
  OPS_PROJECT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PRODUCTION_CURRENCIES,
  PRODUCTION_OPS_PROJECT_STATUSES,
  PRODUCTION_PAYMENT_METHODS,
  PRODUCTION_PAYMENT_STATUSES,
  PRODUCTION_TASK_PRIORITIES,
  PRODUCTION_TASK_STATUSES,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  formatCurrencyTotals,
  sumAmountsByCurrency,
  type ProductionCurrency,
  type ProductionDeliverableQcStatus,
  type ProductionOpsProjectStatus,
  type ProductionPaymentMethod,
  type ProductionPaymentStatus,
  type ProductionTaskPriority,
  type ProductionTaskStatus,
} from "@/lib/domain/production-support";

export {
  DELIVERABLE_QC_LABELS,
  OPS_PROJECT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PRODUCTION_CURRENCIES,
  PRODUCTION_OPS_PROJECT_STATUSES,
  PRODUCTION_PAYMENT_METHODS,
  PRODUCTION_PAYMENT_STATUSES,
  PRODUCTION_TASK_PRIORITIES,
  PRODUCTION_TASK_STATUSES,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  formatCurrencyTotals,
  sumAmountsByCurrency,
  type ProductionCurrency,
  type ProductionDeliverableQcStatus,
  type ProductionOpsProjectStatus,
  type ProductionPaymentMethod,
  type ProductionPaymentStatus,
  type ProductionTaskPriority,
  type ProductionTaskStatus,
};

export function OPS_PROJECT_STATUS_ALLOWED_SAFE(
  current: string,
): ProductionOpsProjectStatus[] {
  const valid = (
    PRODUCTION_OPS_PROJECT_STATUSES as readonly string[]
  ).includes(current);
  if (!valid) return [...PRODUCTION_OPS_PROJECT_STATUSES];
  const st = current as ProductionOpsProjectStatus;
  return Array.from(new Set([st, ...(OPS_PROJECT_ALLOWED_TRANSITIONS[st] ?? [])]));
}
