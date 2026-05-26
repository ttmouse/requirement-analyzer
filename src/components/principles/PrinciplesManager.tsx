'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import type { Principle } from '@/types';
import { PrincipleFormModal } from './PrincipleFormModal';
import { PrincipleDetailModal } from './PrincipleDetailModal';
import { PrincipleReviewModal } from './PrincipleReviewModal';
import { BatchProjectModal } from './BatchProjectModal';
import { getCandidates, approveCandidate, rejectCandidate } from '../../services/api';
import {
  Search as SearchIcon,
  Upload,
  Download,
  Plus,
  ChevronDown,
  Eye,
  Edit3,
  X,
  Star,
  Globe2,
  MonitorSmartphone,
  PowerOff,
} from 'lucide-react';

// Mock data for demo
const MOCK_PRINCIPLES = [
  {
    id: '1',
    title: '不要把用户提出的方案直接当需求',
    summary: '当用户提出按钮、状态、审批流、字段等具体方案时，先还原真实业务问题。',
    tags: ['真实需求判断', '方案识别'],
    priority: 100,
    level: 'global',
    status: 'active',
    version: '2.1',
    updatedAt: '2026/05/16',
    createdAt: '2026/05/01',
    hitCount: 128,
    hitCount7d: 32,
    scope: {
      project: '全部项目',
      businessDomain: '全部业务域',
      endpoint: 'PC / Mobile / 小程序',
      role: '全部角色',
      reviewDimension: '需求真实性、业务价值',
    },
    content: '当用户提出按钮、状态、审批流、字段、弹窗等具体实现方案时，必须先还原背后的真实业务问题。不要把用户方案直接进入需求池，也不要直接进入研发评估。',
    conditions: [
      '用户表达中包含明确实现方案，例如"加按钮、加状态、加审批、加字段"。',
      '用户没有说明业务目标，只描述自己想要的界面或流程变化。',
      '诉求来自客户、运营、销售转述，存在二次理解偏差。',
    ],
    questions: [
      '用户为什么需要这个方案？',
      '这个方案背后要解决的真实问题是什么？',
      '是否存在培训、运营或流程调整方式，而不是产品开发？',
      '如果不按用户方案做，是否还有更低成本且更通用的解法？',
    ],
  },
  {
    id: '2',
    title: '信息不足不能直接进入需求池',
    summary: '当诉求缺少关键场景、目标、对象、流程等信息时，应先追问而不是进入研发。',
    tags: ['信息完整性', '追问机制'],
    priority: 95,
    level: 'global',
    status: 'active',
    version: '1.3',
    updatedAt: '2026/05/15',
    createdAt: '2026/05/05',
    hitCount: 86,
    hitCount7d: 18,
    scope: {
      project: '全部项目',
      businessDomain: '全部业务域',
      endpoint: '全部端',
      role: '全部角色',
      reviewDimension: '信息完整性',
    },
    content: '当诉求缺少关键场景、目标、对象、流程等信息时，应先追问而不是直接进入研发评估。',
    conditions: [],
    questions: [],
  },
  {
    id: '3',
    title: '审批流必须明确角色、权限、状态、流转边界',
    summary: '审批类需求必须先确认发起人、审批人、抄送人、状态变化和异常路径。',
    tags: ['流程权限', '审批流'],
    priority: 90,
    level: 'business',
    status: 'active',
    version: '1.5',
    updatedAt: '2026/05/14',
    createdAt: '2026/05/08',
    hitCount: 72,
    hitCount7d: 11,
    scope: {
      project: '审批流相关',
      businessDomain: '流程管理',
      endpoint: 'PC',
      role: '审批人、发起的',
      reviewDimension: '流程完整性',
    },
    content: '审批类需求必须先确认发起人、审批人、抄送人、状态变化和异常路径。',
    conditions: [],
    questions: [],
  },
  {
    id: '4',
    title: '移动端不承载复杂批量操作',
    summary: '移动端适合轻确认、拍照、提醒和单任务处理，复杂批量操作应优先放在 PC。',
    tags: ['端适配', '交互复杂度'],
    priority: 85,
    level: 'endpoint',
    status: 'active',
    version: '1.2',
    updatedAt: '2026/05/13',
    createdAt: '2026/05/10',
    hitCount: 54,
    hitCount7d: 9,
    scope: {
      project: '移动端相关',
      businessDomain: '移动端',
      endpoint: 'Mobile · 小程序',
      role: '全部角色',
      reviewDimension: '端适配性',
    },
    content: '移动端适合轻确认、拍照、提醒和单任务处理，复杂批量操作应优先放在 PC。',
    conditions: [],
    questions: [],
  },
  {
    id: '5',
    title: '数据看板需求必须明确指标口径、使用角色、决策动作',
    summary: '看板类诉求不能只停留在"想看到数据"，必须明确谁看、看完做什么。',
    tags: ['指标定义', '数据影响'],
    priority: 80,
    level: 'business',
    status: 'active',
    version: '1.1',
    updatedAt: '2026/05/10',
    createdAt: '2026/05/06',
    hitCount: 41,
    hitCount7d: 6,
    scope: {
      project: '数据看板',
      businessDomain: '数据分析',
      endpoint: 'PC',
      role: '管理者 · 运营',
      reviewDimension: '数据价值',
    },
    content: '看板类诉求不能只停留在"想看到数据"，必须明确谁看、看完做什么。',
    conditions: [],
    questions: [],
  },
  {
    id: '6',
    title: '低频个例不能直接产品化',
    summary: '单一客户、单一场景、不可复用的问题，应先判断运营替代方案和复用价值。',
    tags: ['价值评估', '复用判断'],
    priority: 70,
    level: 'global',
    status: 'draft',
    version: '0.9',
    updatedAt: '2026/05/09',
    createdAt: '2026/05/07',
    hitCount: 93,
    hitCount7d: 21,
    scope: {
      project: '全部项目',
      businessDomain: '全部业务域',
      endpoint: '全部端',
      role: '业务价值评估',
      reviewDimension: '复用价值',
    },
    content: '单一客户、单一场景、不可复用的问题，应先判断运营替代方案和复用价值。',
    conditions: [],
    questions: [],
  },
];

