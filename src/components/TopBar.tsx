import React from 'react';
import { MascotLogo } from './MascotLogo';
import { Language, ThemeMode } from '../types/result';
import { TRANSLATIONS } from '../i18n/translations';
import { Moon, Sun, SlidersHorizontal, Trash2, Upload, FileEdit, BarChart3, Compass } from 'lucide-react';

export type AppScreen = 'upload' | 'edit' | 'dashboard' | 'tools';

interface TopBarProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onNewResult: () => void;
  language: Language;
  onToggleLanguage: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenRules: () => void;
  onClearData: () => void;
  hasSavedData: boolean;
  hasResult: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeScreen,
  onNavigate,
  onNewResult,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
  onOpenRules,
  onClearData,
  hasSavedData,
  hasResult,
}) => {
  const t = TRANSLATIONS[language];

  const navItems: Array<{ id: AppScreen; label: string; disabled?: boolean }> = [
    { id: 'upload', label: t.navUpload },
    { id: 'edit', label: t.navEdit, disabled: !hasResult },
    { id: 'dashboard', label: t.navDashboard, disabled: !hasResult },
    { id: 'tools', label: t.navTools },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand */}
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-lg"
          >
            <MascotLogo size={32} />
            <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-700 to-teal-600 dark:from-indigo-300 dark:to-teal-300 bg-clip-text text-transparent">
              {t.brand}
            </span>
          </button>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded ${
                    item.disabled
                      ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                      : isActive
                      ? 'text-indigo-700 dark:text-teal-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-indigo-600 to-teal-500" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onNewResult}
              className="px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 shadow-sm whitespace-nowrap shrink-0 transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              {t.newScan}
            </button>
          </div>
        </div>
      </header>

      {/* Non-sticky workspace utility strip */}
      <div className="border-b border-slate-200/60 dark:border-slate-800/60 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-1.5 sm:gap-2 text-xs">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Segmented Control */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => language !== 'bn' && onToggleLanguage()}
                className={`px-2 sm:px-2.5 py-1 min-h-[30px] rounded-md font-medium whitespace-nowrap transition-colors ${
                  language === 'bn'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => language !== 'en' && onToggleLanguage()}
                className={`px-2 sm:px-2.5 py-1 min-h-[30px] rounded-md font-medium whitespace-nowrap transition-colors ${
                  language === 'en'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 min-h-[30px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 whitespace-nowrap transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
              <span>{theme === 'dark' ? (language === 'bn' ? 'লাইট' : 'Light') : language === 'bn' ? 'ডার্ক' : 'Dark'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenRules}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 min-h-[30px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 whitespace-nowrap transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span className="sm:hidden">{language === 'bn' ? t.rulesBtn : 'Rules'}</span>
              <span className="hidden sm:inline">{t.rulesBtn}</span>
            </button>

            {hasSavedData && (
              <button
                type="button"
                onClick={onClearData}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 min-h-[30px] rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 whitespace-nowrap transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="sm:hidden">{language === 'bn' ? t.clearData : 'Clear'}</span>
                <span className="hidden sm:inline">{t.clearData}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Fixed Mobile Bottom Navigation (64px height) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md grid grid-cols-4"
        aria-label="Mobile navigation"
      >
        {[
          { id: 'upload' as AppScreen, label: t.navUpload, Icon: Upload, disabled: false },
          { id: 'edit' as AppScreen, label: t.navEdit, Icon: FileEdit, disabled: !hasResult },
          { id: 'dashboard' as AppScreen, label: t.navDashboard, Icon: BarChart3, disabled: !hasResult },
          { id: 'tools' as AppScreen, label: t.navTools, Icon: Compass, disabled: false },
        ].map(({ id, label, Icon, disabled }) => {
          const isActive = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                disabled
                  ? 'text-slate-300 dark:text-slate-700'
                  : isActive
                  ? 'text-indigo-700 dark:text-teal-300 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] leading-tight truncate max-w-[78px]">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
