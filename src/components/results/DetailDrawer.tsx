import { useAppStore } from '@/stores/appStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

export function DetailDrawer() {
  const { selectedItemId, items, setSelectedItemId } = useAppStore();
  const item = items.find((i) => i.id === selectedItemId);

  if (!selectedItemId) return null;

  const handleClose = () => setSelectedItemId(null);

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50"
        onClick={handleClose}
      />

      <div className="fixed bottom-0 right-0 top-0 z-50 w-full max-w-2xl overflow-y-auto bg-background shadow-xl animate-in slide-in-from-right duration-300">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-[24px] py-[16px]">
          <h2 className="text-[18px] font-semibold">诉求详情 #{item?.id}</h2>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {item && (
          <div className="space-y-6 p-6">
            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">原始诉求</h3>
              <div className="rounded-lg border bg-card p-4">
                <p className="text-[14px]">{item.originalRequest}</p>
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">分析结果</h3>
              <div className="grid gap-[12px] rounded-lg border bg-card p-4">
                <div className="grid grid-cols-2 gap-[16px]">
                  <div>
                    <div className="text-[12px] text-muted-foreground">诉求类型</div>
                    <Badge>{item.analysis?.request_type}</Badge>
                  </div>
                  <div>
                    <div className="text-[12px] text-muted-foreground">是否真需求</div>
                    <Badge
                      variant={
                        item.analysis?.is_real_requirement === '是'
                          ? 'success'
                          : item.analysis?.is_real_requirement === '否'
                          ? 'destructive'
                          : 'warning'
                      }
                    >
                      {item.analysis?.is_real_requirement}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-[12px] text-muted-foreground">方案污染程度</div>
                    <Badge variant="secondary">{item.analysis?.solution_pollution_level}</Badge>
                  </div>
                  <div>
                    <div className="text-[12px] text-muted-foreground">业务模块</div>
                    <Badge variant="outline">{item.analysis?.business_module}</Badge>
                  </div>
                  <div>
                    <div className="text-[12px] text-muted-foreground">优先级</div>
                    <Badge
                      variant={
                        item.analysis?.priority === 'P0'
                          ? 'destructive'
                          : item.analysis?.priority === 'P1'
                          ? 'warning'
                          : 'secondary'
                      }
                    >
                      {item.analysis?.priority}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-[12px] text-muted-foreground">处理建议</div>
                    <Badge variant="outline">{item.analysis?.handling_suggestion}</Badge>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">原始诉求摘要</h3>
              <p className="text-[14px]">{item.analysis?.summary}</p>
            </section>

            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">背后真实问题</h3>
              <p className="text-[14px]">{item.analysis?.real_problem}</p>
            </section>

            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">业务目标</h3>
              <p className="text-[14px]">{item.analysis?.business_goal}</p>
            </section>

            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">影响对象</h3>
              <div className="flex flex-wrap gap-[8px]">
                {item.analysis?.affected_roles?.map((role) => (
                  <Badge key={role} variant="secondary">{role}</Badge>
                ))}
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">优先级理由</h3>
              <p className="text-[14px]">{item.analysis?.priority_reason}</p>
            </section>

            {item.analysis?.follow_up_questions &&
              item.analysis.follow_up_questions.length > 0 && (
                <section>
                  <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">追问问题</h3>
                  <ul className="list-inside list-disc space-y-1 text-[14px]">
                    {item.analysis.follow_up_questions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </section>
              )}

            <section>
              <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">产品判断说明</h3>
              <p className="text-[14px]">{item.analysis?.product_judgement}</p>
            </section>

            {item.analysis?.risk_warning &&
              item.analysis.risk_warning.length > 0 && (
                <section>
                  <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">风险提示</h3>
                  <ul className="list-inside list-disc space-y-1 text-[14px] text-yellow-700">
                    {item.analysis.risk_warning.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </section>
              )}

            {item.analysis?.next_step && item.analysis.next_step.length > 0 && (
              <section>
                <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">建议下一步</h3>
                <ul className="list-inside list-disc space-y-1 text-[14px]">
                  {item.analysis.next_step.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* 提炼为原则按钮 */}
            {item.analysis && (
              <section>
                <button
                  onClick={() => {
                    // TODO: 调用 extractPrinciple API
                    // 需要实现: POST /api/principles/extract-from-analysis { analysisId }
                    alert('提炼功能将在后续版本中接入，需接入 AI 分析接口');
                  }}
                  className="w-full h-10 border border-dashed border-[#1677ff] text-[#1677ff] rounded-xl font-bold text-[13px] hover:bg-[#eaf3ff] transition-colors"
                >
                  + 从本次分析提炼为原则
                </button>
              </section>
            )}

            {(item.principlesUsed || item.promptVersion) && (
              <section>
                <h3 className="mb-2 text-[14px] font-medium text-muted-foreground">分析溯源</h3>
                <div className="rounded-lg border bg-card p-4 space-y-2">
                  {item.promptVersion && (
                    <div className="text-[14px]">
                      <span className="text-muted-foreground">Prompt 版本：</span>
                      <span>{item.promptVersion}</span>
                    </div>
                  )}
                  {item.principlesUsed && item.principlesUsed.length > 0 && (
                    <div className="text-[14px]">
                      <span className="text-muted-foreground">使用原则：</span>
                      <div className="flex flex-wrap gap-[4px] mt-1">
                        {item.principlesUsed.map((pid) => (
                          <Badge key={pid} variant="outline" className="text-[12px]">
                            {pid}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {item.principlesSnapshot && item.principlesSnapshot.length > 0 && (
                    <div className="text-[14px]">
                      <span className="text-muted-foreground">原则快照：</span>
                      <div className="mt-1 space-y-1">
                        {item.principlesSnapshot.map((p) => (
                          <div key={p.id} className="text-[12px] text-muted-foreground">
                            {p.title} (v{p.version})
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}
