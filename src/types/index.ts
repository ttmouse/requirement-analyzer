export type RequestType =
  | '真实需求'
  | '方案式诉求'
  | '问题反馈'
  | '使用疑问'
  | '培训问题'
  | '运营问题'
  | '个例问题'
  | '重复需求'
  | '情绪抱怨'
  | '信息不足'
  | '其他';

export type YesNoUncertain = '是' | '否' | '不确定';

export type PollutionLevel = '无' | '低' | '中' | '高';

export type AffectedRole =
  | '客户'
  | '运营'
  | '销售'
  | '客服'
  | '产品'
  | '设计'
  | '研发'
  | '管理者'
  | '其他';

export type Priority = 'P0' | 'P1' | 'P2' | 'P3' | '暂不处理';

export type HandlingSuggestion =
  | '进入需求池'
  | '需要追问'
  | '合并到已有需求'
  | '转运营处理'
  | '转培训处理'
  | '转客服处理'
  | '暂不处理'
  | '记录观察'
  | '需要产品评审';

export interface AnalysisResult {
  summary: string;
  request_type: RequestType;
  is_real_requirement: YesNoUncertain;
  solution_pollution_level: PollutionLevel;
  real_problem: string;
  business_goal: string;
  business_module: string;
  affected_roles: AffectedRole[];
  priority: Priority;
  priority_reason: string;
  handling_suggestion: HandlingSuggestion;
  follow_up_questions: string[];
  product_judgement: string;
  risk_warning: string[];
  next_step: string[];
}

export interface ExcelRow {
  [key: string]: string | number | null;
}

export type SourceType = 'excel' | 'csv' | 'paste';

export interface AnalysisItem {
  id: string;
  raw: ExcelRow;
  originalRequest: string;
  analysis: AnalysisResult | null;
  status: 'pending' | 'analyzing' | 'completed' | 'failed';
  errorMessage?: string;
  analyzedAt?: string;
  sourceType?: SourceType;
  sourceText?: string;
  principlesUsed?: string[];
  principlesSnapshot?: { id: string; title: string; version: number }[];
  promptVersion?: string;
}

export interface ExtractedItem {
  title: string;
  description: string;
  source_text: string;
  confidence: '高' | '中' | '低';
}

export type PrincipleStatus = 'draft' | 'pending_review' | 'active' | 'inactive';

export type PrincipleLevel = 'global' | 'project' | 'business_domain' | 'endpoint' | 'role' | 'review_dimension';

export const PRINCIPLE_LEVEL_LABELS: Record<PrincipleLevel, string> = {
  global: '全局',
  project: '项目',
  business_domain: '业务域',
  endpoint: '端类型',
  role: '角色',
  review_dimension: '评审维度',
};

export const PRINCIPLE_LEVEL_ORDER: PrincipleLevel[] = [
  'global',
  'project',
  'business_domain',
  'endpoint',
  'role',
  'review_dimension',
];

export interface PrincipleScope {
  projects: string[];
  business_domains: string[];
  endpoint_types: string[];
  user_roles: string[];
  review_dimensions: string[];
}

export interface PrincipleReference {
  total_references: number;
  last_hit: string | null;
  last_model: string | null;
  last_project: string | null;
  related_principle_ids: string[];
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
  status: PrincipleStatus;
  version: number;
  created_at: string;
  updated_at: string;
  // New multi-dimension fields
  level?: PrincipleLevel;
  scope?: PrincipleScope;
  tags?: string[];
  review_questions?: string[];
  reference?: PrincipleReference;
  conditions?: string;
}

export interface FieldMapping {
  description_field: string;
  title_field?: string;
  module_field?: string;
  status_field?: string;
  priority_field?: string;
  owner_field?: string;
  created_at_field?: string;
  url_field?: string;
  sourceColumn?: string;
  customerColumn?: string;
  roleColumn?: string;
}

export interface AIConfig {
  providerType: 'openai-compatible' | 'anthropic-compatible';
  baseUrl: string;
  apiKey: string;
  model: string;
  maxConcurrency: number;
  retryAttempts: number;
}

export interface FilterState {
  requestType?: RequestType | '全部';
  isRealRequirement?: YesNoUncertain | '全部';
  businessModule?: string | '全部';
  priority?: Priority | '全部';
  handlingSuggestion?: HandlingSuggestion | '全部';
}

export type UploadStatus =
  | 'idle'
  | 'uploading'
  | 'ready'
  | 'analyzing'
  | 'completed'
  | 'error';
