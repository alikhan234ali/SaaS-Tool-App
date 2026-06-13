/**
 * Sidebar.jsx — Responsive navigation panel for the dashboard.
 * Hidden on mobile, shown as overlay when hamburger is clicked, fixed on desktop.
 */

import { Sparkles, Grid3X3, Calculator, ArrowRightLeft, Heart, User, X } from 'lucide-react';

const tools = [
  { id: 'table', icon: Grid3X3, label: 'Table Generator', desc: 'Math tables', gradient: 'from-blue-500 to-cyan-400', glow: 'shadow-blue-500/30' },
  { id: 'calc', icon: Calculator, label: 'Calculator', desc: 'Quick math', gradient: 'from-emerald-500 to-green-400', glow: 'shadow-emerald-500/30' },
  { id: 'convert', icon: ArrowRightLeft, label: 'Converter', desc: 'Number systems', gradient: 'from-purple-500 to-pink-400', glow: 'shadow-purple-500/30' },
  { id: 'bmi', icon: Heart, label: 'BMI Tool', desc: 'Health tracker', gradient: 'from-orange-500 to-red-400', glow: 'shadow-orange-500/30' },
];

export default function Sidebar({ activeTool, onToolChange, isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar panel */}
      <div className={
        "w-72 min-h-screen p-5 flex flex-col fixed lg:sticky top-0 left-0 h-screen z-50 transition-transform duration-300 ease-in-out " +
        (isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")
      } style={{ background: 'linear-gradient(180deg, #0f0f23 0%, #1a1a3e 50%, #0d0d2b 100%)' }}>
        {/* Logo / Brand + Close button */}
        <div className="mb-10 px-2 flex items-center justify-between">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-purple-500/30">
              <Sparkles size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">SaaS Tools</h2>
              <p className="text-[10px] text-gray-400 tracking-widest uppercase">Dashboard</p>
            </div>
          </div>
          {/* Close button (mobile only) */}
          <button onClick={onClose} className="lg:hidden w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/20 transition-all">
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <ul className="space-y-1.5 flex-1">
          {tools.map((tool) => {
            const isActive = activeTool === tool.id;
            const Icon = tool.icon;
            return (
              <li key={tool.id} onClick={() => onToolChange(tool.id)} className={"relative flex items-center gap-3 px-4 py-3.5 rounded-xl cursor-pointer transition-all duration-300 ease-out group " + (isActive ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white shadow-lg shadow-blue-500/10 border border-white/10" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent")}>
                {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-8 bg-gradient-to-b from-blue-400 to-purple-500 rounded-r-full" />}
                <span className={"w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-300 " + (isActive ? "bg-gradient-to-br " + tool.gradient + " text-white shadow-lg " + tool.glow : "bg-white/5 text-gray-400 group-hover:bg-white/10 group-hover:text-white")}>
                  <Icon size={18} strokeWidth={2} />
                </span>
                <div className="flex-1">
                  <span className={"block text-sm font-semibold " + (isActive ? "text-white" : "text-gray-300 group-hover:text-white")}>{tool.label}</span>
                  <span className="block text-[10px] text-gray-500 tracking-wide">{tool.desc}</span>
                </div>
                {isActive && <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 pointer-events-none" />}
              </li>
            );
          })}
        </ul>

        {/* Footer */}
        <div className="mt-auto pt-6 border-t border-white/5 px-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-green-500/20">
              <User size={16} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm font-medium text-white">User</p>
              <p className="text-[10px] text-gray-500">Free Plan</p>
            </div>
            <div className="ml-auto">
              <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 text-[10px] font-semibold border border-green-500/20">Active</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}