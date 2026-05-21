import { useState, useEffect } from 'react';
import type { Principle, PrincipleStatus, PrincipleLevel } from '@/types';
import { PRINCIPLE_LEVEL_LABELS, PRINCIPLE_LEVEL_ORDER } from '@/types';
import { Button } from '@/components/ui/button';
import { X, Plus, Trash2 } from 'lucide-react';

interface PrincipleFormData {
  title: string;
  content: string;
  level: PrincipleLevel;
  conditions: string;
  applicable_modules: string;
  applicable_scenarios: string;
  positive_examples: string[];
  negative_examples: string[];
  review_questions: string[];
  tags: string[];
  scope: {
    projects: string[];
    business_domains: string[];
    endpoint_types: string[];
    user_roles: string[];
    review_dimensions: string[];
  };
  priority: number;
  status: PrincipleStatus;
}

interface PrincipleFormModalProps {
  open: boolean;
  editingId: string | null;
  initialData: Principle | null;
  onClose: () => void;
  onSubmit: (data: {
    id?: string;
    title: string;
    content: string;
    level?: PrincipleLevel;
    conditions?: string;
    applicable_modules: string[];
    applicable_scenarios: string[];
    positive_examples: string[];
    negative_examples: string[];
    review_questions?: string[];
    tags?: string[];
    scope?: {
      projects: string[];
      business_domains: string[];
      endpoint_types: string[];
      user_roles: string[];
      review_dimensions: string[];
    };
    priority: number;
    status: PrincipleStatus;
  }) => Promise<void>;
}

const defaultFormData: PrincipleFormData = {
  title: '',
  content: '',
  level: 'global',
  conditions: '',
  applicable_modules: '',
  applicable_scenarios: '',
  positive_examples: [''],
  negative_examples: [''],
  review_questions: [''],
  tags: [''],
  scope: {
    projects: [],
    business_domains: [],
    endpoint_types: [],
    user_roles: [],
    review_dimensions: [],
  },
  priority: 50,
  status: 'draft',
};

