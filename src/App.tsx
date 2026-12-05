import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Camera, ChevronDown, Flame, RotateCcw, Send, Settings, Trash2, Utensils, X } from 'lucide-react'
import {
  GEMINI_KEY_STORAGE_KEY,
  ProfileModal,
  PROFILE_STORAGE_KEY,
} from './components/ProfileModal'
import {
  createImageThumbnail,
  compressImage,
  sendGeminiMessage,
  type ParsedFoodData,
} from './services/geminiService'
import type { ChatMessage, DailyFoodLog, FoodMealEntry, ThemePreference, UserProfile } from './types'
import { calculateMacros, calculateTDEE, getBMIInfo } from './utils/nutritionMath'
import { isLanguage, translations, type Language } from './i18n/translations'

const DEFAULT_PROFILE: UserProfile = {
  gender: 'female',
  age: 28,
  height: 165,
  weight: 68,
  activity: 'moderate',
  goal: 'lose',
}

const CHAT_STORAGE_KEY = 'fatburner-chat-history'
const THEME_STORAGE_KEY = 'fatburner-theme'
const LANGUAGE_STORAGE_KEY = 'fatburner-language'

function loadTheme(): ThemePreference {
  return localStorage.getItem(THEME_STORAGE_KEY) === 'cat' ? 'cat' : 'rabbit'
}

function loadLanguage(): Language {
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (savedLanguage && isLanguage(savedLanguage)) return savedLanguage

  for (const browserLanguage of [...navigator.languages, navigator.language]) {
    const baseLanguage = browserLanguage.toLowerCase().split(/[-_]/, 1)[0]
    if (baseLanguage === 'uk' || baseLanguage === 'ua') return 'uk'
    if (baseLanguage === 'en') return 'en'
    if (baseLanguage === 'ru') return 'ru'
  }

  return 'ru'
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function loadProfile(): UserProfile {
  const saved = localStorage.getItem(PROFILE_STORAGE_KEY)
  if (!saved) return DEFAULT_PROFILE
  try {
    return { ...DEFAULT_PROFILE, ...JSON.parse(saved) } as UserProfile
  } catch {
    return DEFAULT_PROFILE
  }
}

function loadChatHistory(): ChatMessage[] {
  const saved = localStorage.getItem(CHAT_STORAGE_KEY)
  if (!saved) return []
  try {
    const parsed = JSON.parse(saved) as ChatMessage[]
    return Array.isArray(parsed) ? parsed.slice(-50) : []
  } catch {
    return []
  }
}

function dailyStorageKey(date: string) {
  return `fatburner-daily-log:${date}`
}

function lastMealStorageKey(date: string) {
  return `fatburner-last-meal:${date}`
}

function loadTodayLog(date: string): DailyFoodLog {
  const saved = localStorage.getItem(dailyStorageKey(date))
  if (!saved) return { date, calories: 0, protein: 0, fat: 0, carbs: 0, meals: [] }
  try {
    const parsed = JSON.parse(saved) as Partial<DailyFoodLog>
    const rawMeals = Array.isArray(parsed.meals) ? parsed.meals : []
    const meals = rawMeals.filter(
      (meal): meal is FoodMealEntry =>
        typeof meal === 'object' &&
        meal !== null &&
        typeof (meal as FoodMealEntry).id === 'string' &&
        typeof (meal as FoodMealEntry).name === 'string',
    )
    const result: DailyFoodLog = {
      date,
      calories: Number(parsed.calories) || 0,
      protein: Number(parsed.protein) || 0,
      fat: Number(parsed.fat) || 0,
      carbs: Number(parsed.carbs) || 0,
      meals,
    }
    localStorage.setItem(dailyStorageKey(date), JSON.stringify(result))
    return result
  } catch {
    return { date, calories: 0, protein: 0, fat: 0, carbs: 0, meals: [] }
  }
}

function loadLastMeal(date: string): ParsedFoodData | null {
  const saved = localStorage.getItem(lastMealStorageKey(date))
  if (!saved) return null
  try {
    return JSON.parse(saved) as ParsedFoodData
  } catch {
    return null
  }
}

function makeChatMessage(
  role: ChatMessage['role'],
  content: string,
  imageThumbnail?: string,
): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    createdAt: new Date().toISOString(),
    ...(imageThumbnail ? { imageThumbnail } : {}),
  }
}

