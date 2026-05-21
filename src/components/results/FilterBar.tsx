import React from 'react';
import { useAppStore } from '@/stores/appStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { RequestType, YesNoUncertain, Priority, HandlingSuggestion } from '@/types';
import { SlidersHorizontal, X } from 'lucide-react';

const requestTypes: RequestType[] = [
  '真实需求', '方案式诉求', '问题反馈', '使用疑问',
  '培训问题', '运营问题', '个例问题', '重复需求',
  '情绪抱怨', '信息不足', '其他',
];

const yesNoOptions: YesNoUncertain[] = ['是', '否', '不确定'];
const priorityOptions: Priority[] = ['P0', 'P1', 'P2', 'P3', '暂不处理'];
const handlingOptions: HandlingSuggestion[] = [
  '进入需求池', '需要追问', '合并到已有需求',
  '转运营处理', '转培训处理', '转客服处理',
  '暂不处理', '记录观察', '需要产品评审',
];

export function FilterBar() {
  const { filters, setFilters, items } = useAppStore();

  const businessModules = React.useMemo(() => {
    const modules = new Set<string>();
    items.forEach((item) => {
      if (item.analysis?.business_module && item.analysis.business_module !== '待确认') {
        modules.add(item.analysis.business_module);
      }
    });
    return Array.from(modules).sort();
  }, [items]);

  const activeFiltersCount = React.useMemo(() => {
    let count = 0;
    if (filters.requestType && filters.requestType !== '全部') count++;
    if (filters.isRealRequirement && filters.isRealRequirement !== '全部') count++;
    if (filters.businessModule && filters.businessModule !== '全部') count++;
    if (filters.priority && filters.priority !== '全部') count++;
    if (filters.handlingSuggestion && filters.handlingSuggestion !== '全部') count++;
    return count;
  }, [filters]);

  const clearFilters = () => {
    setFilters({
      requestType: '全部',
      isRealRequirement: '全部',
      businessModule: '全部',
      priority: '全部',
      handlingSuggestion: '全部',
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-[12px] rounded-2xl border bg-card/50 backdrop-blur-sm p-4">
      <div className="flex items-center gap-[8px] text-[14px] font-medium text-muted-foreground">
        <SlidersHorizontal className="h-4 w-4" />
        <span>筛选</span>
        {activeFiltersCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[12px] font-semibold">
            {activeFiltersCount}
          </span>
        )}
      </div>

      <div className="h-4 w-px bg-border mx-1" />

      <Select
        value={filters.requestType}
        onValueChange={(v) => setFilters({ requestType: v as RequestType | '全部' })}
      >
        <SelectTrigger className="w-[130px] h-8 text-[12px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="全部">诉求类型</SelectItem>
          {requestTypes.map((t) => (
            <SelectItem key={t} value={t}>{t}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.isRealRequirement}
        onValueChange={(v) => setFilters({ isRealRequirement: v as YesNoUncertain | '全部' })}
      >
        <SelectTrigger className="w-[110px] h-8 text-[12px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="全部">真需求</SelectItem>
          {yesNoOptions.map((t) => (
            <SelectItem key={t} value={t}>{t}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.businessModule}
        onValueChange={(v) => setFilters({ businessModule: v })}
      >
        <SelectTrigger className="w-[140px] h-8 text-[12px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="全部">业务模块</SelectItem>
          {businessModules.map((m) => (
            <SelectItem key={m} value={m}>{m}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.priority}
        onValueChange={(v) => setFilters({ priority: v as Priority | '全部' })}
      >
        <SelectTrigger className="w-[100px] h-8 text-[12px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="全部">优先级</SelectItem>
          {priorityOptions.map((p) => (
            <SelectItem key={p} value={p}>{p}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.handlingSuggestion}
        onValueChange={(v) => setFilters({ handlingSuggestion: v as HandlingSuggestion | '全部' })}
      >
        <SelectTrigger className="w-[120px] h-8 text-[12px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="全部">处理建议</SelectItem>
          {handlingOptions.map((h) => (
            <SelectItem key={h} value={h}>{h}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {activeFiltersCount > 0 && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-[4px] px-2.5 py-[4px] rounded-lg text-[12px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ml-auto"
        >
          <X className="h-3 w-3" />
          清除
        </button>
      )}
    </div>
  );
}
