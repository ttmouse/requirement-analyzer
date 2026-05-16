'use client';

import { Link, useLocation } from 'react-router-dom';
import {
  Upload,
  FileText,
  Layers,
  Workflow,
  Users,
  MonitorSmartphone,
  BarChart3,
  Settings,
  History,
} from 'lucide-react';

interface SidebarProps {
  onOpenSettings: () => void;
}

const navItems = [
  { path: '/analyze', label: '上传分析', icon: Upload },
  { path: '/principles', label: '原则管理', icon: Layers },
];

const ruleSystemItems = [
  { path: '/principle-relations', label: '原则关系', icon: Workflow },
  { path: '/projects', label: '项目管理', icon: FileText },
  { path: '/business-domains', label: '业务域管理', icon: Layers },
  { path: '/roles', label: '角色管理', icon: Users },
  { path: '/endpoints', label: '端类型管理', icon: MonitorSmartphone },
  { path: '/review-dimensions', label: '评审维度管理', icon: BarChart3 },
];

export default function Sidebar({ onOpenSettings }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const renderNavItem = ({ path, label, icon: Icon }: typeof navItems[0]) => {
    const active = isActive(path);
    return (
      <Link
        key={path}
        to={path}
        className={`h-10 flex items-center gap-3 px-3 rounded-xl font-medium transition-colors ${
          active
            ? 'bg-[#eaf3ff] text-[#1677ff] font-bold'
            : 'text-[#475569] hover:bg-[#f1f5f9]'
        }`}
      >
        <Icon className="w-4 h-4" />
        {label}
      </Link>
    );
  };

  return (
    <aside className="w-[236px] bg-white border-r border-[#e7eaf0] p-5 fixed inset-y-0 left-0 z-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e7f0ff] to-[#f3f7ff] flex items-center justify-center text-[#1677ff]">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <div className="text-lg font-extrabold">诉求分析 AI</div>
          <div className="text-xs text-[#6b7280] mt-0.5">原始诉求 → 真实需求</div>
        </div>
      </div>

      <div className="mt-6">
        <div className="space-y-1">
          {navItems.map(renderNavItem)}
        </div>
      </div>

      <div className="h-px bg-[#f0f2f6] my-5" />

      <div>
        <div className="text-xs text-[#9ca3af] px-3 pb-2">规则系统</div>
        <div className="space-y-1">
          {ruleSystemItems.map(renderNavItem)}
        </div>
      </div>

      <div className="h-px bg-[#f0f2f6] my-5" />

      <div>
        <div className="text-xs text-[#9ca3af] px-3 pb-2">系统配置</div>
        <div className="space-y-1">
          <Link
            to="/system-config"
            className={`h-10 flex items-center gap-3 px-3 rounded-xl font-medium transition-colors ${
              isActive('/system-config')
                ? 'bg-[#eaf3ff] text-[#1677ff] font-bold'
                : 'text-[#475569] hover:bg-[#f1f5f9]'
            }`}
          >
            <Settings className="w-4 h-4" />
            系统配置
          </Link>
          <Link
            to="/prompt-versions"
            className={`h-10 flex items-center gap-3 px-3 rounded-xl font-medium transition-colors ${
              isActive('/prompt-versions')
                ? 'bg-[#eaf3ff] text-[#1677ff] font-bold'
                : 'text-[#475569] hover:bg-[#f1f5f9]'
            }`}
          >
            <FileText className="w-4 h-4" />
            Prompt 版本
          </Link>
          <Link
            to="/operation-logs"
            className={`h-10 flex items-center gap-3 px-3 rounded-xl font-medium transition-colors ${
              isActive('/operation-logs')
                ? 'bg-[#eaf3ff] text-[#1677ff] font-bold'
                : 'text-[#475569] hover:bg-[#f1f5f9]'
            }`}
          >
            <History className="w-4 h-4" />
            操作日志
          </Link>
        </div>
      </div>

      {/* Settings button - opens dialog, not a page */}
      <div className="mt-auto pt-5">
        <button
          className="h-10 w-full flex items-center gap-3 px-3 text-[#475569] rounded-xl font-medium hover:bg-[#f1f5f9] transition-colors"
          onClick={onOpenSettings}
        >
          <Settings className="w-4 h-4" />
          设置
        </button>
      </div>
    </aside>
  );
}
