export interface SavedItem {
  id: string;
  topic: string;         // Full prompt/topic built from Level + Subject + Lesson Title
  displayTitle: string;  // Just the lesson name/topic written by the user
  level: string;         // Level (e.g., المستوى السادس)
  subject: string;       // Subject (e.g., الرياضيات)
  type: 'lesson' | 'mindmap';
  schoolType: 'standard' | 'pioneering';
  result: string | null;
  mindMapData: any | null;
  date: string;          // Timestamp or formatted localized date
}
