import React from 'react';
import { useAppStore } from '@/stores/appStore';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FieldOption {
  key: keyof import('@/types').FieldMapping;
  label: string;
  required?: boolean;
  options?: string[];
}

const fieldOptions: FieldOption[] = [
  { key: 'description_field', label: '原始诉求列 *', required: true },
  { key: 'title_field', label: '标题列' },
  { key: 'sourceColumn', label: '来源列' },
  { key: 'customerColumn', label: '客户名称列' },
  { key: 'roleColumn', label: '用户角色列' },
  { key: 'module_field', label: '业务模块列' },
  { key: 'status_field', label: '状态列' },
  { key: 'priority_field', label: '优先级列' },
  { key: 'owner_field', label: '负责人列' },
  { key: 'created_at_field', label: '创建时间列' },
  { key: 'url_field', label: '链接列' },
];

export function FieldMapper() {
  const { columnNames, fieldMapping, setFieldMapping } = useAppStore();

  if (columnNames.length === 0) return null;

  const autoDetect = () => {
    const suggestions: Partial<import('@/types').FieldMapping> = {};

    const findMatch = (targets: string[]) => {
      for (const t of targets) {
        const found = columnNames.find(
          (c) => c.toLowerCase().includes(t.toLowerCase())
        );
        if (found) return found;
      }
      return '';
    };

    suggestions.description_field =
      findMatch([
        'description',
        '描述',
        '诉求',
        '原始诉求',
        '需求',
        '用户反馈',
        '反馈内容',
        '内容',
      ]) || columnNames[0];

    suggestions.title_field = findMatch(['title', '标题', '主题', '名称', 'name']);
    suggestions.module_field = findMatch([
      'module',
      '模块',
      '业务模块',
      '所属模块',
      'category',
      '分类',
    ]);
    suggestions.status_field = findMatch(['status', '状态', '进度']);
    suggestions.priority_field = findMatch([
      'priority',
      '优先级',
      '重要程度',
      '紧急程度',
    ]);
    suggestions.owner_field = findMatch(['owner', '负责人', 'assignee', '处理人']);
    suggestions.created_at_field = findMatch([
      'created',
      '创建时间',
      '创建日期',
      'date',
      '时间',
    ]);
    suggestions.url_field = findMatch(['url', '链接', 'link', '地址', 'uri']);
    suggestions.sourceColumn = findMatch(['source', '来源']);
    suggestions.customerColumn = findMatch(['customer', '客户', '客户名称']);
    suggestions.roleColumn = findMatch(['role', '角色', '用户角色']);

    return suggestions;
  };

  React.useEffect(() => {
    if (!fieldMapping.description_field) {
      const detected = autoDetect();
      setFieldMapping(detected);
    }
  }, [columnNames]);

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">字段映射</h3>
        <button
          onClick={() => {
            const detected = autoDetect();
            setFieldMapping(detected);
          }}
          className="text-[14px] text-muted-foreground hover:text-foreground transition-colors"
        >
          自动检测
        </button>
      </div>

      <div className="grid gap-[16px] md:grid-cols-2 lg:grid-cols-3">
        {fieldOptions.map((option) => (
          <div key={option.key} className="space-y-2">
            <Label>
              {option.label}
              {option.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Select
              value={fieldMapping[option.key] || '__none__'}
              onValueChange={(v) =>
                setFieldMapping({ [option.key]: v === '__none__' ? undefined : v })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="选择列" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">不映射</SelectItem>
                {columnNames.map((col) => (
                  <SelectItem key={col} value={col}>
                    {col}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
    </div>
  );
}
