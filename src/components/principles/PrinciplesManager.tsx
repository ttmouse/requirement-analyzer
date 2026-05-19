'use client';

import { useState, useMemo } from 'react';
import {
  Search as SearchIcon,
  Upload,
  Download,
  Plus,
  FileText,
  CheckCircle2,
  Layers,
  SlidersHorizontal,
  ChevronDown,
  Eye,
  Edit3,
  MoreHorizontal,
  X,
  Star,
  Globe2,
  MonitorSmartphone,
  Users,
  Workflow,
  BarChart3,
  Settings,
  History,
  Construction,
} from 'lucide-react';
import { AppIcon } from '../ui/icon';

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

interface PrinciplesManagerProps {
  onOpenSettings?: () => void;
}

export default function PrinciplesManager({ onOpenSettings }: PrinciplesManagerProps) {
  const [selectedPrinciple, setSelectedPrinciple] = useState<typeof MOCK_PRINCIPLES[0] | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 20;

  const filteredPrinciples = useMemo(() => {
    if (!searchQuery) return MOCK_PRINCIPLES;
    const q = searchQuery.toLowerCase();
    return MOCK_PRINCIPLES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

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
        <aside className="w-[236px] bg-white border-r border-[#e7eaf0] px-[16px] py-[20px] fixed inset-y-0 left-0 z-10">
            <div className="flex items-center gap-[12px] mb-6">
              <div className="w-[34px] h-[34px] rounded-[11px] bg-gradient-to-br from-[#e7f0ff] to-[#f3f7ff] flex items-center justify-center text-[#1677ff]">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[18px] font-extrabold">诉求分析 AI</div>
                <div className="text-[12px] mt-0.5 text-[#6b7280]">原始诉求 → 真实需求</div>
              </div>
            </div>

            {/* 工作区 */}
            <div className="mb-5">
              <div className="text-[12px] text-[#9ca3af] px-2.5 pb-2 font-semibold">工作区</div>
              <div className="space-y-0.5">
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={FileText} className="w-[15px] h-[15px]" />工作台
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={Upload} className="w-[15px] h-[15px]" />诉求管理
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={SearchIcon} className="w-[15px] h-[15px]" />分析任务
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={CheckCircle2} className="w-[15px] h-[15px]" />分析结果
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={Download} className="w-[15px] h-[15px]" />导出记录
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
              </div>
            </div>

            <div className="h-px bg-[#f0f2f6] my-4" />

            {/* 规则系统 */}
            <div className="mb-5">
              <div className="text-[12px] text-[#9ca3af] px-2.5 pb-2 font-semibold">规则系统</div>
              <div className="space-y-0.5">
                <div className="h-10 flex items-center gap-2.5 px-2.5 bg-[#eaf3ff] text-[#1677ff] rounded-[10px] font-bold cursor-pointer">
                  <AppIcon icon={Layers} className="w-[15px] h-[15px]" />原则管理
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={Workflow} className="w-[15px] h-[15px]" />原则关系
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={FileText} className="w-[15px] h-[15px]" />项目管理
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={Layers} className="w-[15px] h-[15px]" />业务域管理
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={Users} className="w-[15px] h-[15px]" />角色管理
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={MonitorSmartphone} className="w-[15px] h-[15px]" />端类型管理
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={BarChart3} className="w-[15px] h-[15px]" />评审维度管理
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
              </div>
            </div>

            <div className="h-px bg-[#f0f2f6] my-4" />

            {/* 系统配置 */}
            <div>
              <div className="text-[12px] text-[#9ca3af] px-2.5 pb-2 font-semibold">系统配置</div>
              <div className="space-y-0.5">
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] hover:bg-[#f1f5f9] cursor-pointer" onClick={onOpenSettings}>
                  <AppIcon icon={Settings} className="w-[15px] h-[15px]" />模型配置
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={FileText} className="w-[15px] h-[15px]" />Prompt 版本
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
                <div className="h-10 flex items-center gap-2.5 px-2.5 text-[#475569] rounded-[10px] cursor-not-allowed opacity-45 select-none" title="即将上线">
                  <AppIcon icon={History} className="w-[15px] h-[15px]" />操作日志
                  <Construction className="w-3 h-3 ml-auto text-amber-500" />
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1 overflow-x-auto ml-[236px]">
          <header className="h-[76px] bg-white/88 backdrop-blur-[10px] border-b border-[#e7eaf0] flex items-center justify-between px-[28px] sticky top-0 z-20">
            <div>
              <h1 className="text-[22px] font-extrabold leading-tight">原则管理</h1>
              <p className="text-[13px] text-[#6b7280] mt-1 leading-tight">管理 AI 产品评审规则，支持全局原则与项目原则</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button className="h-[34px] px-[14px] border border-[#e7eaf0] bg-white rounded-[9px] flex items-center gap-[8px] font-bold text-[#334155] text-[14px] hover:bg-[#f8fafc]">
                <Upload className="w-[14px] h-[14px]" />
                导入原则
              </button>
              <button className="h-[34px] px-[14px] border border-[#e7eaf0] bg-white rounded-[9px] flex items-center gap-[8px] font-bold text-[#334155] text-[14px] hover:bg-[#f8fafc]">
                <Download className="w-[14px] h-[14px]" />
                导出
              </button>
              <button className="h-[34px] px-[14px] bg-[#1677ff] text-white rounded-[9px] flex items-center gap-[8px] font-bold text-[14px] hover:bg-[#1668dc]">
                <Plus className="w-[14px] h-[14px]" />
                新建原则
              </button>
            </div>
          </header>

          {/* ─── CONTENT ─── */}
          <div className="px-[28px] py-[16px] pb-[40px]">
            {/* Filter Panel */}
            <div className="bg-white border border-[#e7eaf0] rounded-[14px] mb-3 overflow-hidden">
              <div className="px-[16px] py-[12px]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="w-[280px] h-8 bg-white border border-[#e7eaf0] rounded-[10px] flex items-center gap-[8px] px-[12px]">
                    <SearchIcon className="w-3.5 h-3.5 text-[#9ca3af]" />
                    <input
                      type="text"
                      placeholder="搜索原则标题、内容、标签..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 border-0 outline-none text-[12px] text-[#111827] bg-transparent"
                    />
                  </div>
                  <div className="h-8 border border-[#e7eaf0] rounded-[10px] bg-white flex items-center justify-between px-2.5 text-[13px] font-semibold text-[#334155]">
                    <span className="text-[#6b7280] mr-1.5">状态</span>全部
                    <ChevronDown className="w-3.5 h-3.5 text-[#64748b]" />
                  </div>
                  <div className="h-8 border border-[#e7eaf0] rounded-[10px] bg-white flex items-center justify-between px-2.5 text-[13px] font-semibold text-[#334155]">
                    <span className="text-[#6b7280] mr-1.5">项目</span>全部
                    <ChevronDown className="w-3.5 h-3.5 text-[#64748b]" />
                  </div>
                  <div className="h-8 border border-[#e7eaf0] rounded-[10px] bg-white flex items-center justify-between px-2.5 text-[13px] font-semibold text-[#334155]">
                    <span className="text-[#6b7280] mr-1.5">原则类型</span>产品原则
                    <ChevronDown className="w-3.5 h-3.5 text-[#64748b]" />
                  </div>
                  <div className="h-8 border border-[#e7eaf0] rounded-[10px] bg-white flex items-center justify-between px-2.5 text-[13px] font-semibold text-[#334155]">
                    <span className="text-[#6b7280] mr-1.5">标签</span>请选择
                    <ChevronDown className="w-3.5 h-3.5 text-[#64748b]" />
                  </div>
                  <div className="h-8 border border-[#e7eaf0] rounded-[10px] bg-white flex items-center justify-between px-2.5 text-[13px] font-semibold text-[#334155]">
                    <span className="text-[#6b7280] mr-1.5">层级</span>全部
                    <ChevronDown className="w-3.5 h-3.5 text-[#64748b]" />
                  </div>
                  <button className="h-8 px-[12px] bg-[#f8fafc] border border-[#e7eaf0] rounded-[10px] font-bold text-[#334155] text-[12px] hover:bg-[#f1f5f9] flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </button>
                  <button className="h-8 px-[12px] bg-[#f8fafc] border border-[#e7eaf0] rounded-[10px] font-bold text-[#334155] text-[12px] hover:bg-[#f1f5f9]">
                    清空
                  </button>
                  <button className="h-8 px-[12px] bg-[#1677ff] text-white rounded-[10px] font-bold text-[12px] hover:bg-[#1668dc]">
                    筛选
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-[#e7eaf0] rounded-xl overflow-hidden">
              <div className="flex justify-between items-center px-3.5 py-2.5 border-b border-[#f0f2f6]">
                <div className="text-[12px] text-[#6b7280] font-semibold">共 {filteredPrinciples.length} 条</div>
                <button className="h-8 px-[12px] border border-[#e7eaf0] bg-white rounded-[10px] flex items-center gap-1.5 font-bold text-[#334155] text-[12px] hover:bg-[#f8fafc]">
                  批量操作 <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left text-[12px] text-[#6b7280] font-bold bg-[#fbfcfe] px-2.5 py-[12px] border-b border-[#f0f2f6] w-10">
                      <div className="w-4 h-4 border border-[#cbd5e1] rounded" />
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
                  {paginatedPrinciples.map((principle) => {
                    const levelStyle = LEVEL_COLORS[principle.level] || LEVEL_COLORS.global;
                    const priorityClass = getPriorityClass(principle.priority);
                    const priorityStyle = PRIORITY_COLORS[priorityClass];
                    return (
                      <tr key={principle.id} className="hover:bg-[#fbfdff]">
                        <td className="px-2.5 py-2.5 border-b border-[#f0f2f6]">
                          <div className="w-4 h-4 border border-[#cbd5e1] rounded cursor-pointer" />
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
                          <div className="font-extrabold text-[#172033] mb-1 max-w-[330px] truncate cursor-pointer hover:text-[#1677ff] hover:underline hover:underline-offset-1">{principle.title}</div>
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
                            className={`inline-flex h-[24px] min-w-[56px] px-[9px] items-center justify-center rounded-[7px] font-extrabold text-[12px] ${principle.status === 'active' ? 'bg-[#e9f8ef] text-[#16a34a]' : 'bg-[#fff4df] text-[#f59e0b]'}`}
                            style={{ lineHeight: 1 }}
                          >
                            {principle.status === 'active' ? '启用中' : '草稿'}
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
                              className="w-[28px] h-[28px] border border-transparent rounded-[8px] flex items-center justify-center text-[#64748b] hover:border-[#e7eaf0] hover:bg-[#f8fafc]"
                              title="更多"
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
                    <span className={`inline-flex h-6 px-[8px] items-center rounded-lg font-extrabold text-[12px] ${selectedPrinciple.status === 'active' ? 'bg-[#e9f8ef] text-[#16a34a]' : 'bg-[#fff4df] text-[#f59e0b]'}`}>
                      {selectedPrinciple.status === 'active' ? '启用中' : '草稿'}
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
                <button className="h-8 px-[12px] bg-[#1677ff] text-white rounded-lg font-bold text-[12px] hover:bg-[#1668dc]">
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
    </div>
  );
}
