export interface Petition {
  id: number;
  title: string;
  image_url: string | null;
  latest_signatures: number;
  growth_rate: number;
  description?: string;
  category?: string;
  target?: string;
  goal_signatures?: number;
  created_at?: string;
  creator_name?: string;
  source_url?: string | null;
  department?: string | null;
  why_it_matters?: string[];
  closing_date?: string | null;
}
