import { useState } from 'react';
import { X, Globe2, FolderKanban, Check } from 'lucide-react';

interface BatchProjectModalProps {
  open: boolean;
  selectedCount: number;
  onClose: () => void;
  onConfirm: (data: { level: 'global' | 'project'; projectId?: string }) => void;
}

const MOCK_PROJECTS = [
  { id: 'p1', name: '企业端' },
  { id: 'p2', name: '镇街版' },
  { id: 'p3', name: '安全监管' },
  { id: 'p4', name: '应急管理' },
];

export function BatchProjectModal({ open, selectedCount, onClose, onConfirm }: BatchProjectModalProps) {
  const [level, setLevel] = useState<'global' | 'project'>('global');
  const [projectId, setProjectId] = useState<string>('');

  if (!open) return null;

  const handleConfirm = () => {
    if (level === 'global') {
      onConfirm({ level: 'global' });
    } else {
      onConfirm({ level: 'project', projectId });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[440px] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#f0f2f6] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">批量修改归属</h2>
            <p className="text-[13px] text-[#6b7280] mt-0.5">已选择 {selectedCount} 条原则</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f5f5f5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <div className="mb-5">
            <label className="block text-[13px] font-bold text-[#374151] mb-2.5">归属层级</label>
            <div className="flex gap-3">
              <button
                onClick={() => setLevel('global')}
                className={`flex-1 h-12 rounded-xl border-2 flex items-center justify-center gap-2.5 font-bold text-[14px] transition-all ${
                  level === 'global'
                    ? 'border-[#1677ff] bg-[#eaf3ff] text-[#1677ff]'
                    : 'border-[#e7eaf0] bg-white text-[#64748b] hover:border-[#d0d5dd]'
                }`}
              >
                <Globe2 className="w-4 h-4" />
                全局原则
                {level === 'global' && <Check className="w-4 h-4 ml-1" />}
              </button>
              <button
                onClick={() => setLevel('project')}
                className={`flex-1 h-12 rounded-xl border-2 flex items-center justify-center gap-2.5 font-bold text-[14px] transition-all ${
                  level === 'project'
                    ? 'border-[#1677ff] bg-[#eaf3ff] text-[#1677ff]'
                    : 'border-[#e7eaf0] bg-white text-[#64748b] hover:border-[#d0d5dd]'
                }`}
              >
                <FolderKanban className="w-4 h-4" />
                项目原则
                {level === 'project' && <Check className="w-4 h-4 ml-1" />}
              </button>
            </div>
          </div>

          {level === 'project' && (
            <div className="mb-5">
              <label className="block text-[13px] font-bold text-[#374151] mb-2.5">选择项目</label>
              <div className="grid grid-cols-2 gap-2.5">
                {MOCK_PROJECTS.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => setProjectId(project.id)}
                    className={`h-10 rounded-lg border-2 flex items-center justify-center font-bold text-[13px] transition-all ${
                      projectId === project.id
                        ? 'border-[#1677ff] bg-[#eaf3ff] text-[#1677ff]'
                        : 'border-[#e7eaf0] bg-white text-[#374151] hover:border-[#d0d5dd]'
                    }`}
                  >
                    {project.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-[#f8fafc] rounded-xl p-3.5">
            <div className="text-[12px] text-[#64748b]">
              <p className="font-bold text-[#374151] mb-1">操作说明：</p>
              <ul className="list-disc list-inside space-y-0.5">
                <li>全局原则：所有项目可见</li>
                <li>项目原则：仅指定项目可见</li>
                <li>批量修改将同时更新 {selectedCount} 条原则</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#f0f2f6] flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="h-9 px-4 border border-[#e7eaf0] rounded-lg font-bold text-[13px] text-[#374151] hover:bg-[#f8fafc]"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={level === 'project' && !projectId}
            className={`h-9 px-4 rounded-lg font-bold text-[13px] transition-all ${
              level === 'project' && !projectId
                ? 'bg-[#e7eaf0] text-[#9ca3af] cursor-not-allowed'
                : 'bg-[#1677ff] text-white hover:bg-[#1668dc]'
            }`}
          >
            确认修改
          </button>
        </div>
      </div>
    </div>
  );
}
