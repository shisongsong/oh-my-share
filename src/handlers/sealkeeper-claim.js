// SealKeeper domain ownership claim. The service re-reads this file every day,
// so it must stay available (not a one-off verification).
const CLAIM_TOKEN = '77v6FEYHnJW61CH0aI4-mqmVPJFXffu7by0vcUdTLA';

export function handleSealKeeperClaim() {
  return new Response(CLAIM_TOKEN, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
