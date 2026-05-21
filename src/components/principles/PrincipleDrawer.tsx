import type { Principle, PrincipleLevel } from '@/types';
import { PRINCIPLE_LEVEL_LABELS } from '@/types';
import { X, Globe, FolderGit2, Building2, Monitor, User, Scale, Hash, Target, CheckCircle2, XCircle, History, BarChart3, ChevronRight } from 'lucide-react';

interface PrincipleDrawerProps {
  principle: Principle | null;
  open: boolean;
  onClose: () => void;
}

const LEVEL_ICONS: Record<PrincipleLevel, typeof Globe> = {
  global: Globe,
  project: FolderGit2,
  business_domain: Building2,
  endpoint: Monitor,
  role: User,
  review_dimension: Scale,
};

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

export function PrincipleDrawer({ principle, open, onClose }: PrincipleDrawerProps) {
  if (!principle) return null;

  const level = principle.level || 'global';
  const LevelIcon = LEVEL_ICONS[level];

  const scopeLabels: { key: 'projects' | 'business_domains' | 'endpoint_types' | 'user_roles' | 'review_dimensions'; label: string; icon: typeof Globe }[] = [
    { key: 'projects', label: '项目', icon: FolderGit2 },
    { key: 'business_domains', label: '业务域', icon: Building2 },
    { key: 'endpoint_types', label: '端类型', icon: Monitor },
    { key: 'user_roles', label: '角色', icon: User },
    { key: 'review_dimensions', label: '评审维度', icon: Scale },
  ];

  const statusColorMap: Record<string, string> = {
    active: 'text-green-600 bg-green-50 dark:bg-green-950/30',
    draft: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
    inactive: 'text-red-600 bg-red-50 dark:bg-red-950/30',
    pending_review: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
  };

  const statusLabels: Record<string, string> = {
    active: '已启用',
    draft: '草稿',
    inactive: '已停用',
    pending_review: '待审核',
  };

  const levelColorMap: Record<PrincipleLevel, string> = {
    global: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30',
    project: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/30',
    business_domain: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
    endpoint: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30',
    role: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
    review_dimension: 'text-pink-600 bg-pink-50 dark:bg-pink-950/30',
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/20 backdrop-blur-sm transition-all duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-[48%] max-w-[720px] bg-background border-l border-border shadow-2xl transition-transform duration-300 ease-out overflow-y-auto ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-[24px] py-[20px] border-b border-border bg-background/95 backdrop-blur-md">
          <div className="flex items-center gap-[12px] min-w-0">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${levelColorMap[level]}`}>
              <LevelIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold truncate">{principle.title}</h2>
              <p className="text-[11px] text-muted-foreground">
                {PRINCIPLE_LEVEL_LABELS[level]}原则 · v{principle.version || 1}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-7">

          {/* 基本信息 */}
          <section>
            <div className="flex items-center gap-[8px] mb-3">
              <Hash className="w-3.5 h-3.5 text-muted-foreground" />
              <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">基本信息</h3>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 bg-muted/30 rounded-xl p-4">
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">优先级</p>
                <p className="text-[14px] font-medium">P{Math.ceil((100 - (principle.priority || 50)) / 25)} · 权重 {principle.priority || 50}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">状态</p>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-[4px] rounded-md text-[11px] font-medium ${statusColorMap[principle.status]}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    principle.status === 'active' ? 'bg-green-500' :
                    principle.status === 'draft' ? 'bg-amber-500' :
                    principle.status === 'inactive' ? 'bg-red-500' : 'bg-blue-500'
                  }`} />
                  {statusLabels[principle.status] || principle.status}
                </span>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">创建时间</p>
                <p className="text-[14px]">{formatDate(principle.created_at)}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">最近更新</p>
                <p className="text-[14px]">{formatDate(principle.updated_at)}</p>
              </div>
            </div>
          </section>

          {/* 原则内容 */}
          <section>
            <div className="flex items-center gap-[8px] mb-3">
              <Target className="w-3.5 h-3.5 text-muted-foreground" />
              <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">原则内容</h3>
            </div>
            <div className="text-[14px] leading-relaxed text-foreground/90 bg-muted/30 rounded-xl p-4">
              {principle.content}
            </div>
          </section>

          {/* 适用范围 */}
          <section>
            <div className="flex items-center gap-[8px] mb-3">
              <Globe className="w-3.5 h-3.5 text-muted-foreground" />
              <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">适用范围</h3>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-[8px]">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-[4px] rounded-md text-[11px] font-medium ${levelColorMap[level]}`}>
                  <LevelIcon className="w-3 h-3" />
                  {PRINCIPLE_LEVEL_LABELS[level]}
                </span>
                <span className="text-[12px] text-muted-foreground">
                  {PRINCIPLE_LEVEL_LABELS[level] === '全局' ? '所有项目及环境适用' : '限定范围适用'}
                </span>
              </div>
              {(principle.scope) && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-2 border-t border-border/50">
                  {scopeLabels.map(({ key, label, icon: Icon }) => {
                    const values = principle.scope?.[key];
                    if (!values || values.length === 0) return null;
                    return (
                      <div key={key} className="flex items-start gap-[8px]">
                        <Icon className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-[11px] text-muted-foreground">{label}</p>
                          <div className="flex flex-wrap gap-[4px] mt-0.5">
                            {values.map(v => (
                              <span key={v} className="text-[11px] px-1.5 py-0.5 rounded bg-muted border border-border/60 text-muted-foreground">
                                {v}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {(!principle.scope || Object.values(principle.scope).every(v => !v || v.length === 0)) && (
                <p className="text-[12px] text-muted-foreground">无限定范围</p>
              )}
            </div>
          </section>

          {/* 适用条件 */}
          {principle.conditions && (
            <section>
              <div className="flex items-center gap-[8px] mb-3">
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">适用条件</h3>
              </div>
              <div className="text-[14px] text-foreground/90 bg-muted/30 rounded-xl p-4">
                {principle.conditions}
              </div>
            </section>
          )}

          {/* 评审问题 */}
          {principle.review_questions && principle.review_questions.length > 0 && (
            <section>
              <div className="flex items-center gap-[8px] mb-3">
                <Scale className="w-3.5 h-3.5 text-muted-foreground" />
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">评审问题</h3>
              </div>
              <div className="space-y-2">
                {principle.review_questions.map((q, i) => (
                  <div key={i} className="flex items-start gap-[12px] bg-muted/30 rounded-xl p-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-semibold">
                      {i + 1}
                    </span>
                    <p className="text-[14px] text-foreground/90">{q}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 正面案例 */}
          {principle.positive_examples && principle.positive_examples.length > 0 && (
            <section>
              <div className="flex items-center gap-[8px] mb-3">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">正面案例</h3>
              </div>
              <div className="space-y-2">
                {principle.positive_examples.map((ex, i) => (
                  <div key={i} className="text-[14px] bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl p-3 border-l-2 border-emerald-400 text-foreground/90">
                    {ex}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 反面案例 */}
          {principle.negative_examples && principle.negative_examples.length > 0 && (
            <section>
              <div className="flex items-center gap-[8px] mb-3">
                <XCircle className="w-3.5 h-3.5 text-red-500" />
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">反面案例</h3>
              </div>
              <div className="space-y-2">
                {principle.negative_examples.map((ex, i) => (
                  <div key={i} className="text-[14px] bg-red-50/50 dark:bg-red-950/20 rounded-xl p-3 border-l-2 border-red-400 text-foreground/90">
                    {ex}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 标签 */}
          {principle.tags && principle.tags.length > 0 && (
            <section>
              <div className="flex items-center gap-[8px] mb-3">
                <Hash className="w-3.5 h-3.5 text-muted-foreground" />
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">标签</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {principle.tags.map(tag => (
                  <span key={tag} className="text-[11px] px-[8px] py-[4px] rounded-md bg-muted border border-border text-muted-foreground">
                    {tag}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* 引用记录 */}
          <section>
            <div className="flex items-center gap-[8px] mb-3">
              <BarChart3 className="w-3.5 h-3.5 text-muted-foreground" />
              <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">引用记录</h3>
            </div>
            <div className="grid grid-cols-2 gap-[12px] bg-muted/30 rounded-xl p-4">
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">总引用次数</p>
                <p className="text-[18px] font-semibold">{principle.reference?.total_references || 0}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">最近命中</p>
                <p className="text-[14px]">{principle.reference?.last_hit ? formatDate(principle.reference.last_hit) : '-'}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">最近使用模型</p>
                <p className="text-[14px]">{principle.reference?.last_model || '-'}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-0.5">最近使用项目</p>
                <p className="text-[14px]">{principle.reference?.last_project || '-'}</p>
              </div>
            </div>
          </section>

          {/* 版本历史 */}
          <section>
            <div className="flex items-center gap-[8px] mb-3">
              <History className="w-3.5 h-3.5 text-muted-foreground" />
              <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">版本历史</h3>
            </div>
            <div className="space-y-0 bg-muted/30 rounded-xl overflow-hidden">
              {[principle.version || 1, Math.max(1, (principle.version || 1) - 1)].map((v, i) => (
                <div key={v} className={`flex items-center gap-4 px-4 py-3 ${i > 0 ? 'border-t border-border/50' : ''}`}>
                  <span className="text-[12px] font-mono font-medium text-foreground min-w-[3rem]">v{v}</span>
                  <div>
                    <p className="text-[12px] text-muted-foreground">
                      {i === 0 ? '当前版本' : '上一版本'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom spacing */}
          <div className="h-8" />
        </div>
      </div>
    </>
  );
}
