import React from 'react';
import { motion } from 'motion/react';
import { X, Moon, Sun, Palette, Zap, Map as MapIcon, History, ChevronRight, Library, Layers, Save, FileText, Sparkles } from 'lucide-react';
import { AppTheme } from '../types';
import { getArcaneStyles } from '../utils/arcaneThemes';

interface GlobalSettingsProps {
  appMode: 'exams' | 'pdfs' | 'presentations' | 'uploader';
  setAppMode: (mode: 'exams' | 'pdfs' | 'presentations' | 'uploader') => void;
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  theme: AppTheme;
  onClose: () => void;
  onOpenHistory: () => void;
  onOpenThemes: () => void;
  onOpenBank: () => void;
  onOpenUICustomization: () => void;
  onOpenPowerSettings: () => void;
  onOpenSavedExams: () => void;
  onOpenSavedPdfs: () => void;
  onOpenSavedAugmentations: () => void;
  onOpenUploader: () => void;
  rpgModeEnabled: boolean;
  setRpgModeEnabled: (v: boolean) => void;
  onOpenRpgShop: () => void;
  coins: number;
}

export const GlobalSettings: React.FC<GlobalSettingsProps> = ({ 
  appMode,
  setAppMode,
  darkMode, 
  setDarkMode, 
  theme,
  onClose,
  onOpenHistory,
  onOpenThemes,
  onOpenBank,
  onOpenUICustomization,
  onOpenPowerSettings,
  onOpenSavedExams,
  onOpenSavedPdfs,
  onOpenSavedAugmentations,
  onOpenUploader,
  rpgModeEnabled,
  setRpgModeEnabled,
  onOpenRpgShop,
  coins
}) => {
  const isUndertale = theme.visualStyle === 'undertale';
  const isArcane = theme.visualStyle === 'arcane' || theme.visualStyle === 'virus';
  const isHollowKnight = theme.visualStyle === 'hollow-knight';
  const hkStyles = {
    modalItem: 'group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-bg)]/80 group-[.visual-hollow-knight]/hollow-knight:border-[var(--color-hk-border)]/40 group-[.visual-hollow-knight]/hollow-knight:rounded-none group-[.visual-hollow-knight]/hollow-knight:font-serif',
    textHighlight: 'group-[.visual-hollow-knight]/hollow-knight:text-[var(--color-hk-accent)] group-[.visual-hollow-knight]/hollow-knight:font-serif',
    textMain: 'group-[.visual-hollow-knight]/hollow-knight:text-[var(--color-hk-text)] group-[.visual-hollow-knight]/hollow-knight:font-serif',
    modalContainer: 'group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-card)]/90 group-[.visual-hollow-knight]/hollow-knight:border-[var(--color-hk-border)]/50 group-[.visual-hollow-knight]/hollow-knight:rounded-none group-[.visual-hollow-knight]/hollow-knight:border-2'
  };

  const arcane = isArcane 
    ? getArcaneStyles(theme.accentColor) 
    : { border: 'border-white/20 dark:border-slate-800/50', glow: '', text: 'text-indigo-500', bg: 'bg-slate-50 dark:bg-slate-800/50' };

  return (
    <div className={`fixed inset-0 z-[120] flex items-center justify-center p-4 group/hollow-knight ${isHollowKnight ? 'visual-hollow-knight' : ''}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={`brutal-modal relative w-full max-w-md bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border-2 overflow-hidden flex flex-col max-h-[90vh] transition-all duration-500 ${arcane.border} ${arcane.glow} group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:!backdrop-blur-none group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-none group-[.visual-fluid]/fluid:!shadow-none group-[.visual-fluid]/fluid:!backdrop-blur-none group-[.visual-fluid]/fluid:fluid-progress-panel ${hkStyles.modalContainer}`}
      >
        <div className={`p-6 border-b flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-10 ${isArcane ? arcane.border : 'border-slate-100 dark:border-slate-800'} group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:!backdrop-blur-none group-[.visual-liquid-glass]/liquid-glass:!border-b group-[.visual-liquid-glass]/liquid-glass:!border-white/10 group-[.visual-fluid]/fluid:!bg-white/5 group-[.visual-fluid]/fluid:!border-b group-[.visual-fluid]/fluid:!border-white/10 group-[.visual-fluid]/fluid:!backdrop-blur-none group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-bg)]/90 group-[.visual-hollow-knight]/hollow-knight:border-[var(--color-hk-border)]/50`}>
          <h3 className={`text-xs font-black uppercase tracking-[0.3em] transition-colors duration-500 ${isArcane ? arcane.text : 'text-slate-400'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>Settings</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors no-hat group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!bg-white/10 group-[.visual-fluid]/fluid:!text-white group-[.visual-hollow-knight]/hollow-knight:text-[var(--color-hk-accent)] group-[.visual-hollow-knight]/hollow-knight:hover:bg-[var(--color-hk-hover)]">
            <X className={`w-4 h-4 ${isArcane ? arcane.text : 'text-slate-400'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white`} />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
          <div className={`flex flex-col gap-3 p-4 rounded-2xl border transition-all duration-500 ${isArcane ? `${arcane.bg} ${arcane.border}` : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700'} group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-fluid]/fluid:fluid-settings-item group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-white/20 ${hkStyles.modalItem}`}>
            <div className="flex items-center gap-3">
              <FileText className={`w-4 h-4 ${isArcane ? arcane.text : 'text-indigo-400'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textHighlight}`} />
              <div className="flex flex-col">
                <span className={`text-xs font-bold uppercase tracking-wider transition-colors duration-500 ${isArcane ? arcane.text : 'text-slate-600 dark:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>App Mode</span>
                <span className={`text-[10px] text-slate-500 group-[.visual-liquid-glass]/liquid-glass:!text-white/50 group-[.visual-fluid]/fluid:!text-white/50 ${hkStyles.textHighlight}`}>{appMode === 'exams' ? 'Arcane EXAMS' : appMode === 'pdfs' ? 'Arcane Pdfs' : 'Arcane Presentations'}</span>
              </div>
            </div>
            <div className="flex items-center bg-slate-200 dark:bg-slate-800 rounded-lg p-1 w-full gap-1 group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-fluid]/fluid:!bg-white/10 group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-card)] group-[.visual-hollow-knight]/hollow-knight:rounded-none group-[.visual-hollow-knight]/hollow-knight:border group-[.visual-hollow-knight]/hollow-knight:border-[var(--color-hk-border)]/30">
              <button
                onClick={(e) => { e.stopPropagation(); setAppMode('exams'); }}
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${appMode === 'exams' ? 'bg-white dark:bg-slate-600 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white/60 group-[.visual-liquid-glass]/liquid-glass:[&.bg-white]:!bg-white/20 group-[.visual-liquid-glass]/liquid-glass:[&.bg-white]:!text-white group-[.visual-fluid]/fluid:!text-white/60 group-[.visual-fluid]/fluid:[&.bg-white]:!bg-white/20 group-[.visual-fluid]/fluid:[&.bg-white]:!text-white group-[.visual-hollow-knight]/hollow-knight:[&.bg-white]:!bg-[var(--color-hk-hover)] group-[.visual-hollow-knight]/hollow-knight:rounded-none group-[.visual-hollow-knight]/hollow-knight:text-[var(--color-hk-accent)]/70 group-[.visual-hollow-knight]/hollow-knight:[&.bg-white]:!text-[var(--color-hk-text)]`}
              >
                Exams
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setAppMode('pdfs'); }}
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${appMode === 'pdfs' ? 'bg-white dark:bg-slate-600 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white/60 group-[.visual-liquid-glass]/liquid-glass:[&.bg-white]:!bg-white/20 group-[.visual-liquid-glass]/liquid-glass:[&.bg-white]:!text-white group-[.visual-fluid]/fluid:!text-white/60 group-[.visual-fluid]/fluid:[&.bg-white]:!bg-white/20 group-[.visual-fluid]/fluid:[&.bg-white]:!text-white group-[.visual-hollow-knight]/hollow-knight:[&.bg-white]:!bg-[var(--color-hk-hover)] group-[.visual-hollow-knight]/hollow-knight:rounded-none group-[.visual-hollow-knight]/hollow-knight:text-[var(--color-hk-accent)]/70 group-[.visual-hollow-knight]/hollow-knight:[&.bg-white]:!text-[var(--color-hk-text)]`}
              >
                PDFs
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setAppMode('presentations'); }}
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${appMode === 'presentations' ? 'bg-white dark:bg-slate-600 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white/60 group-[.visual-liquid-glass]/liquid-glass:[&.bg-white]:!bg-white/20 group-[.visual-liquid-glass]/liquid-glass:[&.bg-white]:!text-white group-[.visual-fluid]/fluid:!text-white/60 group-[.visual-fluid]/fluid:[&.bg-white]:!bg-white/20 group-[.visual-fluid]/fluid:[&.bg-white]:!text-white group-[.visual-hollow-knight]/hollow-knight:[&.bg-white]:!bg-[var(--color-hk-hover)] group-[.visual-hollow-knight]/hollow-knight:rounded-none group-[.visual-hollow-knight]/hollow-knight:text-[var(--color-hk-accent)]/70 group-[.visual-hollow-knight]/hollow-knight:[&.bg-white]:!text-[var(--color-hk-text)]`}
              >
                Slides
              </button>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border transition-all duration-500 ${isArcane ? `${arcane.bg} ${arcane.border}` : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700'} group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-fluid]/fluid:fluid-settings-item group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-white/20 ${hkStyles.modalItem}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Sparkles className={`w-4 h-4 text-amber-500 ${hkStyles.textHighlight}`} />
                <div className="flex flex-col">
                  <span className={`text-xs font-bold uppercase tracking-wider ${isArcane ? arcane.text : 'text-slate-600 dark:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>RPG Mode</span>
                  <span className={`text-[10px] text-slate-500 group-[.visual-liquid-glass]/liquid-glass:!text-white/50 group-[.visual-fluid]/fluid:!text-white/50 ${hkStyles.textHighlight}`}>Meta-progression & Stats</span>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setRpgModeEnabled(!rpgModeEnabled); }}
                className={`p-0 w-12 h-6 rounded-full transition-all duration-300 relative no-hat ${rpgModeEnabled ? 'bg-amber-500 shadow-lg shadow-amber-500/40' : 'bg-slate-200'} group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-fluid]/fluid:!bg-white/10 group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-hover)] group-[.visual-hollow-knight]/hollow-knight:border group-[.visual-hollow-knight]/hollow-knight:border-[var(--color-hk-border)]/40 group-[.visual-hollow-knight]/hollow-knight:rounded-none`}
              >
                <motion.div
                  animate={{ x: rpgModeEnabled ? 26 : 2 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className={`absolute top-1 left-0 w-4 h-4 rounded-full shadow-sm bg-white group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-accent-light)] group-[.visual-hollow-knight]/hollow-knight:rounded-none`}
                />
              </button>
            </div>
            
            {rpgModeEnabled && (
              <button
                onClick={onOpenRpgShop}
                className="w-full py-3 bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center justify-center gap-2 hover:bg-amber-200 dark:hover:bg-amber-800/40 transition-all no-hat group"
              >
                <Zap className="w-4 h-4 text-amber-600 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-900 dark:text-amber-100">
                  Enter Shop (🪙 {coins})
                </span>
                <ChevronRight className="w-4 h-4 text-amber-600 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>

          <div className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-500 ${isArcane ? `${arcane.bg} ${arcane.border}` : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700'} ${isUndertale ? 'opacity-50 cursor-not-allowed' : ''} group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-fluid]/fluid:fluid-settings-item group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-white/20 ${hkStyles.modalItem}`}>
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className={`w-4 h-4 ${isArcane ? arcane.text : 'text-indigo-400'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textHighlight}`} /> : <Sun className="w-4 h-4 text-amber-500 group-[.visual-liquid-glass]/liquid-glass:!text-amber-400 group-[.visual-fluid]/fluid:!text-amber-400 group-[.visual-hollow-knight]/hollow-knight:text-[var(--color-hk-accent)]" />}
              <div className="flex flex-col">
                <span className={`text-xs font-bold uppercase tracking-wider transition-colors duration-500 ${isArcane ? arcane.text : 'text-slate-600 dark:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>Dark Mode</span>
                {isUndertale && <span className="text-[8px] font-pixel text-amber-500 uppercase tracking-tighter">Forced in Undertale</span>}
              </div>
            </div>
            <button
              onClick={(e) => {
                if (isUndertale) return;
                e.stopPropagation();
                setDarkMode(!darkMode);
              }}
              disabled={isUndertale}
              className={`p-0 w-12 h-6 rounded-full transition-all duration-300 relative no-hat ${isUndertale ? 'cursor-not-allowed' : 'cursor-pointer'} ${darkMode ? (isArcane ? `${arcane.bg.replace('/5', '/20')} ${arcane.glow}` : 'bg-indigo-600 shadow-lg shadow-indigo-500/40') : 'bg-slate-200'} group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-fluid]/fluid:!bg-white/10 group-[.visual-fluid]/fluid:!shadow-none group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-hover)] group-[.visual-hollow-knight]/hollow-knight:border group-[.visual-hollow-knight]/hollow-knight:border-[var(--color-hk-border)]/40 group-[.visual-hollow-knight]/hollow-knight:rounded-none`}
              aria-label="Toggle Dark Mode"
            >
              <motion.div
                animate={{ x: darkMode ? 26 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`absolute top-1 left-0 w-4 h-4 rounded-full shadow-sm bg-white group-[.visual-liquid-glass]/liquid-glass:!bg-white group-[.visual-fluid]/fluid:!bg-white group-[.visual-hollow-knight]/hollow-knight:rounded-none group-[.visual-hollow-knight]/hollow-knight:bg-[var(--color-hk-accent-light)]`}
              />
            </button>
          </div>

          <button
            onClick={onOpenUICustomization}
            className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all no-hat group bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/50 hover:scale-[1.02] active:scale-[0.98] group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-fluid]/fluid:fluid-settings-item group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-white/20 ${hkStyles.modalItem} group-[.visual-hollow-knight]/hollow-knight:hover:bg-[var(--color-hk-hover)]`}
          >
            <div className="flex items-center gap-3">
              <Layers className={`w-4 h-4 text-emerald-600 dark:text-emerald-400 group-[.visual-liquid-glass]/liquid-glass:!text-emerald-300 group-[.visual-fluid]/fluid:!text-emerald-300 ${hkStyles.textHighlight}`} />
              <span className={`text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>UI Customization</span>
            </div>
            <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 text-emerald-600 dark:text-emerald-400 group-[.visual-liquid-glass]/liquid-glass:!text-white/50 group-[.visual-fluid]/fluid:!text-white/50 ${hkStyles.textHighlight}`} />
          </button>

          <button
            onClick={onOpenThemes}
            className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all no-hat group ${isArcane ? `${arcane.bg} ${arcane.border}` : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700'} hover:scale-[1.02] active:scale-[0.98] group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-fluid]/fluid:fluid-settings-item group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-white/20 ${hkStyles.modalItem} group-[.visual-hollow-knight]/hollow-knight:hover:bg-[var(--color-hk-hover)]`}
          >
            <div className="flex items-center gap-3">
              <Palette className={`w-4 h-4 ${isArcane ? arcane.text : 'text-indigo-500'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textHighlight}`} />
              <span className={`text-xs font-bold uppercase tracking-wider ${isArcane ? arcane.text : 'text-slate-600 dark:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>Themes</span>
            </div>
            <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isArcane ? arcane.text : 'text-indigo-500'} group-[.visual-liquid-glass]/liquid-glass:!text-white/50 group-[.visual-fluid]/fluid:!text-white/50 ${hkStyles.textHighlight}`} />
          </button>

          {appMode === 'exams' && (
            <div className="grid grid-cols-1 gap-2">
              {[
                { icon: Zap, label: 'Power Settings', onClick: onOpenPowerSettings, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-100 dark:border-amber-900/50' },
                { icon: MapIcon, label: 'Question Bank', onClick: onOpenBank, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-100 dark:border-indigo-900/50' },
                { icon: History, label: 'Exam History', onClick: onOpenHistory, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-100 dark:border-indigo-900/50' },
                { icon: Save, label: 'Saved Exams', onClick: onOpenSavedExams, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-100 dark:border-indigo-900/50' },
                { icon: Sparkles, label: 'Uploader Mode', onClick: onOpenUploader, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-100 dark:border-amber-900/50' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={item.onClick}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all no-hat group ${item.bg} ${item.border} hover:scale-[1.02] active:scale-[0.98] group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-fluid]/fluid:fluid-settings-item group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-white/20 ${hkStyles.modalItem} group-[.visual-hollow-knight]/hollow-knight:hover:bg-[var(--color-hk-hover)]`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={`w-4 h-4 ${item.color} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textHighlight}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${isArcane && idx === 0 ? arcane.text : 'text-slate-600 dark:text-slate-300'} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>{item.label}</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${item.color} group-[.visual-liquid-glass]/liquid-glass:!text-white/50 group-[.visual-fluid]/fluid:!text-white/50 ${hkStyles.textHighlight}`} />
                </button>
              ))}
            </div>
          )}

          {appMode === 'pdfs' && (
            <div className="grid grid-cols-1 gap-2">
              {[
                { icon: Library, label: 'Saved Pdfs', onClick: onOpenSavedPdfs, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-100 dark:border-indigo-900/50' },
                { icon: Zap, label: 'Saved Augmentations', onClick: onOpenSavedAugmentations, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-100 dark:border-emerald-900/50' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={item.onClick}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all no-hat group ${item.bg} ${item.border} hover:scale-[1.02] active:scale-[0.98] group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-fluid]/fluid:fluid-settings-item group-[.visual-fluid]/fluid:!bg-transparent group-[.visual-fluid]/fluid:!border-white/20 ${hkStyles.modalItem} group-[.visual-hollow-knight]/hollow-knight:hover:bg-[var(--color-hk-hover)]`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={`w-4 h-4 ${item.color} group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textHighlight}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-fluid]/fluid:!text-white ${hkStyles.textMain}`}>{item.label}</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${item.color} group-[.visual-liquid-glass]/liquid-glass:!text-white/50 group-[.visual-fluid]/fluid:!text-white/50 ${hkStyles.textHighlight}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