interface PendingImage {
  file: File
  previewUrl: string
}

function App() {
  const today = getLocalDateString()
  const [profile, setProfile] = useState<UserProfile>(loadProfile)
  const [theme, setTheme] = useState<ThemePreference>(loadTheme)
  const [language, setLanguage] = useState<Language>(loadLanguage)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [todayLog, setTodayLog] = useState<DailyFoodLog>(() => loadTodayLog(today))
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(loadChatHistory)
  const [lastMeal, setLastMeal] = useState<ParsedFoodData | null>(() => loadLastMeal(today))
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isMealsOpen, setIsMealsOpen] = useState(false)
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null)
  const isSendingRef = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const pendingImageRef = useRef<PendingImage | null>(null)
  const attachImageFileRef = useRef<(file: File) => void>(() => {})
  const t = translations[language]

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t.appTitle
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  }, [language, t.appTitle])

  const changeTheme = (nextTheme: ThemePreference) => {
    setTheme(nextTheme)
  }

  const dailyTarget = useMemo(() => calculateTDEE(profile), [profile])
  const macros = useMemo(
    () => calculateMacros(dailyTarget, profile.weight),
    [dailyTarget, profile.weight],
  )
  const bmi = useMemo(
    () => getBMIInfo(profile.weight, profile.height),
    [profile.weight, profile.height],
  )
  const caloriePercent = Math.min(100, Math.round((todayLog.calories / dailyTarget) * 100))
  const proteinPercent = macros.protein ? Math.min(100, (todayLog.protein / macros.protein) * 100) : 0
  const fatPercent = macros.fat ? Math.min(100, (todayLog.fat / macros.fat) * 100) : 0
  const carbsPercent = macros.carbs ? Math.min(100, (todayLog.carbs / macros.carbs) * 100) : 0

  const saveChatHistory = (messages: ChatMessage[]) => {
    const next = messages.slice(-50)
    setChatHistory(next)
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(next))
  }

  const saveTodayLog = (nextLog: DailyFoodLog, nextLastMeal: ParsedFoodData | null) => {
    setTodayLog(nextLog)
    setLastMeal(nextLastMeal)
    localStorage.setItem(dailyStorageKey(today), JSON.stringify(nextLog))
    if (nextLastMeal) {
      localStorage.setItem(lastMealStorageKey(today), JSON.stringify(nextLastMeal))
    } else {
      localStorage.removeItem(lastMealStorageKey(today))
    }
  }

  const addFoodData = (food: ParsedFoodData) => {
    const meal: FoodMealEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      fat: food.fat,
      carbs: food.carbs,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
    const nextLog: DailyFoodLog = {
      ...todayLog,
      calories: todayLog.calories + food.calories,
      protein: todayLog.protein + food.protein,
      fat: todayLog.fat + food.fat,
      carbs: todayLog.carbs + food.carbs,
      meals: [...(todayLog.meals ?? []), meal],
    }
    saveTodayLog(nextLog, food)
  }

  const cancelLastMeal = () => {
    const meals = todayLog.meals ?? []
    const lastEntry = meals.at(-1)
    if (!lastEntry) return
    const remainingMeals = meals.slice(0, -1)
    const nextLog: DailyFoodLog = {
      ...todayLog,
      calories: Math.max(0, todayLog.calories - lastEntry.calories),
      protein: Math.max(0, todayLog.protein - lastEntry.protein),
      fat: Math.max(0, todayLog.fat - lastEntry.fat),
      carbs: Math.max(0, todayLog.carbs - lastEntry.carbs),
      meals: remainingMeals,
    }
    const previousEntry = remainingMeals.at(-1)
    saveTodayLog(
      nextLog,
      previousEntry
        ? {
            name: previousEntry.name,
            calories: previousEntry.calories,
            protein: previousEntry.protein,
            fat: previousEntry.fat,
            carbs: previousEntry.carbs,
          }
        : null,
    )
  }

  const deleteMeal = (mealId: string) => {
    const meals = todayLog.meals ?? []
    const meal = meals.find((entry) => entry.id === mealId)
    if (!meal) return
    const remainingMeals = meals.filter((entry) => entry.id !== mealId)
    const nextLog: DailyFoodLog = {
      ...todayLog,
      calories: Math.max(0, todayLog.calories - meal.calories),
      protein: Math.max(0, todayLog.protein - meal.protein),
      fat: Math.max(0, todayLog.fat - meal.fat),
      carbs: Math.max(0, todayLog.carbs - meal.carbs),
      meals: remainingMeals,
    }
    const previousEntry = remainingMeals.at(-1)
    saveTodayLog(
      nextLog,
      previousEntry
        ? {
            name: previousEntry.name,
            calories: previousEntry.calories,
            protein: previousEntry.protein,
            fat: previousEntry.fat,
            carbs: previousEntry.carbs,
          }
        : null,
    )
  }

  const requestGemini = async (
    text: string,
    history: ChatMessage[],
    imageBase64?: string,
  ) => {
    const apiKey = localStorage.getItem(GEMINI_KEY_STORAGE_KEY) ?? ''
    try {
      const result = await sendGeminiMessage({
        apiKey,
        profile,
        language,
        todayLog,
        history,
        message: text,
        imageBase64,
      })
      if (result.food) addFoodData(result.food)
      return makeChatMessage('assistant', result.text)
    } catch (error) {
      return makeChatMessage(
        'assistant',
        error instanceof Error ? error.message : t.errorGeminiRequest,
      )
    }
  }

  const scrollChatToEnd = () => {
    requestAnimationFrame(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }))
  }

  const sendTextMessage = async (event: FormEvent) => {
    event.preventDefault()
    const text = message.trim()
    if ((!text && !pendingImage) || isSendingRef.current) return

    const imageToSend = pendingImage
    const displayText = imageToSend
      ? `${t.imageMessageLabel}${text ? ` ${text}` : ''}`
      : text
    let imageThumbnail: string | undefined
    if (imageToSend) {
      try {
        imageThumbnail = await createImageThumbnail(imageToSend.file, language)
      } catch {
        imageThumbnail = undefined
      }
    }
    const userMessage = makeChatMessage('user', displayText, imageThumbnail)
    const nextHistory = [...chatHistory, userMessage].slice(-50)
    saveChatHistory(nextHistory)
    setMessage('')
    isSendingRef.current = true
    setIsSending(true)

    let assistantMessage: ChatMessage
    try {
      if (imageToSend) {
        const imageBase64 = await compressImage(imageToSend.file, 800, 0.7, language)
        assistantMessage = await requestGemini(
          text || t.imageQuestion,
          nextHistory,
          imageBase64,
        )
      } else {
        assistantMessage = await requestGemini(text, nextHistory)
      }
    } catch (error) {
      assistantMessage = makeChatMessage(
        'assistant',
        `${t.errorImageProcess}${error instanceof Error ? `: ${error.message}` : ''}`,
      )
    }

    if (imageToSend) {
      URL.revokeObjectURL(imageToSend.previewUrl)
      pendingImageRef.current = null
      setPendingImage(null)
    }
    saveChatHistory([...nextHistory, assistantMessage].slice(-50))
    isSendingRef.current = false
    setIsSending(false)
    scrollChatToEnd()
  }

  const attachImageFile = (file: File) => {
    if (isSendingRef.current || !file.type.startsWith('image/')) return

    if (pendingImageRef.current) {
      URL.revokeObjectURL(pendingImageRef.current.previewUrl)
    }
    const nextPending = {
      file,
      previewUrl: URL.createObjectURL(file),
    }
    pendingImageRef.current = nextPending
    setPendingImage(nextPending)
  }

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) attachImageFile(file)
  }

  const removePendingImage = () => {
    if (pendingImageRef.current) {
      URL.revokeObjectURL(pendingImageRef.current.previewUrl)
    }
    pendingImageRef.current = null
    setPendingImage(null)
  }

  useEffect(() => {
    attachImageFileRef.current = attachImageFile
  })

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      if (isSendingRef.current) return
      const imageItem = Array.from(event.clipboardData?.items ?? []).find(
        (item) => item.kind === 'file' && item.type.startsWith('image/'),
      )
      if (!imageItem) return
      const file = imageItem.getAsFile()
      if (!file) return

      event.preventDefault()
      attachImageFileRef.current(file)
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [])

  useEffect(
    () => () => {
      if (pendingImageRef.current) {
        URL.revokeObjectURL(pendingImageRef.current.previewUrl)
      }
    },
    [],
  )

  return (
    <main
      data-theme={theme}
      className={`min-h-screen transition-colors duration-300 ${
        theme === 'cat' ? 'bg-zinc-950 text-zinc-100' : 'bg-[#FAF8F5] text-stone-800'
      }`}
    >
      <div className="mx-auto w-full max-w-6xl px-4 pb-[154px] sm:px-6 lg:h-screen lg:pb-6 lg:pt-6">
        <div className="lg:grid lg:h-full lg:grid-cols-12 lg:gap-6">
          <aside className="lg:col-span-5 lg:min-h-0 lg:overflow-y-auto">
            <header className="flex items-center justify-between pb-4 pt-6 lg:pt-1">
              <div>
                <p className="text-sm font-medium text-stone-500">{t.today}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-black text-stone-800">{t.myDiet}</h1>
                  <span
                    className={`flex size-8 items-center justify-center rounded-full border text-lg shadow-sm ${
                      theme === 'cat'
                        ? 'border-violet-500/40 bg-zinc-900'
                        : 'border-orange-200/60 bg-orange-50'
                    }`}
                    aria-label={theme === 'cat' ? t.catHelper : t.rabbitHelper}
                  >
                    {theme === 'cat' ? '🐈‍⬛' : '🐰'}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${
                    theme === 'cat'
                      ? 'border border-zinc-700 bg-zinc-800 text-zinc-300'
                      : 'border border-stone-200/70 bg-white text-stone-500'
                  }`}>
                    {profile.goal === 'lose'
                      ? t.goalLose
                      : profile.goal === 'gain'
                        ? t.goalGain
                        : t.goalMaintain} · {t.bmi} {bmi.bmi.toFixed(1)} · {
                      bmi.category === 'underweight'
                        ? t.bmiUnderweight
                        : bmi.category === 'normal'
                          ? t.bmiNormal
                          : t.bmiOverweight
                    }
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(event) => {
                    if (isLanguage(event.target.value)) setLanguage(event.target.value)
                  }}
                  className={`h-11 w-[62px] rounded-full border px-2 text-xs font-bold shadow-sm outline-none focus:border-emerald-400 ${
                    theme === 'cat'
                      ? 'border-zinc-700 bg-zinc-900 text-zinc-100'
                      : 'border-stone-200/70 bg-white text-stone-700'
                  }`}
                  aria-label={t.language}
                  title={t.language}
                >
                  <option value="ru">RU</option>
                  <option value="uk">UK</option>
                  <option value="en">EN</option>
                </select>
                <button
                  type="button"
                  onClick={() => changeTheme(theme === 'rabbit' ? 'cat' : 'rabbit')}
                  className={`grid size-11 place-items-center rounded-full border text-lg shadow-sm ${
                    theme === 'cat'
                      ? 'border-violet-500/40 bg-zinc-900'
                      : 'border-stone-200/70 bg-white'
                  }`}
                  aria-label={t.changeTheme}
                  title={t.changeTheme}
                >
                  {theme === 'cat' ? '🐈‍⬛' : '🐰'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(true)}
                  className={`grid size-11 place-items-center rounded-full border shadow-sm ${
                    theme === 'cat'
                      ? 'border-zinc-700 bg-zinc-900 text-zinc-300'
                      : 'border-stone-200/70 bg-white text-stone-500'
                  }`}
                  aria-label={t.openProfile}
                >
                  <Settings size={20} />
                </button>
              </div>
            </header>

            <section className="theme-card overflow-hidden rounded-3xl border border-stone-200/70 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-stone-500">{t.caloriesEatenToday}</p>
              <p className="mt-1 text-3xl font-black">
                {todayLog.calories}
                <span className="ml-1 text-base font-semibold text-stone-500">
                  / {dailyTarget} {t.calories}
                </span>
              </p>
            </div>
            <div className="grid size-11 place-items-center rounded-full bg-orange-50">
              <Flame size={21} className="text-orange-400" />
            </div>
          </div>

          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                todayLog.calories > dailyTarget
                  ? 'bg-orange-400'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${caloriePercent}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              [t.proteinShort, todayLog.protein, macros.protein, proteinPercent, '#9ee7a1'],
              [t.fatShort, todayLog.fat, macros.fat, fatPercent, '#f1bd74'],
              [t.carbsShort, todayLog.carbs, macros.carbs, carbsPercent, '#79aee9'],
            ].map(([label, current, target, percent, color]) => (
              <div key={String(label)} className="rounded-2xl bg-stone-50 px-3 py-3">
                <div className="mb-2 flex items-end justify-between">
                  <p className="text-xs font-bold text-stone-600">{label}</p>
                  <p className="text-xs text-stone-400">{String(current)}/{String(target)}{t.grams}</p>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${percent}%`, backgroundColor: String(color) }}
                  />
                </div>
              </div>
            ))}
          </div>

          {lastMeal && (
            <button
              type="button"
              onClick={cancelLastMeal}
              className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-stone-200/70 bg-stone-50 text-xs font-bold text-stone-500"
            >
              <RotateCcw size={14} />
              {t.undoMeal.replace('{name}', lastMeal.name)}
            </button>
          )}
        </section>

        <section className="theme-card mt-3 overflow-hidden rounded-2xl border border-stone-200/70 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setIsMealsOpen((open) => !open)}
            className="flex h-12 w-full items-center justify-between px-4 text-sm font-bold"
            aria-expanded={isMealsOpen}
          >
            <span>{t.mealsEatenToday.replace('{count}', String(todayLog.meals?.length ?? 0))}</span>
            <ChevronDown
              size={17}
              className={`text-stone-400 transition-transform duration-300 ${isMealsOpen ? 'rotate-180' : ''}`}
            />
          </button>

          <div
            className={`grid overflow-hidden transition-all duration-300 ease-out ${
              isMealsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="border-t border-stone-100 px-3 py-2">
              {(todayLog.meals?.length ?? 0) === 0 ? (
                <p className="py-3 text-center text-xs text-stone-400">
                  {t.noMeals}
                </p>
              ) : (
                [...(todayLog.meals ?? [])].reverse().map((meal) => (
                  <div
                    key={meal.id}
                    className="flex items-center gap-3 rounded-xl px-1 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-bold text-stone-800">
                          {meal.name}
                        </p>
                        <span className="shrink-0 text-[11px] text-stone-400">
                          {meal.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {meal.calories} {t.calories} · {t.proteinShort} {meal.protein} · {t.fatShort} {meal.fat} · {t.carbsShort} {meal.carbs}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteMeal(meal.id)}
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-400 transition hover:bg-orange-100 hover:text-orange-500"
                      aria-label={t.deleteMeal.replace('{name}', meal.name)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))
              )}
              </div>
            </div>
          </div>
        </section>

          </aside>

          <section className="theme-card mt-5 flex min-h-[420px] flex-col lg:col-span-7 lg:mt-0 lg:min-h-0 lg:rounded-3xl lg:border lg:border-stone-200/70 lg:bg-white lg:p-5 lg:shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-400">
                {t.aiAssistant}
              </p>
              <h2 className="mt-1 font-black">{t.nutritionChat}</h2>
            </div>
            <button
              type="button"
              onClick={() => saveChatHistory([])}
              className={`flex h-9 items-center gap-2 rounded-xl px-3 text-xs font-bold transition-transform active:scale-[0.98] ${
                theme === 'cat'
                  ? 'border border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                  : 'border border-stone-200/70 bg-stone-50 text-stone-500'
              }`}
              disabled={chatHistory.length === 0}
            >
              <Trash2 size={14} />
              {t.clear}
            </button>
          </div>

          <div className="theme-chat chat-scroll min-h-[180px] flex-1 space-y-3 overflow-y-auto rounded-2xl border border-stone-100 bg-[#FCFBF8] p-3 lg:min-h-0">
            {chatHistory.length === 0 && (
              <div className="flex h-full min-h-[150px] flex-col items-center justify-center px-6 text-center">
                <div className="grid size-11 place-items-center rounded-2xl border border-orange-200/60 bg-orange-50 text-xl">
                  🐰
                  <Utensils size={20} />
                </div>
                <p className="mt-3 text-sm font-bold text-stone-800">{t.readyToLogFood}</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  {t.chatWelcome}
                </p>
              </div>
            )}

            {chatHistory.map((chatMessage) => (
              <div
                key={chatMessage.id}
                className={`flex ${chatMessage.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`message-slide-in max-w-[82%] rounded-[18px] px-4 py-3 text-sm leading-relaxed ${
                    chatMessage.role === 'user'
                      ? 'rounded-br-md bg-emerald-500 font-semibold text-white'
                      : theme === 'cat'
                        ? 'rounded-bl-md border border-zinc-700 bg-zinc-800 text-zinc-100 shadow-sm'
                        : 'rounded-bl-md border border-stone-200/80 bg-white text-stone-800 shadow-sm'
                  }`}
                >
                  {chatMessage.imageThumbnail && (
                    <img
                      src={chatMessage.imageThumbnail}
                      alt={t.attachedFoodThumbnail}
                      className="mb-2 max-h-40 w-full rounded-xl object-cover"
                    />
                  )}
                  {chatMessage.content}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div
                  className={`flex items-center gap-2 rounded-[18px] rounded-bl-md px-4 py-3 text-xs shadow-sm ${
                    theme === 'cat'
                      ? 'border border-zinc-700 bg-zinc-800 text-zinc-300'
                      : 'border border-stone-200/80 bg-white text-stone-500'
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  <span>{t.analyzing}</span>
                  <span className="typing-dots flex items-center gap-1" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="theme-bottom fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-stone-200/70 bg-white/95 px-4 pb-4 pt-3 backdrop-blur-xl lg:static lg:z-auto lg:max-w-none lg:translate-x-0 lg:border-t-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:pt-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileSelected}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSending}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4CAF82] to-[#67B990] text-base font-black text-white shadow-[0_10px_24px_rgba(76,175,130,0.28)] transition-transform transition-colors duration-300 active:scale-[0.98] disabled:opacity-60"
            >
              <Camera size={21} />
              {t.takeOrUploadFood}
            </button>
            {pendingImage && (
              <div className={`message-slide-in mt-2 flex items-center gap-3 rounded-2xl p-2 shadow-sm ${
                theme === 'cat'
                  ? 'border border-zinc-700 bg-zinc-800'
                  : 'border border-stone-200/70 bg-white'
              }`}>
                <img
                  src={pendingImage.previewUrl}
                  alt={t.attachedFood}
                  className="size-12 rounded-xl object-cover"
                />
                <p className={`min-w-0 flex-1 text-xs leading-relaxed ${
                  theme === 'cat' ? 'text-zinc-300' : 'text-stone-500'
                }`}>
                  {t.photoAttached}
                  <br />
                  {t.photoPrompt}
                </p>
                <button
                  type="button"
                  onClick={removePendingImage}
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-500"
                  aria-label={t.removeAttachedPhoto}
                >
                  ×
                </button>
              </div>
            )}
            <form onSubmit={sendTextMessage} className="mt-2 flex gap-2">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={t.messagePlaceholder}
                className={`h-12 min-w-0 flex-1 rounded-2xl px-4 text-sm outline-none ${
                  theme === 'cat'
                    ? 'border border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-400'
                    : 'border border-stone-200 bg-stone-50 text-stone-800 placeholder:text-stone-400 focus:border-emerald-400'
                }`}
              />
              <button
                type="submit"
                disabled={(!message.trim() && !pendingImage) || isSending}
                className="grid size-12 place-items-center rounded-2xl bg-emerald-500 text-white shadow-sm disabled:opacity-40"
                aria-label={t.sendMessage}
              >
                <Send size={19} />
              </button>
            </form>
          </div>
        </section>
      </div>
      </div>

      <ProfileModal
        key={`${profile.age}-${profile.height}-${profile.weight}-${profile.gender}-${profile.activity}-${profile.goal}`}
        isOpen={isProfileOpen}
        profile={profile}
        theme={theme}
        language={language}
        onLanguageChange={setLanguage}
        onThemeChange={changeTheme}
        onClose={() => setIsProfileOpen(false)}
        onSave={(savedProfile) => {
          setProfile(savedProfile)
          setIsProfileOpen(false)
        }}
      />
    </main>
  )
}

export default App
