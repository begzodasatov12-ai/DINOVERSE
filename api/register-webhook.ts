const env = (globalThis as any).process?.env ?? {}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') return res.status(405).json({ ok: false })
  const setupSecret = env.WEBHOOK_SETUP_SECRET
  if (!setupSecret || req.query?.key !== setupSecret) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' })
  }
  const token = env.TELEGRAM_BOT_TOKEN
  const appUrl = env.WEB_APP_URL || 'https://dinoverse-mu.vercel.app'
  const webhookSecret = env.TELEGRAM_WEBHOOK_SECRET
  if (!token || !webhookSecret) {
    return res.status(500).json({ ok: false, error: 'Set TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in Vercel Environment Variables' })
  }

  const base = `https://api.telegram.org/bot${token}`
  const webhook = await fetch(`${base}/setWebhook`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      url: `${env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL : (env.VERCEL_URL ? 'https://' + env.VERCEL_URL : appUrl)}/api/telegram`,
      secret_token: webhookSecret,
      allowed_updates: ['message']
    })
  })
  const webhookResult = await webhook.json()
  if (!webhook.ok || !webhookResult.ok) return res.status(502).json({ ok: false, step: 'setWebhook', result: webhookResult })

  const menu = await fetch(`${base}/setChatMenuButton`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      menu_button: {
        type: 'web_app',
        text: 'DINOVERSE',
        web_app: { url: appUrl }
      }
    })
  })
  const menuResult = await menu.json()
  return res.status(menu.ok && menuResult.ok ? 200 : 502).json({
    ok: menu.ok && menuResult.ok,
    webhook: webhookResult,
    menuButton: menuResult
  })
}
