import { db } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";
import type { AuditAction } from "@/lib/db/schema";

interface AuditEntry {
  accountId?: string | null;
  userId?: string | null;
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}

export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      accountId: entry.accountId ?? null,
      userId: entry.userId ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
    });
  } catch {
    // Audit logging should never break the main flow
    console.error("Failed to write audit log:", entry.action);
  }
}
