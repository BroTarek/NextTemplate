/**
 * Audit trail entry as recorded by .NET (e.g. an EF Core SaveChanges
 * interceptor writing to an append-only AuditLog table).
 * The frontend only READS audit data; it is never editable or deletable.
 */
export interface AuditChange {
  field: string;
  before: unknown;
  after: unknown;
}

export interface AuditEntry {
  id: string;
  at: string; // UTC ISO
  actor: { id: string; name: string };
  action: "created" | "updated" | "deleted" | "login";
  entity: { type: string; id: string; label: string };
  changes: AuditChange[];
  ip: string;
  correlationId: string; // links to Sentry/Loki/Serilog for the same request
}
