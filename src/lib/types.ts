export interface UserPreferenceState {
  id: string;
  wallpaperId: number;
  landingPolarity: 'dark' | 'light';
  activeSplitName: string;
  layoutConfigJson: string;
  gym30DaysJson: string;
  updatedAt?: string;
}

export interface TodoTaskItem {
  id: string;
  title: string;
  dueDate?: string | null;
  dayOfWeek: string;
  bucket: string;
  calendarDay: number;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
  pomodorosLogged: number;
  notes: string;
  createdAt?: string;
}

export interface HabitItem {
  id: string;
  name: string;
  daysJson: string; // boolean array [M, T, W, T, F, S, S]
  streak: number;
  createdAt?: string;
}

export interface PomodoroRecord {
  id: string;
  durationMins: number;
  mode: string;
  linkedModule?: string | null;
  linkedItemId?: string | null;
  completedAt?: string;
}

export interface GymExerciseItem {
  id: string;
  splitName: string;
  name: string;
  sets: number;
  reps: string;
  weightLbs: number;
  completedSets: number;
  createdAt?: string;
}

export interface MealItemRecord {
  id: string;
  dayOfWeek: string;
  slot: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  ingredientsJson: string;
  createdAt?: string;
}

export interface GroceryItemRecord {
  id: string;
  name: string;
  category: string;
  quantity: string;
  price: number;
  checked: boolean;
  createdAt?: string;
}

export interface StudySubjectItem {
  id: string;
  subject: string;
  examDate?: string | null;
  hoursLogged: number;
  targetHours: number;
  topicsJson: string;
  createdAt?: string;
}

export interface SkillRoadmapItem {
  id: string;
  name: string;
  type: 'Certification' | 'Skill';
  targetDate?: string | null;
  progressPct: number;
  milestonesJson: string;
  createdAt?: string;
}

export interface BookItemRecord {
  id: string;
  title: string;
  author: string;
  status: 'Reading' | 'Queued' | 'Completed';
  currentPage: number;
  totalPages: number;
  notes: string;
  createdAt?: string;
}

export interface MovieItemRecord {
  id: string;
  title: string;
  genre: string;
  status: 'Watchlist' | 'Watching' | 'Watched';
  rating: number;
  createdAt?: string;
}

export interface FinanceTransactionRecord {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  createdAt?: string;
}

export interface WishlistItemRecord {
  id: string;
  name: string;
  category: string;
  priority: string;
  price: number;
  savedAmount: number;
  purchased: boolean;
  createdAt?: string;
}

export interface MonthlyGoalItem {
  id: string;
  title: string;
  category: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  createdAt?: string;
}

export interface FuturePlanItem {
  id: string;
  title: string;
  horizon: 'Next 6 Months' | '1-2 Years' | '3-5 Years';
  progressPct: number;
  milestonesJson: string;
  createdAt?: string;
}

export interface IdeaNoteItem {
  id: string;
  title: string;
  category: string;
  status: string;
  details: string;
  createdAt?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: string;
  xp: number;
  unlockedAt: string;
  createdAt?: string;
}

