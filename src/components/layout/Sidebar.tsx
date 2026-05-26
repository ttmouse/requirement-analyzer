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
  Construction,
  LucideIcon,
} from 'lucide-react';
import { AppIcon } from '../ui/icon';

interface SidebarProps {
  onOpenSettings: () => void;
}

interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  disabled?: boolean;
}

const navItems: NavItem[] = [
  { path: '/analyze', label: '上传分析', icon: Upload },
  { path: '/principles', label: '原则管理', icon: Layers },
];

const ruleSystemItems: NavItem[] = [
  { path: '/eval', label: 'Eval 评测', icon: BarChart3 },
  { path: '/principle-relations', label: '原则关系', icon: Workflow, disabled: true },
  { path: '/projects', label: '项目管理', icon: FileText, disabled: true },
  { path: '/business-domains', label: '业务域管理', icon: Layers, disabled: true },
  { path: '/roles', label: '角色管理', icon: Users, disabled: true },
  { path: '/endpoints', label: '端类型管理', icon: MonitorSmartphone, disabled: true },
  { path: '/review-dimensions', label: '评审维度管理', icon: BarChart3, disabled: true },
];

const systemConfigItems: NavItem[] = [
  { path: '/system-config', label: '系统配置', icon: Settings, disabled: true },
  { path: '/prompt-versions', label: 'Prompt 版本', icon: FileText, disabled: true },
  { path: '/operation-logs', label: '操作日志', icon: History, disabled: true },
];

export default function Sidebar({ onOpenSettings }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const renderNavItem = ({ path, label, icon: Icon, disabled }: NavItem) => {
    const active = isActive(path);

    if (disabled) {
      return (
        <div
          key={path}
          className="h-10 flex items-center gap-[12px] px-[12px] rounded-xl font-medium cursor-not-allowed opacity-45 select-none"
          title="即将上线，敬请期待"
        >
          <AppIcon icon={Icon} className="w-[15px] h-[15px]" />
          {label}
          <Construction className="w-3 h-3 ml-auto text-amber-500" />
        </div>
      );
    }

    return (
      <Link
        key={path}
        to={path}
        className={`h-10 flex items-center gap-[12px] px-[12px] rounded-xl font-medium transition-colors ${
          active
            ? 'bg-[#eaf3ff] text-[#1677ff] font-bold'
            : 'text-[#475569] hover:bg-[#f1f5f9]'
        }`}
      >
        <AppIcon icon={Icon} className="w-[15px] h-[15px]" />
        {label}
      </Link>
    );
  };

  return (
    <aside className="w-[236px] bg-white border-r border-[#e7eaf0] p-5 fixed inset-y-0 left-0 z-10">
      <div className="flex items-center gap-[12px] mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e7f0ff] to-[#f3f7ff] flex items-center justify-center text-[#1677ff]">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[18px] font-extrabold">诉求分析 AI</div>
          <div className="text-[12px] text-[#6b7280] mt-0.5">原始诉求 → 真实需求</div>
        </div>
      </div>

      <div className="mt-6">
        <div className="space-y-1">
          {navItems.map(renderNavItem)}
        </div>
      </div>

      <div className="h-px bg-[#f0f2f6] my-5" />

      <div>
        <div className="text-[12px] text-[#9ca3af] px-[12px] pb-2">规则系统</div>
        <div className="space-y-1">
          {ruleSystemItems.map(renderNavItem)}
        </div>
      </div>

      <div className="h-px bg-[#f0f2f6] my-5" />

      <div>
        <div className="text-[12px] text-[#9ca3af] px-[12px] pb-2">系统配置</div>
        <div className="space-y-1">
          {systemConfigItems.map(renderNavItem)}
        </div>
      </div>

      {/* Settings button - opens dialog, not a page */}
      <div className="mt-auto pt-5">
        <button
          className="h-10 w-full flex items-center gap-[12px] px-[12px] text-[#475569] rounded-xl font-medium hover:bg-[#f1f5f9] transition-colors"
          onClick={onOpenSettings}
        >
          <AppIcon icon={Settings} className="w-[15px] h-[15px]" />
          设置
        </button>
      </div>
    </aside>
  );
}
