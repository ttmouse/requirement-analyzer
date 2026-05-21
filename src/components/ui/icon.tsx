import { type LucideIcon } from 'lucide-react';

/**
 * 统一图标组件 - 全局设置 strokeWidth=1.65
 * 设计稿规范：15px 图标尺寸 + 1.65 stroke-width
 */
interface AppIconProps {
  icon: LucideIcon;
  size?: number | string;
  className?: string;
  [key: string]: unknown;
}

export function AppIcon({ icon: Icon, ...props }: AppIconProps) {
  return <Icon strokeWidth={1.65} {...props} />;
}