export function PrincipleFormModal({ open, editingId, initialData, onClose, onSubmit }: PrincipleFormModalProps) {
  const [formData, setFormData] = useState<PrincipleFormData>(defaultFormData);
  const [submitting, setSubmitting] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [scopeInputs, setScopeInputs] = useState<Record<string, string>>({
    projects: '',
    business_domains: '',
    endpoint_types: '',
    user_roles: '',
    review_dimensions: '',
  });

  useEffect(() => {
    if (initialData && editingId) {
      setFormData({
        title: initialData.title,
        content: initialData.content,
        level: initialData.level || 'global',
        conditions: initialData.conditions || '',
        applicable_modules: Array.isArray(initialData.applicable_modules) ? initialData.applicable_modules.join(', ') : '',
        applicable_scenarios: Array.isArray(initialData.applicable_scenarios) ? initialData.applicable_scenarios.join(', ') : '',
        positive_examples: initialData.positive_examples?.length ? initialData.positive_examples : [''],
        negative_examples: initialData.negative_examples?.length ? initialData.negative_examples : [''],
        review_questions: initialData.review_questions?.length ? initialData.review_questions : [''],
        tags: initialData.tags?.length ? initialData.tags : [''],
        scope: initialData.scope || {
          projects: [],
          business_domains: [],
          endpoint_types: [],
          user_roles: [],
          review_dimensions: [],
        },
        priority: initialData.priority,
        status: initialData.status,
      });
      setScopeInputs({
        projects: '',
        business_domains: '',
        endpoint_types: '',
        user_roles: '',
        review_dimensions: '',
      });
    } else {
      setFormData(defaultFormData);
      setScopeInputs({
        projects: '',
        business_domains: '',
        endpoint_types: '',
        user_roles: '',
        review_dimensions: '',
      });
    }
  }, [initialData, editingId, open]);

  const addScopeItem = (key: string) => {
    const val = scopeInputs[key]?.trim();
    if (!val) return;
    setFormData(prev => ({
      ...prev,
      scope: {
        ...prev.scope,
        [key]: [...(prev.scope as any)[key], val],
      },
    }));
    setScopeInputs(prev => ({ ...prev, [key]: '' }));
  };

  const removeScopeItem = (key: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      scope: {
        ...prev.scope,
        [key]: (prev.scope as any)[key].filter((_: any, i: number) => i !== index),
      },
    }));
  };

  const addTag = () => {
    const tag = newTag.trim();
    if (!tag || formData.tags.includes(tag)) return;
    setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
    setNewTag('');
  };

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  const handleArrayField = (field: 'positive_examples' | 'negative_examples' | 'review_questions', index: number, value: string) => {
    setFormData(prev => {
      const arr = [...(prev[field] as string[])];
      arr[index] = value;
      return { ...prev, [field]: arr };
    });
  };

  const addArrayItem = (field: 'positive_examples' | 'negative_examples' | 'review_questions') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] as string[]), ''],
    }));
  };

  const removeArrayItem = (field: 'positive_examples' | 'negative_examples' | 'review_questions', index: number) => {
    setFormData(prev => {
      const arr = [...(prev[field] as string[])];
      if (arr.length <= 1) return prev;
      arr.splice(index, 1);
      return { ...prev, [field]: arr };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        id: editingId || undefined,
        title: formData.title.trim(),
        content: formData.content.trim(),
        level: formData.level,
        conditions: formData.conditions.trim(),
        applicable_modules: formData.applicable_modules.split(',').map(s => s.trim()).filter(Boolean),
        applicable_scenarios: formData.applicable_scenarios.split(',').map(s => s.trim()).filter(Boolean),
        positive_examples: formData.positive_examples.filter(s => s.trim()),
        negative_examples: formData.negative_examples.filter(s => s.trim()),
        review_questions: formData.review_questions.filter(s => s.trim()),
        tags: formData.tags.filter(s => s.trim()),
        scope: {
          projects: formData.scope.projects,
          business_domains: formData.scope.business_domains,
          endpoint_types: formData.scope.endpoint_types,
          user_roles: formData.scope.user_roles,
          review_dimensions: formData.scope.review_dimensions,
        },
        priority: formData.priority,
        status: formData.status,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] pb-[32px]">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl max-h-[84vh] overflow-y-auto bg-background rounded-2xl shadow-2xl border border-border">
        {/* Sticky header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-[24px] py-[16px] border-b border-border bg-background rounded-t-2xl">
          <h2 className="text-[16px] font-semibold">{editingId ? '编辑原则' : '新增原则'}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            {/* Title */}
            <div>
              <label className="block text-[12px] font-medium text-foreground mb-1.5">原则标题 *</label>
              <input
                type="text"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="如：141平台对接需求优先评审"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-[12px] font-medium text-foreground mb-1.5">原则内容 *</label>
              <textarea
                value={formData.content}
                onChange={e => setFormData({ ...formData, content: e.target.value })}
                placeholder="描述这条原则的核心判断标准..."
                required
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] resize-none outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
              />
            </div>

            {/* Level + Priority + Status */}
            <div className="grid grid-cols-3 gap-[16px]">
              <div>
                <label className="block text-[12px] font-medium text-foreground mb-1.5">原则层级</label>
                <select
                  value={formData.level}
                  onChange={e => setFormData({ ...formData, level: e.target.value as PrincipleLevel })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] cursor-pointer outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                >
                  {PRINCIPLE_LEVEL_ORDER.map(lvl => (
                    <option key={lvl} value={lvl}>{PRINCIPLE_LEVEL_LABELS[lvl]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-foreground mb-1.5">优先级 (1-100)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formData.priority}
                  onChange={e => setFormData({ ...formData, priority: parseInt(e.target.value) || 50 })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-foreground mb-1.5">状态</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as PrincipleStatus })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] cursor-pointer outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                >
                  <option value="draft">草稿</option>
                  <option value="pending_review">待审核</option>
                  <option value="active">已启用</option>
                  <option value="inactive">已停用</option>
                </select>
              </div>
            </div>

            {/* Conditions */}
            <div>
              <label className="block text-[12px] font-medium text-foreground mb-1.5">适用条件</label>
              <textarea
                value={formData.conditions}
                onChange={e => setFormData({ ...formData, conditions: e.target.value })}
                placeholder="触发此原则的条件描述..."
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] resize-none outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
              />
            </div>

            {/* Modules + Scenarios */}
            <div className="grid grid-cols-2 gap-[16px]">
              <div>
                <label className="block text-[12px] font-medium text-foreground mb-1.5">适用模块</label>
                <input
                  type="text"
                  value={formData.applicable_modules}
                  onChange={e => setFormData({ ...formData, applicable_modules: e.target.value })}
                  placeholder="逗号分隔：镇街版,企业版"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                />
                <p className="text-[10px] text-muted-foreground mt-1">决定哪些模块被注入此原则</p>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-foreground mb-1.5">适用场景</label>
                <input
                  type="text"
                  value={formData.applicable_scenarios}
                  onChange={e => setFormData({ ...formData, applicable_scenarios: e.target.value })}
                  placeholder="逗号分隔：需求评审,流程设计"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-[14px] outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                />
              </div>
            </div>

            {/* Scope multi-dimension */}
            <div>
              <label className="block text-[12px] font-medium text-foreground mb-2">适用范围（多维）</label>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 bg-muted/30 rounded-xl p-4">
                {(['projects', 'business_domains', 'endpoint_types', 'user_roles', 'review_dimensions'] as const).map(key => (
                  <div key={key}>
                    <label className="text-[11px] text-muted-foreground block mb-1">
                      {key === 'projects' ? '项目' : key === 'business_domains' ? '业务域' : key === 'endpoint_types' ? '端类型' : key === 'user_roles' ? '用户角色' : '评审维度'}
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={scopeInputs[key]}
                        onChange={e => setScopeInputs(prev => ({ ...prev, [key]: e.target.value }))}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addScopeItem(key); } }}
                        placeholder="输入后回车添加"
                        className="flex-1 px-2.5 py-1.5 rounded-md border border-input bg-background text-[12px] outline-none focus:ring-2 focus:ring-ring/30"
                      />
                      <button type="button" onClick={() => addScopeItem(key)} className="px-[8px] rounded-md bg-muted hover:bg-muted/80 text-muted-foreground text-[12px]">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-[4px] mt-1.5">
                      {(formData.scope as any)[key].map((item: string, idx: number) => (
                        <span key={idx} className="inline-flex items-center gap-[4px] px-[8px] py-0.5 rounded text-[10px] bg-muted border border-border text-muted-foreground">
                          {item}
                          <button type="button" onClick={() => removeScopeItem(key, idx)} className="hover:text-foreground">
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-[12px] font-medium text-foreground mb-1.5">标签</label>
              <div className="flex gap-1.5 mb-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                  placeholder="输入标签后回车"
                  className="flex-1 px-3.5 py-[8px] rounded-lg border border-input bg-background text-[14px] outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                />
                <button type="button" onClick={addTag} className="px-[12px] rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {formData.tags.filter(Boolean).map((tag, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-[4px] rounded-md text-[12px] bg-muted border border-border text-muted-foreground">
                    {tag}
                    <button type="button" onClick={() => removeTag(idx)} className="hover:text-foreground">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Review Questions */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[12px] font-medium text-foreground">评审问题</label>
                <button type="button" onClick={() => addArrayItem('review_questions')} className="text-[12px] text-primary hover:underline">+ 添加问题</button>
              </div>
              <div className="space-y-2">
                {formData.review_questions.map((q, idx) => (
                  <div key={idx} className="flex gap-[8px]">
                    <input
                      type="text"
                      value={q}
                      onChange={e => handleArrayField('review_questions', idx, e.target.value)}
                      placeholder={`评审问题 ${idx + 1}`}
                      className="flex-1 px-3.5 py-[8px] rounded-lg border border-input bg-background text-[14px] outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                    />
                    <button type="button" onClick={() => removeArrayItem('review_questions', idx)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Positive Examples */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[12px] font-medium text-foreground">正面案例</label>
                <button type="button" onClick={() => addArrayItem('positive_examples')} className="text-[12px] text-primary hover:underline">+ 添加案例</button>
              </div>
              <div className="space-y-2">
                {formData.positive_examples.map((ex, idx) => (
                  <div key={idx} className="flex gap-[8px]">
                    <textarea
                      value={ex}
                      onChange={e => handleArrayField('positive_examples', idx, e.target.value)}
                      placeholder="符合此原则的诉求示例..."
                      rows={2}
                      className="flex-1 px-3.5 py-[8px] rounded-lg border border-input bg-background text-[14px] resize-none outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                    />
                    <button type="button" onClick={() => removeArrayItem('positive_examples', idx)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground self-start mt-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Negative Examples */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[12px] font-medium text-foreground">反面案例</label>
                <button type="button" onClick={() => addArrayItem('negative_examples')} className="text-[12px] text-primary hover:underline">+ 添加案例</button>
              </div>
              <div className="space-y-2">
                {formData.negative_examples.map((ex, idx) => (
                  <div key={idx} className="flex gap-[8px]">
                    <textarea
                      value={ex}
                      onChange={e => handleArrayField('negative_examples', idx, e.target.value)}
                      placeholder="不符合此原则的诉求示例..."
                      rows={2}
                      className="flex-1 px-3.5 py-[8px] rounded-lg border border-input bg-background text-[14px] resize-none outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-all"
                    />
                    <button type="button" onClick={() => removeArrayItem('negative_examples', idx)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground self-start mt-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 z-10 flex items-center justify-end gap-[12px] px-[24px] py-[16px] border-t border-border bg-background rounded-b-2xl">
            <Button type="button" variant="outline" onClick={onClose}>
              取消
            </Button>
            <Button type="submit" disabled={submitting || !formData.title.trim() || !formData.content.trim()}>
              {submitting ? '保存中...' : editingId ? '保存修改' : '创建原则'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
