import React from 'react';
import { useAppStore } from '@/stores/appStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function ResultsTable() {
  const { items, filters, uploadStatus, setSelectedItemId } = useAppStore();

  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      if (filters.requestType && filters.requestType !== '全部') {
        if (item.analysis?.request_type !== filters.requestType) return false;
      }
      if (filters.isRealRequirement && filters.isRealRequirement !== '全部') {
        if (item.analysis?.is_real_requirement !== filters.isRealRequirement) return false;
      }
      if (filters.businessModule && filters.businessModule !== '全部') {
        if (item.analysis?.business_module !== filters.businessModule) return false;
      }
      if (filters.priority && filters.priority !== '全部') {
        if (item.analysis?.priority !== filters.priority) return false;
      }
      if (filters.handlingSuggestion && filters.handlingSuggestion !== '全部') {
        if (item.analysis?.handling_suggestion !== filters.handlingSuggestion) return false;
      }
      return true;
    });
  }, [items, filters]);

  if (uploadStatus !== 'completed' && uploadStatus !== 'analyzing') {
    return null;
  }

  const getPriorityVariant = (priority?: string) => {
    switch (priority) {
      case 'P0': return 'destructive';
      case 'P1': return 'warning';
      case 'P2': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="rounded-2xl border bg-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider">ID</th>
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider">摘要</th>
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider">诉求类型</th>
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider">真需求</th>
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider">真实问题</th>
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider">优先级</th>
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider">处理建议</th>
              <th className="px-[16px] py-3.5 text-left font-medium text-muted-foreground text-[12px] uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredItems.map((item) => (
              <tr
                key={item.id}
                className="group hover:bg-muted/20 transition-colors duration-150"
              >
                <td className="px-[16px] py-3.5 font-mono text-[12px] text-muted-foreground">{item.id}</td>
                <td className="px-[16px] py-3.5 max-w-[180px]">
                  <span className="text-[14px] truncate block" title={item.analysis?.summary}>
                    {item.analysis?.summary || item.originalRequest.slice(0, 25) + '...'}
                  </span>
                </td>
                <td className="px-[16px] py-3.5">
                  <Badge
                    variant={item.analysis?.request_type === '方案式诉求' ? 'warning' : 'secondary'}
                    className="text-[12px]"
                  >
                    {item.analysis?.request_type || '-'}
                  </Badge>
                </td>
                <td className="px-[16px] py-3.5">
                  <Badge
                    variant={
                      item.analysis?.is_real_requirement === '是'
                        ? 'success'
                        : item.analysis?.is_real_requirement === '否'
                        ? 'destructive'
                        : 'outline'
                    }
                    className="text-[12px]"
                  >
                    {item.analysis?.is_real_requirement || '-'}
                  </Badge>
                </td>
                <td className="px-[16px] py-3.5 max-w-[160px]">
                  <span className="text-[14px] text-muted-foreground truncate block" title={item.analysis?.real_problem}>
                    {item.analysis?.real_problem || '-'}
                  </span>
                </td>
                <td className="px-[16px] py-3.5">
                  <Badge variant={getPriorityVariant(item.analysis?.priority)} className="text-[12px] font-mono">
                    {item.analysis?.priority || '-'}
                  </Badge>
                </td>
                <td className="px-[16px] py-3.5">
                  <Badge variant="outline" className="text-[12px]">
                    {item.analysis?.handling_suggestion || '-'}
                  </Badge>
                </td>
                <td className="px-[16px] py-3.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedItemId(item.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                  >
                    详情
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredItems.length === 0 && (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
              </svg>
            </div>
            <p className="text-[14px] text-muted-foreground">没有匹配的数据</p>
          </div>
        )}
      </div>

      <div className="border-t bg-muted/20 px-[16px] py-[12px] text-[12px] text-muted-foreground flex items-center justify-between">
        <span>显示 {filteredItems.length} / {items.length} 条数据</span>
        <span className="font-mono">{Math.round((filteredItems.length / items.length) * 100)}% 匹配</span>
      </div>
    </div>
  );
}