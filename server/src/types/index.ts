export type AIProviderType = 'openai-compatible' | 'anthropic-compatible';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  max_tokens?: number;
}

export interface AIProvider {
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
  getModel(): string;
}

export interface AnalysisResult {
  summary: string;
  request_type: string;
  is_real_requirement: string;
  solution_pollution_level: string;
  real_problem: string;
  business_goal: string;
  business_module: string;
  affected_roles: string[];
  priority: string;
  priority_reason: string;
  handling_suggestion: string;
  follow_up_questions: string[];
  product_judgement: string;
  risk_warning: string[];
  next_step: string[];
}

export interface FieldMapping {
  title_field?: string;
  description_field: string;
  module_field?: string;
  status_field?: string;
  priority_field?: string;
  owner_field?: string;
  created_at_field?: string;
  url_field?: string;
}

export interface AnalyzeRequest {
  originalRequest: string;
  context?: Record<string, string>;
  config?: {
    providerType?: AIProviderType;
    baseUrl?: string;
    apiKey?: string;
    model?: string;
  };
}

export interface BatchAnalyzeRequest {
  jobId: string;
  items?: Array<{
    id: string;
    originalRequest: string;
    context?: Record<string, string>;
  }>;
  config?: {
    providerType?: AIProviderType;
    baseUrl?: string;
    apiKey?: string;
    model?: string;
  };
}

export interface ServerConfig {
  apiProvider: AIProviderType;
  apiBaseUrl: string;
  apiKey: string;
  model: string;
}

export interface Principle {
  id: string;
  title: string;
  content: string;
  applicable_modules: string[];
  applicable_scenarios: string[];
  positive_examples: string[];
  negative_examples: string[];
  priority: number;
  status: 'draft' | 'pending_review' | 'active' | 'inactive';
  version: number;
  created_at: string;
  updated_at: string;
  // Phase 1: 前端已有但数据库没有的字段
  level: string;
  scope_projects: string[];
  scope_business_domains: string[];
  scope_endpoint_types: string[];
  scope_user_roles: string[];
  scope_review_dimensions: string[];
  tags: string[];
  conditions: string;
  review_questions: string[];
  // Phase 2: 候选原则 + 来源追溯
  type: string;
  summary: string;
  source_type: string;
  source_refs: string[];
  is_candidate: number;
  source_row_id: string | null;
  source_analysis_id: string | null;
  ai_generated_raw: string | null;
  reviewer_notes: string | null;
  reviewed_at: string | null;
  // Phase 3: AI 调用机制
  trigger_keywords: string[];
  trigger_situations: string[];
  checklist: string[];
  anti_patterns: string[];
}

export interface PrincipleUsage {
  id: string;
  principle_id: string;
  principle_version: number;
  analysis_id?: string;
  project_name?: string;
  model_name?: string;
  trigger_type?: string;
  context_preview?: string;
  created_at: string;
}
