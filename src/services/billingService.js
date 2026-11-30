import api from "../api/api";
const ITEMS_PER_PAGE = 20;

function normalizeStatus(value) {
  if (!value || String(value).toLowerCase() === "all") {
    return "all";
  }

  return String(value).toLowerCase();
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
    id: bill.id,
    amount: Number(bill.amount ?? 0),
    status:
      String(bill.status).toLowerCase() === "paid"
        ? "Paid"
        : "Unpaid",
    date: bill.created_at,
    paidAt: bill.paid_at
      ? bill.paid_at
      : null,

    appointment: {
      id: bill.appointment_id,
      reason: bill.reason,
      date: bill.appointment_date,
    },

    patient: {
      id: bill.patient_id,
      name: `${bill.first_name ?? ""} ${bill.last_name ?? ""}`.trim(),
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

  const params = {
    status: normalizedStatus,
    page: normalizedPage,
    limit: ITEMS_PER_PAGE,
  };

  if (filters.search?.trim()) {
    params.search = filters.search.trim();
  }

  if (filters.dateFrom) {
    params.date_from = filters.dateFrom;
  }

  if (filters.dateTo) {
    params.date_to = filters.dateTo;
  }

  const { data } = await api.get("/billings/", { params });

  const bills = (data.items ?? []).map(formatBill);

  return {
    bills,
    total: Number(data.total_count ?? 0),
    totalPages: Math.ceil(
      Number(data.total_count ?? 0) /
      Number(data.limit || ITEMS_PER_PAGE)
    ),
    totalUnpaid: Number(data.total_unpaid ?? 0),
  };
}

/**
 * Get billing summary for the selected date range.
 */
export async function getBillingSummary(filters = {}) {
  const params = {};

  if (filters.dateFrom) {
    params.date_from = filters.dateFrom;
  }

  if (filters.dateTo) {
    params.date_to = filters.dateTo;
  }

  const { data } = await api.get("/billings/summary", {
    params,
  });

  return {
    totalCount: Number(data.total_count ?? 0),
    totalAmount: Number(data.total_amount ?? 0),

    paidCount: Number(data.paid_count ?? 0),
    paidAmount: Number(data.paid_amount ?? 0),

    unpaidCount: Number(data.unpaid_count ?? 0),
    unpaidAmount: Number(data.unpaid_amount ?? 0),
  };
}

/**
 * Mark a billing record as paid.
 */
export async function processPayment(billId) {
  if (!billId) {
    throw new Error("Bill ID is required");
  }

  try {
    const { data } = await api.post(
      `/billings/${billId}/pay`
    );

    return data;
  } catch (error) {
    const detail = error.response?.data?.detail;

    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : "Failed to process payment.";

    throw new Error(message);
  }
}

/**
 * Update billing amount.
 */
export async function updateBillAmount(billId, amount) {
  if (!billId) {
    throw new Error("Bill ID is required");
  }

  const normalizedAmount = normalizeAmount(amount);

  try {
    const { data } = await api.patch(
      `/billings/${billId}`,
      {
        amount: normalizedAmount,
      }
    );

    return {
      id: data.id,
      visitId: data.visit_id,
      amount: Number(data.amount),
      status: data.status,
      createdAt: data.created_at,
      paidAt: data.paid_at,
    };
  } catch (error) {
    const detail = error.response?.data?.detail;

    throw new Error(
      typeof detail === "string"
        ? detail
        : "Failed to update billing amount."
    );
  }
}



/**
 * Get number of patients with unpaid billing records.
 */
export async function getUnpaidLength() {
  const { data } = await api.get("/billings/unpaid/count");

  return Number(data.count ?? 0);
}
