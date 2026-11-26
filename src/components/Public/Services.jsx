import React from 'react';
import { Layers, Cloud, Users2, Cpu, ShieldAlert, Compass } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

const ICONS = [Layers, Cloud, Users2, Cpu, ShieldAlert, Compass];
const COLORS = [
  'text-teal-500 bg-teal-500/10 border-teal-500/20',
  'text-blue-500 bg-blue-500/10 border-blue-500/20',
  'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  'text-purple-500 bg-purple-500/10 border-purple-500/20',
  'text-amber-500 bg-amber-500/10 border-amber-500/20',
  'text-rose-500 bg-rose-500/10 border-rose-500/20',
];
const TAGS = ['Architecture Design', 'Cloud & FinOps', 'Engineering Leadership', 'Digital Transformation', 'Architecture Review', 'Executive Advisory'];

export default function Services() {
  const { c } = useLanguage();
  const s = c.services;

  return (
    <section id="services" className="py-16 border-t border-zinc-200/60 dark:border-zinc-800/60">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">

        <div className="max-w-2xl mb-12">
          <span className="text-xs font-mono-data font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider block mb-2">
            {s.eyebrow}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 mb-3">
            {s.title}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {s.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {s.items.map((srv, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 hover:-translate-y-1 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${COLORS[idx % COLORS.length]}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono-data text-zinc-400 bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 rounded-full">
                      {TAGS[idx % TAGS.length]}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {srv.title}
                  </h3>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {srv.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}