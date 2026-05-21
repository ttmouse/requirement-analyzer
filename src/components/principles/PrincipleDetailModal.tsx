import { X, Star, Clock, Edit3 } from 'lucide-react';

interface PrincipleDetailModalProps {
  open: boolean;
  principle: {
    id: string;
    title: string;
    content?: string;
    summary?: string;
    tags?: string[];
    priority: number;
    status: string;
    version: string;
    createdAt: string;
    updatedAt: string;
    level: string;
    scope?: {
      project: string;
      businessDomain: string;
      endpoint: string;
      role: string;
      reviewDimension: string;
    };
    positive_examples?: string[];
    negative_examples?: string[];
    applicable_modules?: string[];
    applicable_scenarios?: string[];
  } | null;
  onClose: () => void;
  onEdit: () => void;
}

export function PrincipleDetailModal({ open, principle, onClose, onEdit }: PrincipleDetailModalProps) {
  if (!open || !principle) return null;

  const tags = principle.tags || [];
  const modules = principle.applicable_modules ? JSON.parse(principle.applicable_modules as any) : [];
  const scenarios = principle.applicable_scenarios ? JSON.parse(principle.applicable_scenarios as any) : [];
  const positives = principle.positive_examples ? JSON.parse(principle.positive_examples as any) : [];
  const negatives = principle.negative_examples ? JSON.parse(principle.negative_examples as any) : [];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[rgba(15,23,42,.18)] z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col pointer-events-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#f0f2f6] flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className={`inline-flex h-6 px-2.5 items-center rounded-lg font-extrabold text-[12px] ${principle.status === 'active' ? 'bg-[#e9f8ef] text-[#16a34a]' : 'bg-[#fff4df] text-[#f59e0b]'}`}>
                  {principle.status === 'active' ? '启用中' : '草稿'}
                </span>
                <span className="inline-flex h-6 px-2 items-center rounded-lg font-bold text-[12px] bg-[#f1f5f9] text-[#475569]">
                  P{principle.priority}
                </span>
                <span className="inline-flex h-6 px-2 items-center rounded-lg font-bold text-[12px] bg-[#ede9fe] text-[#7c3aed]">
                  v{principle.version}
                </span>
                <span className="text-amber-500">
                  <Star className="w-3.5 h-3.5 inline fill-amber-500" />
                </span>
              </div>
              <h2 className="text-[20px] font-extrabold text-[#0f172a] leading-snug">{principle.title}</h2>
              <div className="flex items-center gap-4 mt-2 text-[12px] text-[#6b7280]">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  创建于 {principle.createdAt}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  更新于 {principle.updatedAt}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={onEdit}
                className="w-8 h-8 border border-[#e7eaf0] rounded-lg flex items-center justify-center hover:bg-[#f8fafc] text-[#334155]"
                title="编辑"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="w-8 h-8 border border-[#e7eaf0] rounded-lg flex items-center justify-center hover:bg-[#f8fafc] text-[#334155]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="overflow-auto flex-1 px-6 py-5 flex flex-col gap-5">
            {/* 原则内容 */}
            {principle.content && (
              <div>
                <h3 className="text-[13px] font-extrabold text-[#374151] mb-2 uppercase tracking-wide">原则内容</h3>
                <div className="text-[14px] text-[#334155] leading-7 bg-[#f8fafc] border border-[#e7eaf0] rounded-xl p-4">
                  {principle.content}
                </div>
              </div>
            )}

            {/* 标签 */}
            {tags.length > 0 && (
              <div>
                <h3 className="text-[13px] font-extrabold text-[#374151] mb-2 uppercase tracking-wide">标签</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag: string) => (
                    <span key={tag} className="px-2.5 py-1 rounded-full text-[12px] font-bold bg-[#ede9fe] text-[#7c3aed]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 适用模块 */}
            {modules.length > 0 && (
              <div>
                <h3 className="text-[13px] font-extrabold text-[#374151] mb-2 uppercase tracking-wide">适用模块</h3>
                <div className="flex flex-wrap gap-2">
                  {modules.map((m: string) => (
                    <span key={m} className="px-2.5 py-1 rounded-full text-[12px] font-bold bg-[#dbeafe] text-[#1d4ed8]">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 适用场景 */}
            {scenarios.length > 0 && (
              <div>
                <h3 className="text-[13px] font-extrabold text-[#374151] mb-2 uppercase tracking-wide">适用场景</h3>
                <div className="flex flex-wrap gap-2">
                  {scenarios.map((s: string) => (
                    <span key={s} className="px-2.5 py-1 rounded-full text-[12px] font-bold bg-[#dcfce7] text-[#15803d]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 正例 */}
            {positives.length > 0 && (
              <div>
                <h3 className="text-[13px] font-extrabold text-[#374151] mb-2 uppercase tracking-wide">✓ 正面案例</h3>
                <div className="flex flex-col gap-2">
                  {positives.map((ex: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-[13px] text-[#334155]">
                      <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                      <span>{ex}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 反例 */}
            {negatives.length > 0 && (
              <div>
                <h3 className="text-[13px] font-extrabold text-[#374151] mb-2 uppercase tracking-wide">✗ 反面案例</h3>
                <div className="flex flex-col gap-2">
                  {negatives.map((ex: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-[13px] text-[#334155]">
                      <span className="text-red-500 mt-0.5 flex-shrink-0">✗</span>
                      <span>{ex}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 适用范围 */}
            {principle.scope && (
              <div>
                <h3 className="text-[13px] font-extrabold text-[#374151] mb-2 uppercase tracking-wide">适用范围</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(principle.scope).map(([key, val]) => (
                    <div key={key} className="border border-[#e7eaf0] rounded-lg p-2.5 bg-[#f8fafc]">
                      <div className="text-[11px] text-[#6b7280] mb-1">
                        {key === 'project' ? '项目' : key === 'businessDomain' ? '业务域' : key === 'endpoint' ? '端类型' : key === 'role' ? '角色' : key === 'reviewDimension' ? '评审维度' : key}
                      </div>
                      <div className="text-[13px] font-extrabold text-[#334155]">{val as string}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
