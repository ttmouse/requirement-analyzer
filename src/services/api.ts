import type { AnalysisResult, AIConfig, Principle, PrincipleStatus, ExtractedItem } from '../types';

interface AnalyzeResponse {
  success: boolean;
  data?: AnalysisResult;
  error?: string;
}

interface ExtractResponse {
  success: boolean;
  data?: ExtractedItem[];
  mode?: 'structured' | 'non-structured';
  error?: string;
}

interface PrinciplesResponse {
  success: boolean;
  data?: Principle[];
  error?: string;
}

interface PrincipleResponse {
  success: boolean;
  data?: Principle;
  error?: string;
}

interface BatchAnalyzeItem {
  id: string;
  originalRequest: string;
  context?: Record<string, string>;
}

export async function analyzeItem(
  originalRequest: string,
  context: Record<string, string> = {},
  config: AIConfig
): Promise<AnalyzeResponse> {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        originalRequest,
        context,
        config: {
          providerType: config.providerType,
          baseUrl: config.baseUrl,
          apiKey: config.apiKey,
          model: config.model,
        },
      }),
    });

    const result = await response.json();
    return result;
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function extractText(text: string, config: AIConfig): Promise<ExtractResponse> {
  try {
    const response = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        config: {
          providerType: config.providerType,
          baseUrl: config.baseUrl,
          apiKey: config.apiKey,
          model: config.model,
        },
      }),
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function analyzeBatch(
  items: BatchAnalyzeItem[],
  config: AIConfig,
  onProgress?: (completed: number, failed: number) => void
): Promise<void> {
  const response = await fetch('/api/batch/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, config }),
  });

  const reader = response.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          if (data.type === 'progress' && onProgress) {
            onProgress(data.completed, data.failed);
          }
        } catch {}
      }
    }
  }
}

export async function checkHealth(): Promise<{
  status: string;
  ollama?: { connected: boolean; model?: string };
}> {
  try {
    const response = await fetch('/api/health');
    return response.json();
  } catch {
    return { status: 'error' };
  }
}

export async function testAIConnection(config: AIConfig): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        originalRequest: '你好',
        context: {},
        config: {
          providerType: config.providerType,
          baseUrl: config.baseUrl,
          apiKey: config.apiKey,
          model: config.model,
        },
      }),
    });

    const result = await response.json();
    if (response.ok && result.success) {
      return { success: true, message: '连接成功' };
    } else {
      return { success: false, message: result.error || '连接失败' };
    }
  } catch (error: any) {
    return { success: false, message: error.message || '连接失败' };
  }
}

export async function fetchPrinciples(status?: PrincipleStatus): Promise<PrinciplesResponse> {
  try {
    const url = status ? `/api/principles?status=${status}` : '/api/principles';
    const response = await fetch(url);
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function fetchActivePrinciples(): Promise<PrinciplesResponse> {
  try {
    const response = await fetch('/api/principles/active');
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function fetchPrinciple(id: string): Promise<PrincipleResponse> {
  try {
    const response = await fetch(`/api/principles/${id}`);
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createPrinciple(principle: {
  title: string;
  content: string;
  applicable_modules?: string[];
  applicable_scenarios?: string[];
  positive_examples?: string[];
  negative_examples?: string[];
  priority?: number;
  status?: PrincipleStatus;
  level?: string;
  scope_projects?: string[];
  scope_business_domains?: string[];
  scope_endpoint_types?: string[];
  scope_user_roles?: string[];
  scope_review_dimensions?: string[];
  tags?: string[];
  conditions?: string;
  review_questions?: string[];
}): Promise<{ success: boolean; data?: { id: string }; error?: string }> {
  try {
    const response = await fetch('/api/principles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(principle),
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updatePrinciple(
  id: string,
  updates: Partial<{
    title: string;
    content: string;
    applicable_modules: string[];
    applicable_scenarios: string[];
    positive_examples: string[];
    negative_examples: string[];
    priority: number;
    status: PrincipleStatus;
    level: string;
    scope_projects: string[];
    scope_business_domains: string[];
    scope_endpoint_types: string[];
    scope_user_roles: string[];
    scope_review_dimensions: string[];
    tags: string[];
    conditions: string;
    review_questions: string[];
  }>
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`/api/principles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updatePrincipleStatus(
  id: string,
  status: PrincipleStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`/api/principles/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deletePrinciple(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`/api/principles/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function extractPrincipleFromAnalysis(
  analysis: AnalysisResult,
  context?: { business_module?: string; title?: string }
): Promise<{
  title: string;
  content: string;
  applicable_modules: string[];
  applicable_scenarios: string[];
}> {
  return {
    title: `原则：${analysis.request_type} - ${analysis.summary.slice(0, 30)}`,
    content: `判断标准：${analysis.request_type}\n真实问题：${analysis.real_problem}\n业务目标：${analysis.business_goal}\n处理建议：${analysis.handling_suggestion}`,
    applicable_modules: context?.business_module ? [context.business_module] : [],
    applicable_scenarios: [],
  };
}

export async function getCandidates(): Promise<{ success: boolean; data?: Principle[]; error?: string }> {
  try {
    const response = await fetch('/api/principles/candidates');
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function approveCandidate(
  id: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`/api/principles/${id}/approve-candidate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function rejectCandidate(
  id: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`/api/principles/${id}/reject-candidate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function batchCreatePrinciples(
  principles: Array<{
    title: string;
    content: string;
    applicable_modules?: string[];
    applicable_scenarios?: string[];
    positive_examples?: string[];
    negative_examples?: string[];
    priority?: number;
    status?: PrincipleStatus;
  }>
): Promise<{ success: boolean; data?: { created: number; ids: string[]; errors?: string[] }; error?: string }> {
  try {
    const response = await fetch('/api/principles/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ principles }),
    });
    return response.json();
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
