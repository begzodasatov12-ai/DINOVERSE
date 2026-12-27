type TelegramUpdate = {
  message?: {
    chat?: { id: number }
    from?: { first_name?: string }
    text?: string
  }
}

const env = (globalThis as any).process?.env ?? {}
const token = env.TELEGRAM_BOT_TOKEN
const appUrl = env.WEB_APP_URL || 'https://dinoverse-mu.vercel.app'
const webhookSecret = env.TELEGRAM_WEBHOOK_SECRET

async function telegram(method: string, body: unknown) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!response.ok) throw new Error(`Telegram API ${method}: ${response.status}`)
  return response.json()
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  if (!token) return res.status(500).json({ ok: false, error: 'TELEGRAM_BOT_TOKEN is missing' })
  if (webhookSecret && req.headers['x-telegram-bot-api-secret-token'] !== webhookSecret) {
    return res.status(401).json({ ok: false })
  }

  const update = req.body as TelegramUpdate
  const message = update?.message
  const chatId = message?.chat?.id
  if (!chatId) return res.status(200).json({ ok: true })

  const firstName = message?.from?.first_name || 'Sayohatchi'
  const text = (message?.text || '').trim()
  if (text.startsWith('/start')) {
    await telegram('sendMessage', {
      chat_id: chatId,
      text: `Salom, ${firstName}! 🦖\n\nDINOVERSE olamiga xush kelibsiz. Bu yerda qadimgi mavjudotlar katalogini ko‘rishingiz va o‘z kolleksiyangizni tanlashingiz mumkin.\n\nMini App hozircha katalog va namuna TON narxlarini ko‘rsatadi. Xarid/to‘lov hali yoqilmagan.`,
      reply_markup: {
        inline_keyboard: [[{ text: '🌍 DINOVERSE'ni ochish', web_app: { url: appUrl } }]]
      }
    })
  } else if (text === '/help') {
    await telegram('sendMessage', {
      chat_id: chatId,
      text: 'DINOVERSE bot: /start — Mini App katalogini ochish. Katalogdagi TON narxlari hozircha namuna, to‘lov amalga oshirilmaydi.',
      reply_markup: {
        inline_keyboard: [[{ text: '🌍 DINOVERSE'ni ochish', web_app: { url: appUrl } }]]
      }
    })
  } else {
    await telegram('sendMessage', {
      chat_id: chatId,
      text: 'DINOVERSE katalogini ochish uchun quyidagi tugmani bosing. 🦕',
      reply_markup: {
        inline_keyboard: [[{ text: '🌍 DINOVERSE'ni ochish', web_app: { url: appUrl } }]]
      }
    })
  }
  return res.status(200).json({ ok: true })
}
