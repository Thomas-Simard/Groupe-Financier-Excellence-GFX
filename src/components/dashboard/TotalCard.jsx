import React from 'react';
import { Card } from '@/components/ui/card';

export default function TotalCard({ title, value, icon: Icon, color }) {
  const borderMap = {
    blue: 'border-[#2A4A7F]/40',
    gold: 'border-[#C5A059]/40',
    green: 'border-emerald-500/30',
    purple: 'border-violet-500/30',
  };

  const iconBgMap = {
    blue: 'bg-[#2A4A7F]/20 text-[#6B9FFF]',
    gold: 'bg-[#C5A059]/15 text-[#C5A059]',
    green: 'bg-emerald-500/15 text-emerald-400',
    purple: 'bg-violet-500/15 text-violet-400',
  };

  return (
    <Card className={`bg-[#0A1628] ${borderMap[color]} border-l-2 hover:shadow-lg hover:shadow-[#C5A059]/5 transition-all duration-300`}>
      <div className="flex items-start justify-between p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#8A9BB5] mb-1">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl ${iconBgMap[color]} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}