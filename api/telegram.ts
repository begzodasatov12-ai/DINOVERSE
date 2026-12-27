type TelegramUpdate = {
  message?: {
    chat?: { id: number }
    from?: { id?: number; first_name?: string }
    text?: string
  }
  callback_query?: {
    id: string
    data?: string
    from?: { id?: number; first_name?: string }
    message?: { chat?: { id: number } }
  }
}

type Registration = {
  telegram_id: number
  telegram_first_name: string
  first_name: string | null
  last_name: string | null
  age: number | null
  city_district: string | null
  step: string
  completed: boolean
  consent: boolean
}

const env = (globalThis as any).process?.env ?? {}
const token = env.TELEGRAM_BOT_TOKEN
const appUrl = env.WEB_APP_URL || 'https://dinoverse-mu.vercel.app'
const webhookSecret = env.TELEGRAM_WEBHOOK_SECRET
const supabaseUrl = env.SUPABASE_URL
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY

async function telegram(method: string, body: unknown) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  })
  const data = await response.json()
  if (!response.ok || !data.ok) throw new Error(`Telegram API ${method}: ${response.status}`)
  return data
}

async function dbRequest(path: string, init: RequestInit = {}) {
  if (!supabaseUrl || !supabaseKey) throw new Error('Supabase environment variables are missing')
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: supabaseKey,
      authorization: `Bearer ${supabaseKey}`,
      'content-type': 'application/json',
      ...(init.headers || {})
    }
  })
  if (!response.ok) throw new Error(`Supabase request failed: ${response.status} ${await response.text()}`)
  if (response.status === 204) return null
  return response.json()
}

async function getRegistration(telegramId: number): Promise<Registration | null> {
  const rows = await dbRequest(`dinoverse_users?telegram_id=eq.${telegramId}&select=*&limit=1`)
  return rows[0] || null
}

async function saveRegistration(row: Registration) {
  await dbRequest('dinoverse_users?on_conflict=telegram_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(row)
  })
}

