export interface Milestone {
  id: string;
  title: string;
  date: string;
  story: string;
  why: string;
  quiz: { q: string; options: string[]; answer: number };
  sources: string[];
}
