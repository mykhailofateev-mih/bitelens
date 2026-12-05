import type {
  ChatMessage,
  DailyFoodLog,
  UserProfile,
} from '../types'
import { translations, type Language } from '../i18n/translations'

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
  language: Language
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
  language: Language = 'ru',
): Promise<string> {
  return new Promise((resolve, reject) => {
    const t = translations[language]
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
          throw new Error(t.errorCanvasUnavailable)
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
      reject(new Error(t.errorImageRead))
    }

    image.src = objectUrl
  })
}

export async function createImageThumbnail(
  file: File,
  language: Language = 'ru',
): Promise<string> {
  const base64 = await compressImage(file, 180, 0.6, language)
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
  language,
  profile,
  todayLog,
  history,
  message,
  imageBase64,
  imageMimeType = 'image/jpeg',
}: SendGeminiMessageParams): Promise<ParsedGeminiResponse> {
  const t = translations[language]
  const activityLabels: Record<UserProfile['activity'], string> = {
    sedentary: t.activitySedentary,
    light: t.activityLight,
    moderate: t.activityModerate,
    active: t.activityActive,
    very_active: t.activityVeryActive,
  }
  const goalLabels: Record<UserProfile['goal'], string> = {
    lose: t.goalOptionLose,
    maintain: t.goalOptionMaintain,
    gain: t.goalOptionGain,
  }
  const systemInstruction = [
    t.promptRole,
    t.promptStyle,
    '',
    t.promptProfile,
    `- ${t.promptGender}: ${profile.gender === 'male' ? t.male : t.female};`,
    `- ${t.promptAge}: ${profile.age};`,
    `- ${t.promptHeight}: ${profile.height} ${t.centimeters};`,
    `- ${t.promptWeight}: ${profile.weight} ${t.kilograms};`,
    `- ${t.promptActivity}: ${activityLabels[profile.activity]};`,
    `- ${t.promptGoal}: ${goalLabels[profile.goal]}.`,
    '',
    t.promptEatenToday,
    `- ${t.promptCalories}: ${todayLog.calories} ${t.calories};`,
    `- ${t.promptProtein}: ${todayLog.protein} ${t.grams};`,
    `- ${t.promptFat}: ${todayLog.fat} ${t.grams};`,
    `- ${t.promptCarbs}: ${todayLog.carbs} ${t.grams}.`,
    '',
    t.promptFoodRules,
    t.promptFoodRule1,
    t.promptFoodRule2,
    t.promptFoodRule3,
    t.promptFoodRule4,
    t.promptFoodRule5,
    t.promptFoodRule6,
    t.promptFoodRule7,
    t.promptFoodTag,
    `[[FOOD_JSON:{"name":"${t.promptFoodName}","calories":500,"protein":30,"fat":15,"carbs":60}]]`,
    t.promptFoodValues,
    t.promptLanguage,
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
        ...(!personalKey ? { language } : {}),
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
    throw new Error(
      t.errorGeminiApi
        .replace('{status}', String(response.status))
        .replace('{details}', details),
    )
  }

  const data = await response.json()
  const responseText =
    data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? '')
      .join('')
      .trim() ?? ''

  if (!responseText) {
    throw new Error(t.errorGeminiEmpty)
  }

  return parseGeminiResponse(responseText)
}
