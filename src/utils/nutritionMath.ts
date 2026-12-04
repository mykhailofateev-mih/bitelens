import type { Goal, NutritionTotals, UserProfile } from '../types'

export type BMICategory = 'underweight' | 'normal' | 'overweight'

export interface BMIResult {
  bmi: number
  category: BMICategory
  label: 'Недобор' | 'Норма' | 'Перебор'
}

export function calculateBMI(weight: number, heightCm: number): number
export function calculateBMI(profile: Pick<UserProfile, 'weight' | 'height'>): number
export function calculateBMI(
  weightOrProfile: number | Pick<UserProfile, 'weight' | 'height'>,
  heightCm?: number,
): number {
  const weight =
    typeof weightOrProfile === 'number'
      ? weightOrProfile
      : weightOrProfile.weight
  const height =
    typeof weightOrProfile === 'number'
      ? heightCm ?? 0
      : weightOrProfile.height

  if (weight <= 0 || height <= 0) return 0
  return weight / ((height / 100) ** 2)
}

export function getBMICategory(bmi: number): BMICategory {
  if (bmi < 18.5) return 'underweight'
  if (bmi < 25) return 'normal'
  return 'overweight'
}

export function getBMIInfo(weight: number, heightCm: number): BMIResult {
  const bmi = calculateBMI(weight, heightCm)
  const category = getBMICategory(bmi)
  const label =
    category === 'underweight'
      ? 'Недобор'
      : category === 'normal'
        ? 'Норма'
        : 'Перебор'

  return { bmi, category, label }
}

export function calculateBMR(profile: UserProfile): number {
  const sexOffset = profile.gender === 'male' ? 5 : -161
  return 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + sexOffset
}

export function calculateTDEE(
  bmrOrProfile: number | UserProfile,
  activity?: UserProfile['activity'],
  goal?: Goal,
): number {
  const bmr =
    typeof bmrOrProfile === 'number'
      ? bmrOrProfile
      : calculateBMR(bmrOrProfile)
  const selectedActivity =
    activity ?? (typeof bmrOrProfile !== 'number' ? bmrOrProfile.activity : 'sedentary')
  const selectedGoal =
    goal ?? (typeof bmrOrProfile !== 'number' ? bmrOrProfile.goal : 'maintain')

  const activityFactors: Record<UserProfile['activity'], number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  }
  const goalAdjustments: Record<Goal, number> = {
    lose: -350,
    maintain: 0,
    gain: 300,
  }

  return Math.max(1200, Math.round(bmr * activityFactors[selectedActivity] + goalAdjustments[selectedGoal]))
}

export function calculateMacros(calories: number, weight: number): NutritionTotals {
  const protein = Math.round(weight * 1.8)
  const fat = Math.round(weight * 0.8)
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4))

  return {
    calories: Math.round(calories),
    protein,
    fat,
    carbs,
  }
}

export const calculateMacroTargets = calculateMacros
