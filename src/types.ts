export type Gender = 'male' | 'female'

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active'

export type Goal = 'lose' | 'maintain' | 'gain'

export type ThemePreference = 'rabbit' | 'cat'

export interface UserProfile {
  gender: Gender
  age: number
  height: number
  weight: number
  activity: ActivityLevel
  goal: Goal
}

export interface NutritionTotals {
  calories: number
  protein: number
  fat: number
  carbs: number
}

export interface FoodMealEntry extends NutritionTotals {
  id: string
  name: string
  time: string
}

export interface DailyFoodLog {
  date: string
  calories: number
  protein: number
  fat: number
  carbs: number
  meals?: FoodMealEntry[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  imageThumbnail?: string
}