const LEVEL_COLORS: Record<string, { bg: string; text: string }> = {
  global: { bg: '#eef6ff', text: '#1677ff' },
  business: { bg: '#f2ecff', text: '#7c3aed' },
  endpoint: { bg: '#fff4df', text: '#f59e0b' },
  project: { bg: '#e9f8ef', text: '#16a34a' },
};

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  p100: { bg: '#fee2e2', text: '#dc2626' },
  p95: { bg: '#ffedd5', text: '#ea580c' },
  p90: { bg: '#fef3c7', text: '#ca8a04' },
  p85: { bg: '#dcfce7', text: '#16a34a' },
  p80: { bg: '#dbeafe', text: '#1677ff' },
  p70: { bg: '#f1f5f9', text: '#64748b' },
};

function HeaderSection({ onNewPrinciple }: { onNewPrinciple: () => void }) {
  return (
    <header className="h-[76px] bg-white/88 backdrop-blur-[10px] border-b border-[#e7eaf0] flex items-center justify-between px-[28px] sticky top-0 z-20">
      <div>
        <h1 className="text-[22px] font-extrabold leading-tight">原则管理</h1>
        <p className="text-[13px] text-[#6b7280] mt-1 leading-tight">管理 AI 产品评审规则，支持全局原则与项目原则</p>
      </div>
      <div className="flex items-center gap-2.5">
        <button className="h-[34px] px-[14px] border border-[#e7eaf0] bg-white rounded-[9px] flex items-center gap-[8px] font-bold text-[#334155] text-[14px] hover:bg-[#f8fafc]">
          <Upload className="w-[14px] h-[14px]" />导入原则
        </button>
        <div className="relative group">
          <button className="h-[34px] px-[14px] border border-[#e7eaf0] bg-white rounded-[9px] flex items-center gap-[8px] font-bold text-[#334155] text-[14px] hover:bg-[#f8fafc]">
            <Download className="w-[14px] h-[14px]" />导出
          </button>
          <div className="absolute right-0 top-full mt-1 bg-white border border-[#e7eaf0] rounded-[10px] shadow-lg z-50 hidden group-hover:block min-w-[160px] py-1">
            <a href="/api/principles/export" target="_blank" className="block px-3.5 py-2 text-[13px] text-[#334155] hover:bg-[#f8fafc]">JSON</a>
            <a href="/api/principles/export/markdown" target="_blank" className="block px-3.5 py-2 text-[13px] text-[#334155] hover:bg-[#f8fafc]">Markdown</a>
            <a href="/api/principles/export/prompt" target="_blank" className="block px-3.5 py-2 text-[13px] text-[#334155] hover:bg-[#f8fafc]">Prompt 格式</a>
          </div>
        </div>
        <button className="h-[34px] px-[14px] bg-[#1677ff] text-white rounded-[9px] flex items-center gap-[8px] font-bold text-[14px] hover:bg-[#1668dc]" onClick={onNewPrinciple}>
          <Plus className="w-[14px] h-[14px]" />新建原则
        </button>
      </div>
    </header>
  );
}

