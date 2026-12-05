import { isLanguage, translations, type Language } from '../../src/i18n/translations'

interface ChatEnvironment {
  GEMINI_API_KEY?: string
}

interface ChatContext {
  request: Request
  env: ChatEnvironment
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export function onRequestOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  })
}

export async function onRequestPost(context: ChatContext): Promise<Response> {
  let language: Language = 'ru'
  try {
    const body: unknown = await context.request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return new Response(
        JSON.stringify({ error: translations[language].errorInvalidRequestBody }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        },
      )
    }

    const { language: requestedLanguage, ...geminiPayload } = body as Record<
      string,
      unknown
    >
    if (typeof requestedLanguage === 'string' && isLanguage(requestedLanguage)) {
      language = requestedLanguage
    }

    const apiKey = context.env.GEMINI_API_KEY
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: translations[language].errorServerKeyMissing }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        },
      )
    }

    const currentInstruction = geminiPayload.systemInstruction
    const instruction =
      currentInstruction &&
      typeof currentInstruction === 'object' &&
      !Array.isArray(currentInstruction)
        ? (currentInstruction as { parts?: unknown }).parts
        : undefined
    const existingParts = Array.isArray(instruction) ? instruction : []
    const localizedPayload = {
      ...geminiPayload,
      systemInstruction: {
        parts: [
          ...existingParts,
          { text: translations[language].promptLanguage },
        ],
      },
    }
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(localizedPayload),
      },
    )
    const data = await response.text()

    return new Response(data, {
      status: response.status,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    })
  } catch (error) {
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error
            ? `${translations[language].errorServerRequest}: ${error.message}`
            : translations[language].errorServerRequest,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      },
    )
  }
}
