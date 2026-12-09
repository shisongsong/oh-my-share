import { getDatabase } from './security.js';
import { grantBenefitDays } from './entitlements.js';

const REFERRAL_CODE = /^[A-Za-z0-9-]{1,64}$/;
const MAX_REFERRALS_PER_WINDOW = 5;
const REFERRAL_WINDOW_SECONDS = 30 * 86400;
const UPLOAD_BONUS = 20;
const MAX_UPLOAD_BONUS = 100;

export function normalizeReferralCode(value) {
  const code = String(value || '').trim();
  return REFERRAL_CODE.test(code) ? code : '';
}

export async function recordReferral(env, inviterId, inviteeId, now = Math.floor(Date.now() / 1000)) {
  const database = getDatabase(env);
  if (!database || !inviterId || !inviteeId || inviterId === inviteeId) return false;

  try {
    const inviter = await database
      .prepare('SELECT id FROM users WHERE id = ?')
      .bind(inviterId)
      .first();
    if (!inviter) return false;

    const recent = await database
      .prepare(
        `SELECT COUNT(*) AS n
         FROM referrals
         WHERE inviter_id = ? AND created_at >= ?`
      )
      .bind(inviterId, now - REFERRAL_WINDOW_SECONDS)
      .first();
    if (Number(recent?.n) >= MAX_REFERRALS_PER_WINDOW) return false;

    await database
      .prepare(
        `INSERT INTO referrals (inviter_id, invitee_id, created_at)
         VALUES (?, ?, ?)`
      )
      .bind(inviterId, inviteeId, now)
      .run();

    const bonus = `MIN(COALESCE(upload_bonus, 0) + ${UPLOAD_BONUS}, ${MAX_UPLOAD_BONUS})`;
    await database.prepare(`UPDATE users SET upload_bonus = ${bonus} WHERE id = ?`).bind(inviterId).run();
    await database.prepare(`UPDATE users SET upload_bonus = ${bonus} WHERE id = ?`).bind(inviteeId).run();
    await grantBenefitDays(env, inviterId, 'invite', 14, now);
    await grantBenefitDays(env, inviteeId, 'invited', 14, now);
    return true;
  } catch (error) {
    console.error('Referral recording failed:', error);
    return false;
  }
}
