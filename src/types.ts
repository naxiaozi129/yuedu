export interface VocabularyItem {
  id: string;
  word: string;
  pinyin: string;
  definition: string;
  example: string;
}

export interface WritingStyleItem {
  id: string;
  technique: string;
  sample: string;
  explanation: string;
  imitationPrompt: string;
}

export interface ThemeTopic {
  id: string;
  title: string;
  desc: string;
  questions: string[];
}

export interface ComparativeReading {
  targetBook: string;
  topic: string;
  prompt: string;
  comparisonPoints: string[];
}

export interface RoleplayCharacter {
  id: string;
  roleName: string;
  avatar: string;
  greeting: string;
  prompt: string;
}

export interface CustomFork {
  id: string;
  title: string;
  scenario: string;
  prompt: string;
}

export interface DebateTopic {
  id: string;
  topic: string;
  background: string;
  partnerPosition: string; // The stance AI takes
  prompt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverGradient: string; // Tailwind gradient classes
  intro: string;
  chapters: string[];
  vocabularies: VocabularyItem[];
  backgroundInfo: string;
  writingStyles: WritingStyleItem[];
  themes: ThemeTopic[];
  comparison: ComparativeReading;
  roleplayCharacters: RoleplayCharacter[];
  customForks: CustomFork[];
  debateTopics: DebateTopic[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'buddy' | 'character' | 'debugger';
  text: string;
  timestamp: string;
  thinking?: string; // Socratic internal thinking
}

export interface BookRelationshipNode {
  id: string;
  name: string;
  role: string;
  relation: string; // relation to the protagonist
}

export interface BookConflictNode {
  id: string;
  title: string;
  desc: string;
}

export interface BookMindMap {
  bookId: string;
  relationships: BookRelationshipNode[];
  conflicts: BookConflictNode[];
  themes: string[];
}

export interface ImitationWork {
  id: string;
  bookId: string;
  bookTitle: string;
  technique: string;
  original: string;
  prompt: string;
  copycatText: string;
  score: number;
  evaluation: string;
  date: string;
}

export interface MaterialItem {
  id: string;
  bookId: string;
  bookTitle: string;
  content: string;
  source: string;
  category: '好词' | '好句' | '人物素材' | '感悟';
  date: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface ReadingLog {
  id: string;
  date: string;
  durationMinutes: number;
  bookTitle: string;
}

export interface ReadingReport {
  timestamp: string;
  summary: string;
  coreStrengths: string[];
  recommendedBooks: string[];
  metrics: {
    criticalThinkingScore: number; // 0-100
    vocabularyScore: number; // 0-100
    literaryExpressionScore: number; // 0-100
    curiosityScore: number; // 0-100
  };
}

export interface UserStats {
  rankName: string;
  points: number;
  streakDays: number;
  lastCheckInDate: string | null;
  totalDurationMinutes: number;
  totalChatsCount: number;
  badges: AchievementBadge[];
  imitationWorks: ImitationWork[];
  notebookMaterials: MaterialItem[];
  historyLogs: ReadingLog[];
  reports: ReadingReport[];
}
