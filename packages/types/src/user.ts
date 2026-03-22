export interface UserPreferences {
  userId: string
  defaultCurrency: string
  dateFormat: string
  fiscalMonthStart: number // day of month (1-28)
  theme: 'light' | 'dark' | 'system'
  notificationSettings: NotificationSettings
  onboardingCompleted: boolean
  updatedAt: string
}

export interface NotificationSettings {
  budgetAlerts: boolean
  budgetAlertThreshold: number
  weeklyReport: boolean
  recurringReminders: boolean
}

export interface UpdateUserPreferencesInput {
  defaultCurrency?: string
  dateFormat?: string
  fiscalMonthStart?: number
  theme?: 'light' | 'dark' | 'system'
  notificationSettings?: Partial<NotificationSettings>
}