async function sendAppWelcome(chatId: number, firstName: string) {
  await telegram('sendMessage', {
    chat_id: chatId,
    text: `🦖 ${firstName}, DINOVERSE — dinozavrlar virtual olamiga xush kelibsiz!\n\nSizning sarguzashtingiz shu yerdan boshlanadi. Olamni ochish uchun tugmani bosing.\n\nEslatma: katalogdagi TON narxlari hozircha namuna, haqiqiy xarid va to‘lov yoqilmagan.`,
    reply_markup: {
      inline_keyboard: [[{ text: '🌍 DINOVERSE olamiga kirish', web_app: { url: appUrl } }]]
    }
  })
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  if (!token) return res.status(500).json({ ok: false, error: 'TELEGRAM_BOT_TOKEN is missing' })
  if (!supabaseUrl || !supabaseKey) return res.status(500).json({ ok: false, error: 'Supabase environment variables are missing' })
  if (webhookSecret && req.headers['x-telegram-bot-api-secret-token'] !== webhookSecret) {
    return res.status(401).json({ ok: false })
  }

  const update = req.body as TelegramUpdate
  const message = update?.message
  const callback = update?.callback_query
  const chatId = message?.chat?.id ?? callback?.message?.chat?.id
  const telegramId = message?.from?.id ?? callback?.from?.id
  if (!chatId || !telegramId) return res.status(200).json({ ok: true })

  const telegramFirstName = message?.from?.first_name || callback?.from?.first_name || 'Sayohatchi'
  const text = (message?.text || '').trim()

  if (callback) {
    await telegram('answerCallbackQuery', { callback_query_id: callback.id })
    if (callback.data === 'registration_accept') {
      const row: Registration = {
        telegram_id: telegramId,
        telegram_first_name: telegramFirstName,
        first_name: null,
        last_name: null,
        age: null,
        city_district: null,
        step: 'first_name',
        completed: false,
        consent: true
      }
      await saveRegistration(row)
      await telegram('sendMessage', { chat_id: chatId, text: 'Ajoyib! 🦕 Avval ismingizni yozing:' })
    } else if (callback.data === 'registration_decline') {
      await telegram('sendMessage', { chat_id: chatId, text: 'Mayli. Ro‘yxatdan o‘tmasangiz, hozircha DINOVERSE Mini App’ga kira olmaysiz. Keyin tayyor bo‘lsangiz /start yuboring.' })
    }
    return res.status(200).json({ ok: true })
  }

  if (text.startsWith('/start')) {
    const existing = await getRegistration(telegramId)
    if (existing?.completed) {
      await sendAppWelcome(chatId, existing.first_name || telegramFirstName)
    } else {
      await telegram('sendMessage', {
        chat_id: chatId,
        text: `Salom, ${telegramFirstName}! 🦖\n\nDINOVERSE virtual olamiga kirishdan oldin ro‘yxatdan o‘ting. Ism, familiya, yosh va yashash joyingiz (tuman yoki shahar) so‘raladi. Bu ma’lumotlar profilingizni yaratish va ro‘yxatdan o‘tgan foydalanuvchilarni hisobga olish uchun saqlanadi.\n\nRozimisiz?`,
        reply_markup: {
          inline_keyboard: [[
            { text: '✅ Roziman, boshlash', callback_data: 'registration_accept' },
            { text: '❌ Hozir emas', callback_data: 'registration_decline' }
          ]]
        }
      })
    }
    return res.status(200).json({ ok: true })
  }

  if (text === '/help') {
    await telegram('sendMessage', { chat_id: chatId, text: 'Ro‘yxatdan o‘tish yoki DINOVERSE’ga kirish uchun /start yuboring.' })
    return res.status(200).json({ ok: true })
  }

  const row = await getRegistration(telegramId)
  if (!row || !row.consent) {
    await telegram('sendMessage', { chat_id: chatId, text: 'Boshlash uchun /start yuboring. 🦖' })
    return res.status(200).json({ ok: true })
  }

  if (row.completed) {
    await sendAppWelcome(chatId, row.first_name || telegramFirstName)
    return res.status(200).json({ ok: true })
  }

  if (!text || text.startsWith('/')) {
    await telegram('sendMessage', { chat_id: chatId, text: 'Iltimos, so‘ralgan ma’lumotni matn ko‘rinishida yuboring.' })
    return res.status(200).json({ ok: true })
  }

  if (row.step === 'first_name') {
    row.first_name = text.slice(0, 80)
    row.step = 'last_name'
    await saveRegistration(row)
    await telegram('sendMessage', { chat_id: chatId, text: 'Familiyangizni yozing:' })
  } else if (row.step === 'last_name') {
    row.last_name = text.slice(0, 80)
    row.step = 'age'
    await saveRegistration(row)
    await telegram('sendMessage', { chat_id: chatId, text: 'Yoshingizni raqam bilan kiriting (masalan, 24):' })
  } else if (row.step === 'age') {
    const age = Number(text)
    if (!Number.isInteger(age) || age < 1 || age > 120) {
      await telegram('sendMessage', { chat_id: chatId, text: 'Yoshni 1 dan 120 gacha bo‘lgan butun son bilan kiriting:' })
    } else {
      row.age = age
      row.step = 'city_district'
      await saveRegistration(row)
      await telegram('sendMessage', { chat_id: chatId, text: 'Qaysi shahar yoki tumanda yashaysiz? (masalan, Toshkent shahri, Chilonzor):' })
    }
  } else if (row.step === 'city_district') {
    row.city_district = text.slice(0, 120)
    row.step = 'completed'
    row.completed = true
    await saveRegistration(row)
    await sendAppWelcome(chatId, row.first_name || telegramFirstName)
  } else {
    await telegram('sendMessage', { chat_id: chatId, text: 'Ro‘yxatdan o‘tishni qayta boshlash uchun /start yuboring.' })
  }

  return res.status(200).json({ ok: true })
}
