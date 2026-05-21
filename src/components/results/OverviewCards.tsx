import { useAppStore } from '@/stores/appStore';
import { useEffect, useRef } from 'react';

function StatCard({ label, value, index, accent }: { label: string; value: number; index: number; accent: string }) {
  const pulseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = pulseRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.animationDelay = `${index * 150}ms`;
          el.classList.add('animate-pulse-slow');
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [index]);

  return (
    <div
      ref={pulseRef}
      className="relative rounded-2xl border bg-card p-5 diffusion-shadow overflow-hidden group hover:shadow-md transition-shadow duration-300"
      style={{ animationDelay: `${index * 150}ms` }}
    >
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 ${accent}`} />
      <div className="relative">
        <div className={`text-3xl font-bold tracking-tight ${accent.replace('bg-', 'text-')}`}>
          {value}
        </div>
        <div className="text-[14px] text-muted-foreground mt-1">{label}</div>
      </div>
    </div>
  );
}

export function OverviewCards() {
  const { items, uploadStatus } = useAppStore();

  if (uploadStatus !== 'completed' && uploadStatus !== 'analyzing') {
    return null;
  }

  const stats = {
    total: items.length,
    realNeeds: items.filter((i) => i.analysis?.is_real_requirement === '是').length,
    solutionType: items.filter((i) => i.analysis?.request_type === '方案式诉求').length,
    needFollowUp: items.filter((i) => i.analysis?.handling_suggestion === '需要追问').length,
    notNeeded: items.filter((i) => i.analysis?.handling_suggestion === '暂不处理').length,
    enterPool: items.filter((i) => i.analysis?.handling_suggestion === '进入需求池').length,
  };

  const cards = [
    { label: '总诉求', value: stats.total, accent: 'bg-slate-500' },
    { label: '真需求', value: stats.realNeeds, accent: 'bg-emerald-500' },
    { label: '方案式诉求', value: stats.solutionType, accent: 'bg-amber-500' },
    { label: '需要追问', value: stats.needFollowUp, accent: 'bg-orange-500' },
    { label: '暂不处理', value: stats.notNeeded, accent: 'bg-stone-500' },
    { label: '入需求池', value: stats.enterPool, accent: 'bg-violet-500' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-[16px]">
      {cards.map((card, index) => (
        <StatCard key={card.label} {...card} index={index} />
      ))}
    </div>
  );
}
