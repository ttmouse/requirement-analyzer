import { useState, useEffect } from 'react';

interface EvalCase {
  id: string;
  title: string;
  input_text: string;
  status: string;
  created_at: string;
}

export default function EvalManager() {
  const [cases, setCases] = useState<EvalCase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/eval')
      .then(r => r.json())
      .then(j => { if (j.success) setCases(j.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    const title = prompt('Eval 标题:');
    if (!title) return;
    const input = prompt('输入文本 (AI 分析的输入):');
    if (!input) return;
    await fetch('/api/eval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, input_text: input }),
    });
    const r = await fetch('/api/eval');
    const j = await r.json();
    if (j.success) setCases(j.data);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除此 Eval case?')) return;
    await fetch(`/api/eval/${id}`, { method: 'DELETE' });
    setCases(cases.filter(c => c.id !== id));
  };

  return (
    <main className="flex-1 p-6">
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-extrabold">Eval 评测管理</h1>
            <p className="text-[13px] text-[#6b7280] mt-1">创建和管理原则评测用例</p>
          </div>
          <button
            onClick={handleCreate}
            className="h-[34px] px-[14px] bg-[#1677ff] text-white rounded-[9px] font-bold text-[14px] hover:bg-[#1668dc]"
          >
            + 新建 Eval
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-[#9ca3af]">加载中...</div>
        ) : cases.length === 0 ? (
          <div className="bg-white border border-[#e7eaf0] rounded-[14px] p-8 text-center">
            <p className="text-[14px] text-[#6b7280]">暂无 Eval 用例</p>
            <p className="text-[12px] text-[#9ca3af] mt-1">点击"新建 Eval"创建第一个评测用例</p>
          </div>
        ) : (
          <div className="bg-white border border-[#e7eaf0] rounded-[14px] overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-[#f8fafc] border-b border-[#e7eaf0]">
                  <th className="text-left px-4 py-3 text-[12px] font-bold text-[#6b7280]">标题</th>
                  <th className="text-left px-4 py-3 text-[12px] font-bold text-[#6b7280]">状态</th>
                  <th className="text-left px-4 py-3 text-[12px] font-bold text-[#6b7280]">创建时间</th>
                  <th className="px-4 py-3 text-[12px] font-bold text-[#6b7280]">操作</th>
                </tr>
              </thead>
              <tbody>
                {cases.map(c => (
                  <tr key={c.id} className="border-b border-[#f0f2f6] hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 text-[14px] text-[#0f172a]">{c.title}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex h-6 px-2.5 items-center rounded-lg text-[12px] font-bold bg-[#e9f8ef] text-[#16a34a]">
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-[#6b7280]">{new Date(c.created_at).toLocaleDateString('zh-CN')}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => handleDelete(c.id)} className="text-[12px] text-red-500 hover:text-red-700">删除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
