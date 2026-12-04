import type {
  ChatMessage,
  DailyFoodLog,
  UserProfile,
} from '../types'

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'

export interface ParsedFoodData {
  name: string
  calories: number
  protein: number
  fat: number
  carbs: number
}

export interface ParsedGeminiResponse {
  text: string
  food: ParsedFoodData | null
}

export interface SendGeminiMessageParams {
  apiKey: string
  profile: UserProfile
  todayLog: DailyFoodLog
  history: ChatMessage[]
  message: string
  imageBase64?: string
  imageMimeType?: string
}

export function compressImage(
  file: File,
  maxWidth = 800,
  quality = 0.7,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      try {
        const scale = Math.min(1, maxWidth / image.naturalWidth)
        const width = Math.max(1, Math.round(image.naturalWidth * scale))
        const height = Math.max(1, Math.round(image.naturalHeight * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const context = canvas.getContext('2d')
        if (!context) {
          throw new Error('Canvas 2D context is not available')
        }

        context.drawImage(image, 0, 0, width, height)
        const dataUrl = canvas.toDataURL('image/jpeg', quality)
        resolve(dataUrl.split(',')[1] ?? '')
      } catch (error) {
        reject(error)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Не удалось прочитать изображение'))
    }

    image.src = objectUrl
  })
}

export async function createImageThumbnail(file: File): Promise<string> {
  const base64 = await compressImage(file, 180, 0.6)
  return base64 ? `data:image/jpeg;base64,${base64}` : ''
}

export function parseGeminiResponse(responseText: string): ParsedGeminiResponse {
  const foodTagPattern =
    /\[\[FOOD_JSON:(\{[\s\S]*?\})\]\]/u
  const match = responseText.match(foodTagPattern)

  if (!match) {
    return { text: responseText.trim(), food: null }
  }

  try {
    const parsed = JSON.parse(match[1]) as Partial<ParsedFoodData>
    const calories = Number(parsed.calories)
    const protein = Number(parsed.protein)
    const fat = Number(parsed.fat)
    const carbs = Number(parsed.carbs)

    if (
      typeof parsed.name !== 'string' ||
      parsed.name.trim().length === 0 ||
      !Number.isFinite(calories) ||
      !Number.isFinite(protein) ||
      !Number.isFinite(fat) ||
      !Number.isFinite(carbs) ||
      calories < 0 ||
      protein < 0 ||
      fat < 0 ||
      carbs < 0 ||
      (calories <= 0 && protein === 0 && fat === 0 && carbs === 0)
    ) {
      return { text: responseText.replace(match[0], '').trim(), food: null }
    }

    return {
      text: responseText.replace(match[0], '').trim(),
      food: {
        name: parsed.name.trim(),
        calories: Math.min(calories, 5000),
        protein: Math.min(protein, 300),
        fat: Math.min(fat, 300),
        carbs: Math.min(carbs, 500),
      },
    }
  } catch {
    return { text: responseText.replace(match[0], '').trim(), food: null }
  }
}

export async function sendGeminiMessage({
  apiKey,
  profile,
  todayLog,
  history,
  message,
  imageBase64,
  imageMimeType = 'image/jpeg',
}: SendGeminiMessageParams): Promise<ParsedGeminiResponse> {
  const systemInstruction = [
    'Ты дружелюбный и живой фитнес-напарник.',
    'Общайся коротко, как друг в мессенджере.',
    'Не нуди и не морализируй, не читай лекции.',
    'Будь поддерживающим и практичным.',
    '',
    'Профиль пользователя:',
    `- пол: ${profile.gender === 'male' ? 'мужской' : 'женский'};`,
    `- возраст: ${profile.age};`,
    `- рост: ${profile.height} см;`,
    `- вес: ${profile.weight} кг;`,
    `- активность: ${profile.activity};`,
    `- цель: ${profile.goal}.`,
    '',
    'КБЖУ уже съедено за сегодня:',
    `- калории: ${todayLog.calories} ккал;`,
    `- белки: ${todayLog.protein} г;`,
    `- жиры: ${todayLog.fat} г;`,
    `- углеводы: ${todayLog.carbs} г.`,
    '',
    'Если пользователь прислал фото или описание еды и можно оценить блюдо:',
    'Добавляй FOOD_JSON только если пользователь реально съел или выпил обычную человеческую еду или напиток',
    'или прислал фото реальной еды с явным намерением добавить её в дневной рацион.',
    'Если пользователь прислал фото с вопросом вроде «можно ли это есть?» или «сколько тут калорий?»',
    'и не говорит, что уже съел блюдо, дай разбор и совет, но НЕ добавляй FOOD_JSON.',
    'FOOD_JSON добавляй для фото-вопроса только если подпись явно означает съеденное блюдо.',
    'Никогда не добавляй FOOD_JSON на гипотетические вопросы вида «а можно съесть...», шутки или общие советы.',
    'Не добавляй запись при нулевых калориях.',
    'Если на фото техника, танк, мем, несъедобный предмет или не еда — не добавляй FOOD_JSON.',
    'Никогда не используй шуточные, фантастические или нереалистично огромные числа калорий.',
    'в конце ответа обязательно добавь ровно один скрытый тег формата',
    '[[FOOD_JSON:{"name":"Блюдо","calories":500,"protein":30,"fat":15,"carbs":60}]]',
    'где указаны оценочные значения КБЖУ за всю порцию.',
  ].join('\n')

  const recentMessages = history.slice(-12).map((chatMessage) => ({
    role: chatMessage.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: chatMessage.content }],
  }))

  const currentParts: Array<
    | { text: string }
    | { inline_data: { mime_type: string; data: string } }
  > = [{ text: message }]

  if (imageBase64) {
    currentParts.push({
      inline_data: {
        mime_type: imageMimeType,
        data: imageBase64,
      },
    })
  }

  const personalKey = apiKey.trim()
  const endpoint = personalKey
    ? `${GEMINI_ENDPOINT}?key=${encodeURIComponent(personalKey)}`
    : '/api/chat'

  const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          ...recentMessages,
          {
            role: 'user',
            parts: currentParts,
          },
        ],
        generationConfig: {
          temperature: 0.7,
        },
      }),
    })

  if (!response.ok) {
    let details = ''
    try {
      const errorBody = await response.json()
      details =
        typeof errorBody.error?.message === 'string'
          ? `: ${errorBody.error.message}`
          : ''
    } catch {
      // The HTTP status is enough if Gemini returned a non-JSON error.
    }
    throw new Error(`Gemini API error (${response.status})${details}`)
  }

  const data = await response.json()
  const responseText =
    data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? '')
      .join('')
      .trim() ?? ''

  if (!responseText) {
    throw new Error('Gemini не вернул текстовый ответ')
  }

  return parseGeminiResponse(responseText)
}
