import { err, ok, type Result } from "./result.js";

/** Branded type: a plain string can't be passed where an OrderId is expected. */
export type OrderId = string & { readonly __brand: "OrderId" };

export type OrderStatus =
  | { readonly kind: "draft" }
  | { readonly kind: "submitted"; readonly submittedAt: Date }
  | { readonly kind: "approved"; readonly approvedBy: string }
  | { readonly kind: "cancelled"; readonly reason: string };

export type OrderError = "invalid-id";

export function parseOrderId(raw: string): Result<OrderId, OrderError> {
  return /^ord_[a-z0-9]{8}$/.test(raw) ? ok(raw as OrderId) : err("invalid-id");
}

export function describeStatus(status: OrderStatus): string {
  // Adding a new kind to OrderStatus fails typecheck and lint until handled here.
  switch (status.kind) {
    case "draft":
      return "Draft";
    case "submitted":
      return `Submitted at ${status.submittedAt.toISOString()}`;
    case "approved":
      return `Approved by ${status.approvedBy}`;
    case "cancelled":
      return `Cancelled: ${status.reason}`;
  }
}
