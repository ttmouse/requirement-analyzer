import { useState } from 'react';
import { X, Check, XCircle, Clock, FileText } from 'lucide-react';

interface CandidatePrinciple {
  id: string;
  title: string;
  content: string;
  summary?: string;
  type?: string;
  source_type?: string;
  ai_generated_raw?: string;
  created_at: string;
}

interface PrincipleReviewModalProps {
  open: boolean;
  principle: CandidatePrinciple | null;
  onApprove: (id: string, notes?: string) => Promise<void>;
  onReject: (id: string, reason: string) => Promise<void>;
  onClose: () => void;
}

export function PrincipleReviewModal({ open, principle, onApprove, onReject, onClose }: PrincipleReviewModalProps) {
  const [notes, setNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [mode, setMode] = useState<'view' | 'reject'>('view');
  const [loading, setLoading] = useState(false);

  if (!open || !principle) return null;

  const handleApprove = async () => {
    setLoading(true);
    try {
      await onApprove(principle.id, notes);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return;
    setLoading(true);
    try {
      await onReject(principle.id, rejectReason);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/20" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[560px] max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#f0f2f6] flex items-center justify-between sticky top-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
              <FileText className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold">审核候选原则</h2>
              <p className="text-[12px] text-[#6b7280]">
                来源: {principle.source_type === 'analysis_result' ? 'AI 分析提炼' : '人工录入'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f5f5f5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* 标题 */}
          <div>
            <label className="text-[12px] font-bold text-[#374151] mb-1 block">标题</label>
            <div className="text-[15px] font-semibold text-[#0f172a]">{principle.title}</div>
          </div>

          {/* 摘要 */}
          {principle.summary && (
            <div>
              <label className="text-[12px] font-bold text-[#374151] mb-1 block">摘要</label>
              <div className="text-[13px] text-[#475569] bg-[#f8fafc] rounded-lg p-3">{principle.summary}</div>
            </div>
          )}

          {/* 内容 */}
          <div>
            <label className="text-[12px] font-bold text-[#374151] mb-1 block">完整内容</label>
            <div className="text-[13px] text-[#334155] bg-[#f8fafc] rounded-lg p-3 leading-6">{principle.content}</div>
          </div>

          {/* 时间 */}
          <div className="flex items-center gap-2 text-[12px] text-[#9ca3af]">
            <Clock className="w-3 h-3" />
            创建于 {new Date(principle.created_at).toLocaleString('zh-CN')}
          </div>

          {/* 审核人备注 */}
          {mode === 'view' && (
            <div>
              <label className="text-[12px] font-bold text-[#374151] mb-1 block">审核备注（可选）</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="对此原则的修改建议或备注..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-[#e7eaf0] text-[13px] resize-none outline-none focus:ring-2 focus:ring-[#1677ff]/20"
              />
            </div>
          )}

          {/* 拒绝理由 */}
          {mode === 'reject' && (
            <div>
              <label className="text-[12px] font-bold text-[#374151] mb-1 block">拒绝理由 *</label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="说明为什么拒绝这条原则..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-[#e7eaf0] text-[13px] resize-none outline-none focus:ring-2 focus:ring-red-500/20"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#f0f2f6] flex justify-between items-center">
          <button
            onClick={() => { setMode('reject'); setNotes(''); }}
            className="h-9 px-4 border border-red-200 text-red-600 rounded-lg font-bold text-[13px] hover:bg-red-50 flex items-center gap-1.5"
          >
            <XCircle className="w-3.5 h-3.5" /> 拒绝
          </button>
          <div className="flex gap-2.5">
            <button onClick={onClose} className="h-9 px-4 border border-[#e7eaf0] rounded-lg font-bold text-[13px] text-[#374151] hover:bg-[#f8fafc]">
              取消
            </button>
            {mode === 'reject' ? (
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim() || loading}
                className="h-9 px-4 bg-red-600 text-white rounded-lg font-bold text-[13px] hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? '处理中...' : '确认拒绝'}
              </button>
            ) : (
              <button
                onClick={handleApprove}
                disabled={loading}
                className="h-9 px-4 bg-[#1677ff] text-white rounded-lg font-bold text-[13px] hover:bg-[#1668dc] flex items-center gap-1.5 disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" /> {loading ? '处理中...' : '采纳为正式原则'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
