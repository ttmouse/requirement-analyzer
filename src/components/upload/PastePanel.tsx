import { useState } from 'react';
import { useAppStore } from '@/stores/appStore';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { extractText } from '@/services/api';
import type { ExtractedItem } from '@/types';
import { FileText, Loader2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';

export function PastePanel() {
  const [pasteText, setPasteText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedItems, setExtractedItems] = useState<ExtractedItem[]>([]);
  const [extractMode, setExtractMode] = useState<'structured' | 'non-structured' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { items, setItems, addItems, config } = useAppStore();

  const handleExtract = async () => {
    if (!pasteText.trim()) return;

    setIsExtracting(true);
    setError(null);
    setExtractedItems([]);
    setExtractMode(null);

    try {
      const result = await extractText(pasteText, config);

      if (!result.success) {
        setError(result.error || '提取失败');
        return;
      }

      setExtractedItems(result.data || []);
      setExtractMode(result.mode || 'non-structured');
    } catch (err: any) {
      setError(err.message || '提取失败');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleAddToAnalysis = () => {
    if (extractedItems.length === 0) return;

    const newItems = extractedItems.map((item, index) => ({
      id: `paste-${Date.now()}-${index}`,
      raw: {
        title: item.title,
        description: item.description,
      } as any,
      originalRequest: item.description,
      analysis: null,
      status: 'pending' as const,
      sourceType: 'paste' as const,
      sourceText: item.source_text,
    }));

    if (items.length === 0) {
      setItems(newItems);
    } else {
      addItems(newItems);
    }

    setPasteText('');
    setExtractedItems([]);
    setExtractMode(null);
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div className="flex items-center gap-[8px]">
        <FileText className="h-5 w-5" />
        <h3 className="font-medium">粘贴诉求</h3>
      </div>

      <p className="text-[14px] text-muted-foreground">
        支持粘贴结构化格式（如：需求标题：xxx\n需求描述：xxx）或非结构化文本（聊天记录、会议纪要等）
      </p>

      <div className="space-y-2">
        <Label>粘贴内容</Label>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={`示例1（结构化）：\n需求标题：用户登录优化\n需求描述：希望支持手机号验证码登录\n\n示例2（非结构化）：\n客户：我们的销售反馈每次登录都要输入密码，很麻烦\n客服：好的，我记录一下\n客户：希望能像微信一样一键登录`}
          className="min-h-[200px] w-full rounded-md border border-input bg-background px-[12px] py-[8px] text-[14px] ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>

      <div className="flex gap-[8px]">
        <Button onClick={handleExtract} disabled={!pasteText.trim() || isExtracting}>
          {isExtracting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              提取中...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              AI 提取诉求
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-[8px] rounded-md bg-destructive/10 p-3 text-[14px] text-destructive">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {extractedItems.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[8px]">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-[14px] font-medium">
                识别到 {extractedItems.length} 条诉求
                {extractMode && (
                  <span className="ml-2 text-muted-foreground">
                    ({extractMode === 'structured' ? '结构化' : 'AI 抽取'})
                  </span>
                )}
              </span>
            </div>
            <Button size="sm" onClick={handleAddToAnalysis}>
              添加到分析
            </Button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {extractedItems.map((item, index) => (
              <div
                key={index}
                className="rounded-md border bg-background p-3 text-[14px]"
              >
                <div className="flex items-start justify-between gap-[8px]">
                  <div className="font-medium">{item.title}</div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      item.confidence === '高'
                        ? 'bg-green-100 text-green-700'
                        : item.confidence === '中'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {item.confidence}
                  </span>
                </div>
                <div className="mt-1 text-muted-foreground line-clamp-2">
                  {item.description}
                </div>
                {item.source_text !== item.description && (
                  <div className="mt-2 text-[12px] text-muted-foreground italic border-l-2 pl-2">
                    原文：{item.source_text.slice(0, 100)}
                    {item.source_text.length > 100 ? '...' : ''}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}