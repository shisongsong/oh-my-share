import { getDatabase } from './security.js';

const PAID_PLANS = new Set(['paid', 'pro']);
const ACTIVE_STATUSES = new Set(['active', 'trialing']);

export async function getBenefitUntil(env, userId) {
  const database = getDatabase(env);
  if (!database || !userId) return 0;
  try {
    const row = await database
      .prepare('SELECT benefit_until FROM users WHERE id = ?')
      .bind(userId)
      .first();
    return Number(row?.benefit_until) || 0;
  } catch {
    return 0;
  }
}

export async function hasBenefits(env, userId, now = Math.floor(Date.now() / 1000)) {
  return (await getBenefitUntil(env, userId)) > now;
}

export async function grantBenefitDays(env, userId, task, days, now = Math.floor(Date.now() / 1000)) {
  const database = getDatabase(env);
  if (!database || !userId || !task || !Number.isFinite(days) || days <= 0) return false;
  try {
    const existing = await database
      .prepare('SELECT task FROM benefit_grants WHERE user_id = ? AND task = ?')
      .bind(userId, task)
      .first();
    if (existing) return false;
    await database
      .prepare('INSERT INTO benefit_grants (user_id, task, days, created_at) VALUES (?, ?, ?, ?)')
      .bind(userId, task, days, now)
      .run();
    await database
      .prepare(
        `UPDATE users
         SET benefit_until = MIN(MAX(COALESCE(benefit_until, 0), ?) + ?, ?)
         WHERE id = ?`
      )
      .bind(now, days * 86400, now + 365 * 86400, userId)
      .run();
    return true;
  } catch (error) {
    console.error('Benefit grant failed:', error);
    return false;
  }
}

export async function hasPaidEntitlement(env, userId, now = Math.floor(Date.now() / 1000)) {
  if (await hasBenefits(env, userId, now)) return true;
  const database = getDatabase(env);
  if (!database || !userId) return false;

  try {
    const subscription = await database
      .prepare(
        `SELECT plan, status, current_period_end
         FROM subscriptions
         WHERE user_id = ?`
      )
      .bind(userId)
      .first();

    if (!subscription) return false;
    if (!PAID_PLANS.has(subscription.plan) || !ACTIVE_STATUSES.has(subscription.status)) {
      return false;
    }
    return subscription.current_period_end === null
      || subscription.current_period_end === undefined
      || Number(subscription.current_period_end) > now;
  } catch (error) {
    console.error('Entitlement check failed:', error);
    return false;
  }
}
export async function hasPaidSubscription(env, userId, now = Math.floor(Date.now() / 1000)) {
  return hasBenefits(env, userId, now);
}

export async function startTrialSubscription(env, userId, now = Math.floor(Date.now() / 1000), days = 3) {
  const database = getDatabase(env);
  if (!database || !userId) return;
  try {
    await database
      .prepare(
        `INSERT INTO subscriptions (user_id, plan, status, current_period_end, created_at, updated_at)
         VALUES (?, 'paid', 'trialing', ?, ?, ?)
         ON CONFLICT(user_id) DO NOTHING`
      )
      .bind(userId, now + days * 86400, now, now)
      .run();
  } catch (error) {
    console.error('Trial subscription failed:', error);
  }
}
