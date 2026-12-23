import AuditLog from '../models/AuditLog.js';
import Notification from '../models/Notification.js';

export async function recordAudit({ actor, action, targetType = '', targetId = '', details = '' }) {
  try {
    await AuditLog.create({
      actor: actor?._id || null,
      actorEmail: actor?.email || '',
      actorRole: actor?.role || 'system',
      action,
      targetType,
      targetId: targetId ? String(targetId) : '',
      details,
    });
  } catch {
    // Non-blocking audit telemetry
  }
}

export async function notifyUser({ userId, title, message, type = 'system', link = '' }) {
  try {
    await Notification.create({
      user: userId,
      title,
      message,
      type,
      link,
    });
  } catch {
    // Non-blocking notification insert
  }
}
