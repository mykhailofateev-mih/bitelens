import { useEffect, useState, type FormEvent } from 'react'
import { KeyRound, Save, X } from 'lucide-react'
import type { ThemePreference, UserProfile } from '../types'
import { isLanguage, translations, type Language } from '../i18n/translations'

const PROFILE_STORAGE_KEY = 'fatburner-profile'
const GEMINI_KEY_STORAGE_KEY = 'gemini-api-key'

export interface ProfileModalProps {
  isOpen: boolean
  profile: UserProfile
  theme: ThemePreference
  language: Language
  onLanguageChange: (language: Language) => void
  onThemeChange: (theme: ThemePreference) => void
  onClose: () => void
  onSave: (profile: UserProfile, apiKey: string) => void
}

export function ProfileModal({
  isOpen,
  profile,
  theme,
  language,
  onLanguageChange,
  onThemeChange,
  onClose,
  onSave,
}: ProfileModalProps) {
  const t = translations[language]
  const [draft, setDraft] = useState<UserProfile>(profile)
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(GEMINI_KEY_STORAGE_KEY) ?? '',
  )

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const updateNumber = (
    field: 'age' | 'height' | 'weight',
    value: string,
  ) => {
    setDraft((current) => ({ ...current, [field]: Number(value) }))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(draft))
    localStorage.setItem(GEMINI_KEY_STORAGE_KEY, apiKey)
    onSave(draft, apiKey)
  }

  return (
    <div
      className={`animate-fadeIn fixed inset-0 z-50 flex items-end justify-center p-0 backdrop-blur-sm sm:items-center sm:p-4 ${
        theme === 'cat'
          ? 'bg-black/70'
          : 'bg-stone-900/20'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form
        onSubmit={submit}
        className={`animate-modalIn max-h-[92vh] w-full overflow-y-auto rounded-t-3xl p-5 sm:max-w-md sm:rounded-3xl sm:p-6 ${
          theme === 'cat'
            ? 'profile-modal-cat border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl'
            : 'border border-stone-200/70 bg-white text-stone-800 shadow-[0_20px_60px_rgba(120,113,108,0.18)]'
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
              {t.settings}
            </p>
            <h2 id="profile-title" className="mt-1 text-xl font-bold text-stone-800">
              {t.profileAndApi}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-full bg-stone-100 text-stone-500 transition-all duration-300 hover:bg-orange-50 hover:text-orange-500 active:scale-[0.98]"
            aria-label={t.close}
          >
            <X size={20} />
          </button>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-semibold text-stone-700">
            {t.appTheme}
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onThemeChange('rabbit')}
              className={`flex h-12 items-center justify-center gap-2 rounded-2xl border text-sm font-bold transition-all duration-300 active:scale-[0.98] ${
                theme === 'rabbit'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                  : 'border-stone-200 bg-stone-50 text-stone-500'
              }`}
            >
              {t.rabbit}
            </button>
            <button
              type="button"
              onClick={() => onThemeChange('cat')}
              className={`flex h-12 items-center justify-center gap-2 rounded-2xl border text-sm font-bold transition-all duration-300 active:scale-[0.98] ${
                theme === 'cat'
                  ? 'border-violet-500 bg-zinc-900 text-emerald-300'
                  : 'border-stone-200 bg-stone-50 text-stone-500'
              }`}
            >
              {t.blackCat}
            </button>
          </div>
        </fieldset>

        <label className="mt-4 block text-sm font-semibold text-stone-700">
          {t.language}
          <select
            value={language}
            onChange={(event) => {
              if (isLanguage(event.target.value)) {
                onLanguageChange(event.target.value)
              }
            }}
            className="mt-2 h-11 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 text-stone-800 outline-none focus:border-emerald-400"
          >
            <option value="uk">Українська</option>
            <option value="en">English</option>
            <option value="ru">Русский</option>
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 text-sm font-semibold text-stone-700">
            {t.gender}
            <select
              value={draft.gender}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  gender: event.target.value as UserProfile['gender'],
                }))
              }
              className="mt-2 h-12 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 text-stone-800 outline-none focus:border-emerald-400"
            >
              <option value="male">{t.male}</option>
              <option value="female">{t.female}</option>
            </select>
          </label>

          {([
            ['age', t.age, t.years],
            ['height', t.height, t.centimeters],
            ['weight', t.weight, t.kilograms],
          ] as const).map(([field, label, unit]) => (
            <label key={field} className="text-sm font-semibold text-stone-700">
              {label}
              <div className="mt-2 flex items-center rounded-2xl border border-stone-200 bg-stone-50 px-4 text-stone-800 focus-within:border-emerald-400">
                <input
                  type="number"
                  min={field === 'age' ? 14 : 1}
                  max={field === 'age' ? 100 : 300}
                  step={field === 'weight' ? 0.1 : 1}
                  value={draft[field] || ''}
                  onChange={(event) => updateNumber(field, event.target.value)}
                  className="h-12 min-w-0 flex-1 bg-transparent outline-none"
                  required
                />
                <span className="text-xs text-stone-400">{unit}</span>
              </div>
            </label>
          ))}

          <label className="col-span-2 text-sm font-semibold text-stone-700">
            {t.activity}
            <select
              value={draft.activity}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  activity: event.target.value as UserProfile['activity'],
                }))
              }
              className="mt-2 h-12 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 text-stone-800 outline-none focus:border-emerald-400"
            >
              <option value="sedentary">{t.activitySedentary}</option>
              <option value="light">{t.activityLight}</option>
              <option value="moderate">{t.activityModerate}</option>
              <option value="active">{t.activityActive}</option>
              <option value="very_active">{t.activityVeryActive}</option>
            </select>
          </label>

          <label className="col-span-2 text-sm font-semibold text-stone-700">
            {t.goal}
            <select
              value={draft.goal}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  goal: event.target.value as UserProfile['goal'],
                }))
              }
              className="mt-2 h-12 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 text-stone-800 outline-none focus:border-emerald-400"
            >
              <option value="lose">{t.goalOptionLose}</option>
              <option value="maintain">{t.goalOptionMaintain}</option>
              <option value="gain">{t.goalOptionGain}</option>
            </select>
          </label>
        </div>

        <details className="mt-5 rounded-2xl border border-stone-200 bg-stone-50 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-stone-700">
            {t.personalApiKey}
          </summary>
          <p className="mt-3 text-xs leading-relaxed text-stone-500">
            {t.defaultApiInfo}
          </p>
          <div className="mt-3 flex h-12 items-center rounded-2xl border border-stone-200 bg-white px-4 focus-within:border-emerald-400">
            <KeyRound size={17} className="mr-3 text-stone-400" />
            <input
              id="gemini-key"
              type="password"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder={t.apiKeyPlaceholder}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-400">
            {t.apiKeyStorageInfo}
          </p>
        </details>

        <button
          type="submit"
          className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4CAF82] to-[#67B990] font-bold text-white shadow-[0_10px_24px_rgba(76,175,130,0.22)] transition-all duration-300 hover:brightness-[0.98] active:scale-[0.98]"
        >
          <Save size={18} />
          {t.save}
        </button>
      </form>
    </div>
  )
}

export { GEMINI_KEY_STORAGE_KEY, PROFILE_STORAGE_KEY }
