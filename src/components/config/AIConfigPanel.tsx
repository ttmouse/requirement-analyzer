import { useAppStore } from '@/stores/appStore';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function AIConfigPanel() {
  const { config, setConfig } = useAppStore();

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <h3 className="font-medium">AI 配置</h3>

      <div className="grid gap-[16px] md:grid-cols-2">
        <div className="space-y-2">
          <Label>Provider</Label>
          <Select
            value={config.providerType}
            onValueChange={(v) =>
              setConfig({ providerType: v as 'openai-compatible' | 'anthropic-compatible' })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="anthropic-compatible">Anthropic Compatible</SelectItem>
              <SelectItem value="openai-compatible">OpenAI Compatible</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Model</Label>
          <input
            type="text"
            value={config.model}
            onChange={(e) => setConfig({ model: e.target.value })}
            className="flex h-10 w-full rounded-md border border-input bg-background px-[12px] py-[8px] text-[14px] ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="MiniMax-M2.7"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>API Base URL</Label>
          <input
            type="text"
            value={config.baseUrl}
            onChange={(e) => setConfig({ baseUrl: e.target.value })}
            className="flex h-10 w-full rounded-md border border-input bg-background px-[12px] py-[8px] text-[14px] ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="https://api.minimax.io/anthropic"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>API Key</Label>
          <input
            type="password"
            value={config.apiKey}
            onChange={(e) => setConfig({ apiKey: e.target.value })}
            className="flex h-10 w-full rounded-md border border-input bg-background px-[12px] py-[8px] text-[14px] ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="Enter API key"
          />
        </div>

        <div className="space-y-2">
          <Label>并发数</Label>
          <Select
            value={String(config.maxConcurrency)}
            onValueChange={(v) => setConfig({ maxConcurrency: parseInt(v) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="3">3</SelectItem>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>重试次数</Label>
          <Select
            value={String(config.retryAttempts)}
            onValueChange={(v) => setConfig({ retryAttempts: parseInt(v) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-[12px] text-muted-foreground">
        支持 Anthropic 兼容 API（如 MiniMax）和 OpenAI 兼容 API。
      </p>
    </div>
  );
}