import { GraduationCap } from 'lucide-react';


export function BrandLogo({ compact = false, tone = 'dark' }) {
  const primaryText = tone === 'dark' ? 'text-white' : 'text-slate-900 dark:text-white';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-sm">
        <img src='/logo.png' className="h-5 w-5" />
      </span>
      <span className={`font-extrabold tracking-tight leading-none ${compact ? 'text-lg' : 'text-xl'}`}>
        <span className={primaryText}>ICT</span>
        <span className="text-[#FF6B4A]">Academy</span>
      </span>
    </span>
  );
}
