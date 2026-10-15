import * as billingRepo from "../database/repository/billingRepo";
import { formatDateTimeForClinic } from "../utils/dateUtils";

const ITEMS_PER_PAGE = 20;

function normalizeStatus(value) {
  if (!value || value === "All") {
    return "all";
  }

  return value;
}

function normalizePage(value) {
  const page = Number(value);

  if (!Number.isFinite(page) || page < 1) {
    return 1;
  }

  return Math.floor(page);
}

function normalizeAmount(amount) {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    throw new Error("Amount must be a valid number");
  }

  if (value < 0) {
    throw new Error("Amount cannot be negative");
  }

  return value;
}

function formatBill(bill) {
  return {
    id: bill.billId,
    amount: Number(bill.amount ?? 0),
    status: bill.billStatus,
    date: bill.billDate,
    paidAt: bill.paidAt ?? null,

    appointment: {
      id: bill.appointmentId,
      reason: bill.reason,
      date: bill.appointmentDate,
    },

    patient: {
      id: bill.patientId,
      name: `${bill.firstName ?? ""} ${bill.lastName ?? ""}`.trim(),
    },
  };
}

/**
 * Fetch paginated billing records.
 */
export async function fetchBillingDashboard(
  statusFilter = "all",
  page = 1,
  filters = {},
) {
  const normalizedStatus = normalizeStatus(statusFilter);
  const normalizedPage = normalizePage(page);

  const { data, total } = await billingRepo.getBills(
    normalizedStatus,
    normalizedPage,
    {
      search: filters.search ?? "",
      dateFrom: filters.dateFrom ?? "",
      dateTo: filters.dateTo ?? "",
    },
  );

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  const bills = data.map(formatBill);

  const totalUnpaid = await billingRepo.getTotalUnpaid();

  return {
    bills,
    total: Number(total ?? 0),
    totalPages,
    totalUnpaid: Number(totalUnpaid ?? 0),
  };
}

/**
 * Get billing summary for the selected date range.
 */
export async function getBillingSummary(filters = {}) {
  const summary = await billingRepo.getBillingSummary({
    dateFrom: filters.dateFrom ?? "",
    dateTo: filters.dateTo ?? "",
  });

  return {
    totalCount: Number(summary?.totalCount ?? 0),
    totalAmount: Number(summary?.totalAmount ?? 0),

    paidCount: Number(summary?.paidCount ?? 0),
    paidAmount: Number(summary?.paidAmount ?? 0),

    unpaidCount: Number(summary?.unpaidCount ?? 0),
    unpaidAmount: Number(summary?.unpaidAmount ?? 0),
  };
}

/**
 * Mark a billing record as paid.
 */
export async function processPayment(billId) {
  if (!billId) {
    throw new Error("Bill ID is required");
  }

  const bill = await billingRepo.getBillDetails(billId);

  if (!bill) {
    throw new Error("Billing record not found");
  }

  if (bill.status === "Paid") {
    throw new Error("This bill is already paid");
  }

  await billingRepo.markBillAsPaid(billId);
}

/**
 * Update billing amount.
 */
export async function updateBillAmount(billId, amount) {
  if (!billId) {
    throw new Error("Bill ID is required");
  }

  const normalizedAmount = normalizeAmount(amount);

  await billingRepo.updateBillAmount(
    billId,
    normalizedAmount,
  );
}

/**
 * Create a new billing record.
 */
export async function addNewBill(appointmentId, amount) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required");
  }

  const normalizedAmount = normalizeAmount(amount);

  if (normalizedAmount <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  const existingBill = await billingRepo.getByAppointmentId(
    appointmentId,
  );

  if (existingBill) {
    throw new Error(
      "A billing record already exists for this appointment",
    );
  }

  return billingRepo.createBill(
    appointmentId,
    normalizedAmount,
  );
}

/**
 * Get number of patients with unpaid billing records.
 */
export async function getUnpaidLength() {
  return billingRepo.getUnpaidLength();
}

/**
 * Get billing record by appointment.
 */
export async function getByAppointmentId(appointmentId) {
  const billing = await billingRepo.getByAppointmentId(
    appointmentId,
  );

  if (!billing) {
    return {
      billing: null,
    };
  }

  return {
    billing: {
      ...billing,
      amount: Number(billing.amount ?? 0),
      createdAt: formatDateTimeForClinic(
        billing.createdAt,
      ),
      paidAt: formatDateTimeForClinic(
        billing.paidAt,
      ),
    },
  };
}

/**
 * Get complete billing details.
 */
export async function getBillDetails(billId) {
  if (!billId) {
    throw new Error("Bill ID is required");
  }

  const bill = await billingRepo.getBillDetails(billId);

  if (!bill) {
    return null;
  }

  return {
    ...bill,
    amount: Number(bill.amount ?? 0),
    createdAt: formatDateTimeForClinic(
      bill.createdAt,
    ),
    paidAt: formatDateTimeForClinic(
      bill.paidAt,
    ),
  };
}

/**
 * Get total unpaid amount.
 */
export async function getTotalUnpaid() {
  return billingRepo.getTotalUnpaid();
}

/**
 * Get billing records for an appointment profile.
 */
export async function getProfileBilling(appointmentId) {
  const rows = await billingRepo.getProfileBilling(
    appointmentId,
  );

  return rows.map((row) => ({
    ...row,
    amount: Number(row.amount ?? 0),
    createdAt: formatDateTimeForClinic(
      row.createdAt,
    ),
  }));
}