export default function PrinciplesManager() {
  const [selectedPrinciple, setSelectedPrinciple] = useState<typeof MOCK_PRINCIPLES[0] | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingPrinciple, setEditingPrinciple] = useState<Principle | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingPrinciple, setViewingPrinciple] = useState<typeof MOCK_PRINCIPLES[0] | null>(null);
  const [principles, setPrinciples] = useState<typeof MOCK_PRINCIPLES[0][]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  // 候选原则 Tab
  const [activeTab, setActiveTab] = useState<'principles' | 'candidates'>('principles');
  const [candidates, setCandidates] = useState<any[]>([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<any>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const PAGE_SIZE = 20;

  // Filter states
  const [filterStatus, setFilterStatus] = useState<string>('全部');
  const [filterLevel, setFilterLevel] = useState<string>('全部');
  const [filterTag, setFilterTag] = useState<string>('全部');
  const [filterProject, setFilterProject] = useState<string>('全部');
  const [filterType, setFilterType] = useState<string>('全部');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const openDropdownRef = useRef<string | null>(null);

  // 将 API 数据映射为组件内部格式
  const mapApiToDisplay = (p: any) => ({
    id: p.id,
    title: p.title,
    summary: p.content?.slice(0, 60) + (p.content?.length > 60 ? '…' : ''),
    tags: p.tags ? JSON.parse(p.tags) : (p.applicable_modules ? JSON.parse(p.applicable_modules) : []),
    priority: p.priority,
    level: p.level || 'global',
    status: p.status,
    version: String(p.version || 1),
    updatedAt: p.updated_at ? new Date(p.updated_at).toLocaleDateString('zh-CN') : '',
    createdAt: p.created_at ? new Date(p.created_at).toLocaleDateString('zh-CN') : '',
    hitCount: 0,
    hitCount7d: 0,
    scope: {
      project: '全部项目',
      businessDomain: '全部业务域',
      endpoint: '全部端',
      role: '全部角色',
      reviewDimension: '全部维度',
    },
    content: p.content || '',
    conditions: p.conditions || '',
    questions: p.review_questions ? JSON.parse(p.review_questions) : [],
  });

  const fetchPrinciples = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/principles');
      const json = await res.json();
      if (json.success && json.data) {
        setPrinciples(json.data.map(mapApiToDisplay));
      }
    } catch (e) {
      console.error('加载原则失败:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCandidates = useCallback(async () => {
    try {
      setCandidatesLoading(true);
      const res = await getCandidates();
      if (res.success && res.data) {
        setCandidates(res.data);
      }
    } catch (e) {
      console.error('加载候选原则失败:', e);
    } finally {
      setCandidatesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrinciples();
  }, [fetchPrinciples]);

  useEffect(() => {
    if (activeTab === 'candidates') {
      fetchCandidates();
    }
  }, [activeTab, fetchCandidates]);

  // 保持 ref 与 state 同步
  useEffect(() => {
    openDropdownRef.current = openDropdown;
  }, [openDropdown]);

  // Close dropdown on click outside — ref 模式，只绑定一次
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!openDropdownRef.current) return;
      const target = e.target as HTMLElement;
      if (!target.closest('[class*="relative"]')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFormSubmit = async (data: any) => {
    try {
      const isEdit = !!editingPrinciple?.id;
      const url = isEdit ? `/api/principles/${editingPrinciple.id}` : '/api/principles';
      const method = isEdit ? 'PUT' : 'POST';
      const body = {
        title: data.title,
        content: data.content,
        applicable_modules: data.applicable_modules || [],
        applicable_scenarios: data.applicable_scenarios || [],
        positive_examples: data.positive_examples || [],
        negative_examples: data.negative_examples || [],
        priority: data.priority ?? 50,
        status: data.status ?? 'draft',
        level: data.level ?? 'global',
        scope_projects: data.scope?.projects ?? [],
        scope_business_domains: data.scope?.business_domains ?? [],
        scope_endpoint_types: data.scope?.endpoint_types ?? [],
        scope_user_roles: data.scope?.user_roles ?? [],
        scope_review_dimensions: data.scope?.review_dimensions ?? [],
        tags: data.tags ?? [],
        conditions: data.conditions ?? '',
        review_questions: data.review_questions ?? [],
      };
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      await fetchPrinciples();
    } catch (e) {
      console.error('保存原则失败:', e);
    }
    setFormModalOpen(false);
    setEditingPrinciple(null);
  };

  const handleToggleStatus = async (principle: typeof MOCK_PRINCIPLES[0]) => {
    const newStatus = principle.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await fetch(`/api/principles/${principle.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        await fetchPrinciples();
      }
    } catch (e) {
      console.error('更新状态失败:', e);
    }
  };

  // Derive filter options from data
  const filterOptions = useMemo(() => {
    const statuses = new Set<string>();
    const levels = new Set<string>();
    const tags = new Set<string>();
    const projects = new Set<string>();
    principles.forEach((p) => {
      if (p.status) statuses.add(p.status);
      if (p.level) levels.add(p.level);
      if (p.tags) p.tags.forEach((t: string) => tags.add(t));
      if (p.scope?.project && p.scope.project !== '全部项目') projects.add(p.scope.project);
    });
    return {
      statuses: ['全部', ...Array.from(statuses)],
      levels: ['全部', ...Array.from(levels)],
      tags: ['全部', ...Array.from(tags)],
      projects: ['全部', ...Array.from(projects)],
      types: ['全部', '产品原则', '技术原则', '运营原则'],
    };
  }, [principles]);

  const STATUS_LABELS: Record<string, string> = {
    '全部': '全部',
    active: '启用中',
    inactive: '已停用',
    draft: '草稿',
    pending_review: '待审核',
  };

  const LEVEL_LABELS: Record<string, string> = {
    '全部': '全部',
    global: '全局原则',
    business: '业务域原则',
    endpoint: '端类型原则',
    project: '项目原则',
    business_domain: '业务域原则',
    role: '角色原则',
    review_dimension: '评审维度原则',
  };

  const handleClearFilters = () => {
    setFilterStatus('全部');
    setFilterLevel('全部');
    setFilterTag('全部');
    setFilterProject('全部');
    setFilterType('全部');
    setSearchQuery('');
    setDebouncedSearchQuery('');
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    setCurrentPage(1);
  };

  const filteredPrinciples = useMemo(() => {
    let result = principles;

    // Search query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.summary && p.summary.toLowerCase().includes(q)) ||
          (p.tags && p.tags.some((t: string) => t.toLowerCase().includes(q)))
      );
    }

    // Status filter
    if (filterStatus !== '全部') {
      result = result.filter((p) => p.status === filterStatus);
    }

    // Level filter
    if (filterLevel !== '全部') {
      result = result.filter((p) => p.level === filterLevel);
    }

    // Tag filter
    if (filterTag !== '全部') {
      result = result.filter((p) => p.tags && p.tags.includes(filterTag));
    }

    // Project filter
    if (filterProject !== '全部') {
      result = result.filter((p) => p.scope?.project === filterProject);
    }

    return result;
  }, [debouncedSearchQuery, principles, filterStatus, filterLevel, filterTag, filterProject]);

  const totalPages = Math.ceil(filteredPrinciples.length / PAGE_SIZE);
  const paginatedPrinciples = filteredPrinciples.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleView = (principle: typeof MOCK_PRINCIPLES[0]) => {
    setSelectedPrinciple(principle);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedPrinciple(null);
  };

  const handleOpenDetail = (principle: typeof MOCK_PRINCIPLES[0]) => {
    setViewingPrinciple(principle);
    setDetailModalOpen(true);
  };

  const handleDetailEdit = () => {
    if (!viewingPrinciple) return;
    const p = viewingPrinciple as any;
    setEditingPrinciple({
      id: p.id,
      title: p.title,
      content: p.content || '',
      applicable_modules: [],
      applicable_scenarios: [],
      positive_examples: [],
      negative_examples: [],
      priority: p.priority,
      status: p.status as any,
      version: parseFloat(p.version) || 1,
      created_at: p.createdAt || '',
      updated_at: p.updatedAt || '',
      level: p.level as any,
      scope: p.scope as any,
      tags: p.tags || [],
      review_questions: p.questions || [],
      conditions: Array.isArray(p.conditions) ? p.conditions.join('\n') : (p.conditions || ''),
    });
    setDetailModalOpen(false);
    setFormModalOpen(true);
  };

  const handleToggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.size === paginatedPrinciples.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedPrinciples.map(p => p.id)));
    }
  };

  const handleBatchProjectUpdate = async (data: { level: 'global' | 'project'; projectId?: string }) => {
    try {
      const body: Record<string, any> = {
        ids: Array.from(selectedIds),
        level: data.level,
      };
      if (data.level === 'project' && data.projectId) {
        body.scope_projects = [data.projectId];
      }
      await fetch('/api/principles/batch', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setSelectedIds(new Set());
      setBatchModalOpen(false);
      await fetchPrinciples();
    } catch (e) {
      console.error('批量更新失败:', e);
    }
  };

  const getPriorityClass = (priority: number) => {
    if (priority >= 100) return 'p100';
    if (priority >= 95) return 'p95';
    if (priority >= 90) return 'p90';
    if (priority >= 85) return 'p85';
    if (priority >= 80) return 'p80';
    return 'p70';
  };

  return (
    <div className="min-h-screen bg-[#f7f8fb] overflow-x-hidden">
      <div className="flex">
        <main className="flex-1 overflow-x-auto">
          <HeaderSection onNewPrinciple={() => { setEditingPrinciple(null); setFormModalOpen(true); }} />

          {/* ─── CONTENT ─── */}
          <div className="px-[28px] py-[16px] pb-[40px]">
            {/* Tab Switcher */}
            <div className="flex items-center gap-0 mb-3 bg-white border border-[#e7eaf0] rounded-[14px] p-1 w-fit">
              <button
                onClick={() => setActiveTab('principles')}
                className={`h-8 px-4 rounded-[10px] text-[13px] font-bold transition-all ${activeTab === 'principles' ? 'bg-[#1677ff] text-white shadow-sm' : 'text-[#64748b] hover:text-[#334155]'}`}
              >
                全部原则
              </button>
              <button
                onClick={() => setActiveTab('candidates')}
                className={`h-8 px-4 rounded-[10px] text-[13px] font-bold transition-all ${activeTab === 'candidates' ? 'bg-[#1677ff] text-white shadow-sm' : 'text-[#64748b] hover:text-[#334155]'}`}
              >
                候选原则 {candidates.length > 0 && <span className="ml-1 text-[11px] opacity-80">({candidates.length})</span>}
              </button>
            </div>

            {activeTab === 'candidates' ? (
              /* ── 候选原则列表 ── */
              <div className="bg-white border border-[#e7eaf0] rounded-[14px]">
                {candidatesLoading ? (
                  <div className="p-8 text-center text-[#9ca3af] text-[14px]">加载中...</div>
                ) : candidates.length === 0 ? (
                  <div className="p-8 text-center text-[#9ca3af] text-[14px]">暂无可审核的候选原则。AI 分析完成后可提炼候选原则。</div>
                ) : (
                  <div>
                    {candidates.map((c) => (
                      <div key={c.id} className="px-5 py-4 border-b border-[#f0f2f6] last:border-b-0 flex items-center justify-between hover:bg-[#fafbfc]">
                        <div className="flex-1 min-w-0 mr-4">
                          <div className="text-[14px] font-semibold text-[#0f172a] truncate">{c.title}</div>
                          {c.summary && <div className="text-[12px] text-[#6b7280] mt-0.5 truncate">{c.summary}</div>}
                          <div className="text-[11px] text-[#9ca3af] mt-1">
                            来源: {c.source_type === 'analysis_result' ? 'AI 分析' : '人工'} · {new Date(c.created_at).toLocaleDateString('zh-CN')}
                          </div>
                        </div>
                        <button
                          onClick={() => { setReviewTarget(c); setReviewOpen(true); }}
                          className="h-8 px-3.5 bg-[#1677ff] text-white rounded-[9px] font-bold text-[12px] hover:bg-[#1668dc] flex-shrink-0"
                        >
                          审核
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* ── 原则列表（原有） ── */
              <>
            {/* Filter Panel */}
            <div className="bg-white border border-[#e7eaf0] rounded-[14px] mb-3 overflow-visible relative">
              <div className="px-[16px] py-[12px]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="w-[280px] h-8 bg-white border border-[#e7eaf0] rounded-[10px] flex items-center gap-[8px] px-[12px]">
                    <SearchIcon className="w-3.5 h-3.5 text-[#9ca3af]" />
                    <input
                      type="text"
                      placeholder="搜索原则标题、内容、标签..."
                      value={searchQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSearchQuery(val);
                        setCurrentPage(1);
                        if (debounceTimer.current) clearTimeout(debounceTimer.current);
                        debounceTimer.current = setTimeout(() => setDebouncedSearchQuery(val), 150);
                      }}
                      className="flex-1 border-0 outline-none text-[12px] text-[#111827] bg-transparent"
                    />
                    {searchQuery && (
                      <X className="w-3.5 h-3.5 text-[#9ca3af] cursor-pointer hover:text-[#475569]" onClick={() => { setSearchQuery(''); setDebouncedSearchQuery(''); setCurrentPage(1); if (debounceTimer.current) clearTimeout(debounceTimer.current); }} />
                    )}
                  </div>

                  {/* Status Filter */}
                  <div className="relative">
                    <div
                      className={`h-8 border rounded-[10px] bg-white flex items-center px-2.5 text-[13px] font-semibold cursor-pointer select-none min-w-[90px] gap-1.5 ${openDropdown === 'status' ? 'border-[#1677ff] ring-1 ring-[#1677ff]/20' : 'border-[#e7eaf0]'} ${filterStatus !== '全部' ? 'text-[#1677ff]' : 'text-[#334155]'}`}
                      onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
                    >
                      <span className="text-[#6b7280] mr-1">状态</span>{STATUS_LABELS[filterStatus] || filterStatus}
                      <ChevronDown className={`w-3.5 h-3.5 ml-auto transition-transform ${openDropdown === 'status' ? 'rotate-180 text-[#1677ff]' : 'text-[#64748b]'}`} />
                    </div>
                    {openDropdown === 'status' && (
                      <div className="absolute top-[calc(100%+4px)] left-0 bg-white border border-[#e7eaf0] rounded-[10px] shadow-lg z-50 min-w-[120px] py-1">
                        {filterOptions.statuses.map((s) => (
                          <div
                            key={s}
                            className={`px-3 py-1.5 text-[13px] cursor-pointer hover:bg-[#f1f5f9] ${filterStatus === s ? 'text-[#1677ff] font-bold bg-[#eaf3ff]' : 'text-[#334155]'}`}
                            onClick={() => { setFilterStatus(s); setOpenDropdown(null); setCurrentPage(1); }}
                          >
                            {STATUS_LABELS[s] || s}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Project Filter */}
                  <div className="relative">
                    <div
                      className={`h-8 border rounded-[10px] bg-white flex items-center px-2.5 text-[13px] font-semibold cursor-pointer select-none min-w-[90px] gap-1.5 ${openDropdown === 'project' ? 'border-[#1677ff] ring-1 ring-[#1677ff]/20' : 'border-[#e7eaf0]'} ${filterProject !== '全部' ? 'text-[#1677ff]' : 'text-[#334155]'}`}
                      onClick={() => setOpenDropdown(openDropdown === 'project' ? null : 'project')}
                    >
                      <span className="text-[#6b7280] mr-1">项目</span>{filterProject}
                      <ChevronDown className={`w-3.5 h-3.5 ml-auto transition-transform ${openDropdown === 'project' ? 'rotate-180 text-[#1677ff]' : 'text-[#64748b]'}`} />
                    </div>
                    {openDropdown === 'project' && (
                      <div className="absolute top-[calc(100%+4px)] left-0 bg-white border border-[#e7eaf0] rounded-[10px] shadow-lg z-50 min-w-[120px] py-1">
                        {filterOptions.projects.length > 1 ? filterOptions.projects.map((p) => (
                          <div
                            key={p}
                            className={`px-3 py-1.5 text-[13px] cursor-pointer hover:bg-[#f1f5f9] ${filterProject === p ? 'text-[#1677ff] font-bold bg-[#eaf3ff]' : 'text-[#334155]'}`}
                            onClick={() => { setFilterProject(p); setOpenDropdown(null); setCurrentPage(1); }}
                          >
                            {p}
                          </div>
                        )) : (
                          <div className="px-3 py-1.5 text-[13px] text-[#9ca3af]">暂无项目数据</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Type Filter */}
                  <div className="relative">
                    <div
                      className={`h-8 border rounded-[10px] bg-white flex items-center px-2.5 text-[13px] font-semibold cursor-pointer select-none min-w-[110px] gap-1.5 ${openDropdown === 'type' ? 'border-[#1677ff] ring-1 ring-[#1677ff]/20' : 'border-[#e7eaf0]'} ${filterType !== '全部' ? 'text-[#1677ff]' : 'text-[#334155]'}`}
                      onClick={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
                    >
                      <span className="text-[#6b7280] mr-1">原则类型</span>{filterType}
                      <ChevronDown className={`w-3.5 h-3.5 ml-auto transition-transform ${openDropdown === 'type' ? 'rotate-180 text-[#1677ff]' : 'text-[#64748b]'}`} />
                    </div>
                    {openDropdown === 'type' && (
                      <div className="absolute top-[calc(100%+4px)] left-0 bg-white border border-[#e7eaf0] rounded-[10px] shadow-lg z-50 min-w-[120px] py-1">
                        {filterOptions.types.map((t) => (
                          <div
                            key={t}
                            className={`px-3 py-1.5 text-[13px] cursor-pointer hover:bg-[#f1f5f9] ${filterType === t ? 'text-[#1677ff] font-bold bg-[#eaf3ff]' : 'text-[#334155]'}`}
                            onClick={() => { setFilterType(t); setOpenDropdown(null); setCurrentPage(1); }}
                          >
                            {t}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tag Filter */}
                  <div className="relative">
                    <div
                      className={`h-8 border rounded-[10px] bg-white flex items-center px-2.5 text-[13px] font-semibold cursor-pointer select-none min-w-[90px] gap-1.5 ${openDropdown === 'tag' ? 'border-[#1677ff] ring-1 ring-[#1677ff]/20' : 'border-[#e7eaf0]'} ${filterTag !== '全部' ? 'text-[#1677ff]' : 'text-[#334155]'}`}
                      onClick={() => setOpenDropdown(openDropdown === 'tag' ? null : 'tag')}
                    >
                      <span className="text-[#6b7280] mr-1">标签</span>{filterTag === '全部' ? '请选择' : filterTag}
                      <ChevronDown className={`w-3.5 h-3.5 ml-auto transition-transform ${openDropdown === 'tag' ? 'rotate-180 text-[#1677ff]' : 'text-[#64748b]'}`} />
                    </div>
                    {openDropdown === 'tag' && (
                      <div className="absolute top-[calc(100%+4px)] left-0 bg-white border border-[#e7eaf0] rounded-[10px] shadow-lg z-50 min-w-[120px] max-h-[240px] overflow-y-auto py-1">
                        {filterOptions.tags.length > 1 ? filterOptions.tags.map((t) => (
                          <div
                            key={t}
                            className={`px-3 py-1.5 text-[13px] cursor-pointer hover:bg-[#f1f5f9] ${filterTag === t ? 'text-[#1677ff] font-bold bg-[#eaf3ff]' : 'text-[#334155]'}`}
                            onClick={() => { setFilterTag(t); setOpenDropdown(null); setCurrentPage(1); }}
                          >
                            {t === '全部' ? '全部' : t}
                          </div>
                        )) : (
                          <div className="px-3 py-1.5 text-[13px] text-[#9ca3af]">暂无标签数据</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Level Filter */}
                  <div className="relative">
                    <div
                      className={`h-8 border rounded-[10px] bg-white flex items-center px-2.5 text-[13px] font-semibold cursor-pointer select-none min-w-[90px] gap-1.5 ${openDropdown === 'level' ? 'border-[#1677ff] ring-1 ring-[#1677ff]/20' : 'border-[#e7eaf0]'} ${filterLevel !== '全部' ? 'text-[#1677ff]' : 'text-[#334155]'}`}
                      onClick={() => setOpenDropdown(openDropdown === 'level' ? null : 'level')}
                    >
                      <span className="text-[#6b7280] mr-1">层级</span>{LEVEL_LABELS[filterLevel] || filterLevel}
                      <ChevronDown className={`w-3.5 h-3.5 ml-auto transition-transform ${openDropdown === 'level' ? 'rotate-180 text-[#1677ff]' : 'text-[#64748b]'}`} />
                    </div>
                    {openDropdown === 'level' && (
                      <div className="absolute top-[calc(100%+4px)] left-0 bg-white border border-[#e7eaf0] rounded-[10px] shadow-lg z-50 min-w-[130px] py-1">
                        {filterOptions.levels.map((l) => (
                          <div
                            key={l}
                            className={`px-3 py-1.5 text-[13px] cursor-pointer hover:bg-[#f1f5f9] ${filterLevel === l ? 'text-[#1677ff] font-bold bg-[#eaf3ff]' : 'text-[#334155]'}`}
                            onClick={() => { setFilterLevel(l); setOpenDropdown(null); setCurrentPage(1); }}
                          >
                            {LEVEL_LABELS[l] || l}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    className="h-8 px-[12px] bg-[#f8fafc] border border-[#e7eaf0] rounded-[10px] font-bold text-[#334155] text-[12px] hover:bg-[#f1f5f9]"
                    onClick={handleClearFilters}
                  >
                    清空
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-[#e7eaf0] rounded-xl overflow-hidden">
              <div className="flex justify-between items-center px-3.5 py-2.5 border-b border-[#f0f2f6]">
                <div className="text-[12px] text-[#6b7280] font-semibold">
                  共 {filteredPrinciples.length} 条
                  {selectedIds.size > 0 && (
                    <span className="ml-2 text-[#1677ff]">已选择 {selectedIds.size} 条</span>
                  )}
                </div>
                <button
                  onClick={() => setBatchModalOpen(true)}
                  disabled={selectedIds.size === 0}
                  className={`h-8 px-[12px] border rounded-[10px] flex items-center gap-1.5 font-bold text-[12px] transition-all ${
                    selectedIds.size === 0
                      ? 'border-[#e7eaf0] bg-white text-[#9ca3af] cursor-not-allowed'
                      : 'border-[#1677ff] bg-[#1677ff] text-white hover:bg-[#1668dc]'
                  }`}
                >
                  批量操作 <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-10">
                      <div
                        className={`w-4 h-4 border rounded cursor-pointer ${
                          selectedIds.size === paginatedPrinciples.length && paginatedPrinciples.length > 0
                            ? 'bg-[#1677ff] border-[#1677ff]'
                            : 'border-[#cbd5e1]'
                        }`}
                        onClick={handleToggleSelectAll}
                      >
                        {selectedIds.size === paginatedPrinciples.length && paginatedPrinciples.length > 0 && (
                          <svg className="w-full h-full text-white" viewBox="0 0 16 16" fill="none">
                            <path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                    </th>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-[74px]">优先级</th>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6]">原则</th>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-[120px]">适用层级</th>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-[220px]">适用范围</th>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-[76px]">状态</th>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-[112px]">更新时间</th>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-[104px]">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="text-center py-12 text-[#9ca3af]">加载中…</td></tr>
                  ) : paginatedPrinciples.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-[#9ca3af]">暂无原则</td></tr>
                  ) : (
                  paginatedPrinciples.map((principle) => {
                    const levelStyle = LEVEL_COLORS[principle.level] || LEVEL_COLORS.global;
                    const priorityClass = getPriorityClass(principle.priority);
                    const priorityStyle = PRIORITY_COLORS[priorityClass];
                    return (
                      <tr key={principle.id} className="hover:bg-[#fbfdff]">
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <div
                            className={`w-4 h-4 border rounded cursor-pointer ${
                              selectedIds.has(principle.id)
                                ? 'bg-[#1677ff] border-[#1677ff]'
                                : 'border-[#cbd5e1]'
                            }`}
                            onClick={() => handleToggleSelect(principle.id)}
                          >
                            {selectedIds.has(principle.id) && (
                              <svg className="w-full h-full text-white" viewBox="0 0 16 16" fill="none">
                                <path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <span
                            className="inline-flex min-w-[34px] h-7 rounded-lg items-center justify-center font-extrabold text-[13px]"
                            style={{ backgroundColor: priorityStyle.bg, color: priorityStyle.text }}
                          >
                            {principle.priority}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <div
                            className="font-extrabold text-[#172033] mb-1 max-w-[330px] truncate cursor-pointer hover:text-[#1677ff] hover:underline hover:underline-offset-1"
                            onClick={() => handleOpenDetail(principle)}
                          >{principle.title}</div>
                          <div className="text-[12px] text-[#64748b] max-w-[330px] truncate mb-1.5">{principle.summary}</div>
                          <div className="flex gap-1.5 flex-wrap">
                            {principle.tags.map((tag, i) => (
                              <span
                                key={i}
                                className={`text-[11px] px-[7px] leading-[18px] rounded-full font-bold ${i === 0 ? 'bg-[#eaf3ff] text-[#1677ff]' : 'bg-[#f1f5f9] text-[#475569]'}`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <span
                            className="inline-flex h-[24px] min-w-[72px] px-[8px] items-center justify-center rounded-[7px] font-extrabold text-[12px]"
                            style={{ backgroundColor: levelStyle.bg, color: levelStyle.text, whiteSpace: 'nowrap', lineHeight: 1 }}
                          >
                            {principle.level === 'global' ? '全局原则' : principle.level === 'business' ? '业务域原则' : principle.level === 'endpoint' ? '端类型原则' : '项目原则'}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <div className="flex flex-col gap-[5px] text-[12px] text-[#475569] min-w-0">
                            <div className="flex items-center gap-1.5 truncate">
                              <Globe2 className="w-3 h-3 flex-shrink-0" />
                              {principle.scope.project} · {principle.scope.businessDomain}
                            </div>
                            <div className="flex items-center gap-1.5 truncate">
                              <MonitorSmartphone className="w-3 h-3 flex-shrink-0" />
                              {principle.scope.endpoint} · {principle.scope.role}
                            </div>
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <span
                            className={`inline-flex h-[24px] min-w-[56px] px-[9px] items-center justify-center rounded-[7px] font-extrabold text-[12px] ${principle.status === 'active' ? 'bg-[#e9f8ef] text-[#16a34a]' : principle.status === 'inactive' ? 'bg-[#f1f5f9] text-[#64748b]' : 'bg-[#fff4df] text-[#f59e0b]'}`}
                            style={{ lineHeight: 1 }}
                          >
                            {principle.status === 'active' ? '启用中' : principle.status === 'inactive' ? '已停用' : '草稿'}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6] text-[12px] text-[#475569]">
                          {principle.updatedAt}
                        </td>
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <div className="flex gap-[8px]">
                            <button
                              onClick={() => handleView(principle)}
                              className="w-[28px] h-[28px] border border-transparent rounded-[8px] flex items-center justify-center text-[#64748b] hover:border-[#e7eaf0] hover:bg-[#f8fafc]"
                              title="查看"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              className="w-[28px] h-[28px] border border-transparent rounded-[8px] flex items-center justify-center text-[#64748b] hover:border-[#e7eaf0] hover:bg-[#f8fafc]"
                              title="编辑"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(principle)}
                              className={`w-[28px] h-[28px] border border-transparent rounded-[8px] flex items-center justify-center hover:border-[#e7eaf0] hover:bg-[#f8fafc] ${principle.status === 'active' ? 'text-[#f59e0b]' : 'text-[#16a34a]'}`}
                              title={principle.status === 'active' ? '停用' : '启用'}
                            >
                              <PowerOff className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }))}
                </tbody>
              </table>

              <div className="h-11 flex items-center justify-center gap-[8px] text-[12px] text-[#6b7280]">
                <span className="mx-2">20 条/页</span>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let page: number;
                  if (totalPages <= 7) {
                    page = i + 1;
                  } else if (currentPage <= 4) {
                    page = i + 1;
                  } else if (currentPage >= totalPages - 3) {
                    page = totalPages - 6 + i;
                  } else {
                    page = currentPage - 3 + i;
                  }
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-[30px] h-[30px] border rounded-lg flex items-center justify-center font-bold ${currentPage === page ? 'bg-[#1677ff] text-white border-[#1677ff]' : 'bg-white border-[#e7eaf0] hover:bg-[#f8fafc]'}`}
                    >
                      {page}
                    </button>
                  );
                })}
                {totalPages > 7 && <span>...</span>}
                {totalPages > 7 && (
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    className="w-[30px] h-[30px] border border-[#e7eaf0] rounded-lg flex items-center justify-center bg-white hover:bg-[#f8fafc]"
                  >
                    {totalPages}
                  </button>
                )}
              </div>
            </div>
            </>
            )}
          </div>
        </main>
      </div>

      {/* Drawer Backdrop */}
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-[rgba(15,23,42,.14)] z-40"
          onClick={handleCloseDrawer}
        />
      )}

      <aside
        className={`fixed top-0 right-0 bottom-0 w-[47%] min-w-[560px] bg-white z-50 shadow-[0_18px_45px_rgba(15,23,42,.1)] flex flex-col transition-transform duration-300 ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {selectedPrinciple && (
          <>
            <div className="p-5 pb-3 border-b border-[#f0f2f6]">
              <div className="flex justify-between gap-[16px]">
                <div>
                  <h2 className="text-[22px] font-extrabold mb-2" style={{ fontWeight: 800 }}>{selectedPrinciple.title}</h2>
                  <div className="flex flex-wrap gap-[8px] items-center text-[12px] text-[#6b7280]">
                    <span className={`inline-flex h-6 px-[8px] items-center rounded-lg font-extrabold text-[12px] ${selectedPrinciple.status === 'active' ? 'bg-[#e9f8ef] text-[#16a34a]' : selectedPrinciple.status === 'inactive' ? 'bg-[#f1f5f9] text-[#64748b]' : 'bg-[#fff4df] text-[#f59e0b]'}`}>
                      {selectedPrinciple.status === 'active' ? '启用中' : selectedPrinciple.status === 'inactive' ? '已停用' : '草稿'}
                    </span>
                    <span className="text-[12px] px-1.5 py-0.5 rounded bg-[#f1f5f9] text-[#475569] font-bold">v{selectedPrinciple.version}</span>
                    <span>创建于 {selectedPrinciple.createdAt}</span>
                    <span>更新于 {selectedPrinciple.updatedAt}</span>
                    <span className="text-amber-500"><Star className="w-3 h-3 inline fill-amber-500" /></span>
                  </div>
                </div>
                <button
                  onClick={handleCloseDrawer}
                  className="w-8 h-8 border border-[#e7eaf0] rounded-lg flex items-center justify-center hover:bg-[#f8fafc]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-[20px] pt-3 overflow-auto">
                <span className="text-[13px] text-[#64748b] pb-2 border-b-2 border-[#1677ff] text-[#1677ff] whitespace-nowrap" style={{ fontWeight: 800 }}>基本信息</span>
                <span className="text-[13px] text-[#64748b] pb-2 whitespace-nowrap" style={{ fontWeight: 800 }}>适用范围</span>
                <span className="text-[13px] text-[#64748b] pb-2 whitespace-nowrap" style={{ fontWeight: 800 }}>适用条件</span>
                <span className="text-[13px] text-[#64748b] pb-2 whitespace-nowrap" style={{ fontWeight: 800 }}>评审问题</span>
                <span className="text-[13px] text-[#64748b] pb-2 whitespace-nowrap" style={{ fontWeight: 800 }}>正反例</span>
                <span className="text-[13px] text-[#64748b] pb-2 whitespace-nowrap" style={{ fontWeight: 800 }}>引用记录</span>
                <span className="text-[13px] text-[#64748b] pb-2 whitespace-nowrap" style={{ fontWeight: 800 }}>版本历史</span>
              </div>
            </div>

            <div className="p-5 overflow-auto flex-1">
              <div className="mb-4">
                <h3 className="mb-2" style={{ fontWeight: 850 }}>原则内容</h3>
                <div className="text-[#334155] leading-7 bg-[#fbfcfe] border border-[#f0f2f6] rounded-xl p-4">
                  {selectedPrinciple.content}
                </div>
              </div>

              <div className="mb-4">
                <h3 className="mb-2" style={{ fontWeight: 850 }}>适用范围</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="border border-[#f0f2f6] rounded-lg p-2.5 bg-[#fbfcfe]">
                    <div className="text-[12px] text-[#6b7280] mb-1.5">项目</div>
                    <div className="font-extrabold">{selectedPrinciple.scope.project}</div>
                  </div>
                  <div className="border border-[#f0f2f6] rounded-lg p-2.5 bg-[#fbfcfe]">
                    <div className="text-[12px] text-[#6b7280] mb-1">业务域</div>
                    <div className="font-extrabold">{selectedPrinciple.scope.businessDomain}</div>
                  </div>
                  <div className="border border-[#f0f2f6] rounded-lg p-2.5 bg-[#fbfcfe]">
                    <div className="text-[12px] text-[#6b7280] mb-1">端类型</div>
                    <div className="font-extrabold">{selectedPrinciple.scope.endpoint}</div>
                  </div>
                  <div className="border border-[#f0f2f6] rounded-lg p-2.5 bg-[#fbfcfe]">
                    <div className="text-[12px] text-[#6b7280] mb-1">角色</div>
                    <div className="font-extrabold">{selectedPrinciple.scope.role}</div>
                  </div>
                  <div className="border border-[#f0f2f6] rounded-lg p-2.5 bg-[#fbfcfe]">
                    <div className="text-[12px] text-[#6b7280] mb-1">评审维度</div>
                    <div className="font-extrabold">{selectedPrinciple.scope.reviewDimension}</div>
                  </div>
                  <div className="border border-[#f0f2f6] rounded-lg p-2.5 bg-[#fbfcfe]">
                    <div className="text-[12px] text-[#6b7280] mb-1">优先级</div>
                    <div className="font-extrabold">{selectedPrinciple.priority}</div>
                  </div>
                </div>
              </div>

              {selectedPrinciple.conditions.length > 0 && (
                <div className="mb-4">
                  <h3 className="mb-2" style={{ fontWeight: 850 }}>适用条件</h3>
                  <div className="flex flex-col gap-1.5">
                    {selectedPrinciple.conditions.map((condition, i) => (
                      <div key={i} className="border border-[#f0f2f6] rounded-lg p-2 text-[#334155] bg-white">
                        {condition}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedPrinciple.questions.length > 0 && (
                <div className="mb-4">
                  <h3 className="mb-2" style={{ fontWeight: 850 }}>评审问题</h3>
                  <div className="flex flex-col gap-1.5">
                    {selectedPrinciple.questions.map((question, i) => (
                      <div key={i} className="border border-[#f0f2f6] rounded-lg p-2 text-[#334155] bg-white">
                        {question}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[#f0f2f6] p-3 flex justify-between items-center">
              <div className="text-[12px] text-[#64748b]">本次详情为全局浮层，不常驻占用列表空间。</div>
              <div className="flex gap-[8px]">
                <button
                  className="h-8 px-[12px] bg-[#1677ff] text-white rounded-lg font-bold text-[12px] hover:bg-[#1668dc]"
                  onClick={() => {
                    // Map selectedPrinciple (mock) to Principle type for the form
                    const p = selectedPrinciple as any;
                    setEditingPrinciple({
                      id: p.id,
                      title: p.title,
                      content: p.content,
                      applicable_modules: [],
                      applicable_scenarios: [],
                      positive_examples: [],
                      negative_examples: [],
                      priority: p.priority,
                      status: p.status as any,
                      version: parseFloat(p.version) || 1,
                      created_at: p.createdAt,
                      updated_at: p.updatedAt,
                      level: p.level as any,
                      scope: p.scope as any,
                      tags: p.tags,
                      review_questions: p.questions,
                      conditions: Array.isArray(p.conditions) ? p.conditions.join('\n') : (p.conditions || ''),
                    });
                    setFormModalOpen(true);
                  }}
                >
                  编辑
                </button>
                <button className="h-8 px-[12px] border border-[#e7eaf0] bg-white rounded-lg font-bold text-[12px] text-[#334155] hover:bg-[#f8fafc]">
                  停用
                </button>
                <button className="h-8 px-[12px] border border-[#e7eaf0] bg-white rounded-lg font-bold text-[12px] text-[#334155] hover:bg-[#f8fafc] flex items-center gap-[4px]">
                  更多操作 <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </aside>

      {/* 候选原则审核弹窗 */}
      <PrincipleReviewModal
        open={reviewOpen}
        principle={reviewTarget}
        onApprove={async (id, notes) => {
          await approveCandidate(id, notes);
          fetchCandidates();
        }}
        onReject={async (id, reason) => {
          await rejectCandidate(id, reason);
          fetchCandidates();
        }}
        onClose={() => { setReviewOpen(false); setReviewTarget(null); }}
      />

      <PrincipleFormModal
        open={formModalOpen}
        editingId={editingPrinciple?.id ?? null}
        initialData={editingPrinciple}
        onClose={() => { setFormModalOpen(false); setEditingPrinciple(null); }}
        onSubmit={handleFormSubmit}
      />

      <PrincipleDetailModal
        open={detailModalOpen}
        principle={viewingPrinciple}
        onClose={() => { setDetailModalOpen(false); setViewingPrinciple(null); }}
        onEdit={handleDetailEdit}
      />

      <BatchProjectModal
        open={batchModalOpen}
        selectedCount={selectedIds.size}
        onClose={() => setBatchModalOpen(false)}
        onConfirm={handleBatchProjectUpdate}
      />
    </div>
  );
}
