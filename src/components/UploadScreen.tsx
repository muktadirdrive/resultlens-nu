import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Upload, FileText, Sparkles, Keyboard, ShieldCheck, AlertTriangle, X, Loader2, Camera } from 'lucide-react';
import { Language } from '../types/result';
import { TRANSLATIONS } from '../i18n/translations';
import { MascotLogo } from './MascotLogo';

interface UploadScreenProps {
  language: Language;
  isExtracting: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onExtractFile: (file: File) => void;
  onLoadSample: () => void;
  onEnterManual: () => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({
  language,
  isExtracting,
  errorMessage,
  onDismissError,
  onExtractFile,
  onLoadSample,
  onEnterManual,
}) => {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localValidationError, setLocalValidationError] = useState<string | null>(null);

  const handleFileChosen = (file: File | undefined) => {
    if (!file) return;
    setLocalValidationError(null);
    onDismissError();

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setLocalValidationError(
        language === 'bn'
          ? 'দয়া করে PNG, JPG, WEBP অথবা PDF ফাইল আপলোড করুন।'
          : 'Please select a valid PNG, JPG, WEBP, or PDF file.'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setLocalValidationError(
        language === 'bn'
          ? 'ফাইলের আকার ১০ MB-এর কম হতে হবে।'
          : 'File size must be under 10 MB.'
      );
      return;
    }

    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileChosen(file);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setLocalValidationError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const activeError = localValidationError || errorMessage;

  return (
    <div className="space-y-10 pb-8">
      {/* Hero + Upload Split Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Editorial Hero Intro */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-6 flex flex-col justify-center space-y-5"
        >
          <div className="flex items-center gap-3">
            <MascotLogo size={48} />
            <p className="text-xs sm:text-sm font-medium text-teal-700 dark:text-teal-300">
              {t.heroTag}
            </p>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.15] text-slate-900 dark:text-white text-balance">
            {t.heroTitle}
          </h1>

          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl text-sm font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-800/80 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>{t.trySample}</span>
            </button>

            <button
              type="button"
              onClick={onEnterManual}
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl text-sm font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Keyboard className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>{t.enterManual}</span>
            </button>
          </div>

          <div className="flex items-start gap-2.5 pt-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <span>{t.privacyNote}</span>
          </div>
        </motion.div>

        {/* Right: Interactive Upload Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="lg:col-span-6 flex flex-col"
        >
          <div className="flex-1 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-7 shadow-sm flex flex-col justify-between gap-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={(e) => handleFileChosen(e.target.files?.[0])}
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleFileChosen(e.target.files?.[0])}
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
            />

            {/* Error Alert */}
            {activeError && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 dark:border-rose-900/80 bg-rose-50 dark:bg-rose-950/50 p-4 text-sm text-rose-800 dark:text-rose-200 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-semibold">{t.errorTitle}</p>
                      <p className="text-xs opacity-90 mt-1 break-words font-mono">{activeError}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLocalValidationError(null);
                      onDismissError();
                    }}
                    aria-label="Dismiss error"
                    className="p-1 rounded-lg hover:bg-rose-200/50 dark:hover:bg-rose-800/40"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onEnterManual}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>{t.enterManual}</span>
                </button>
              </div>
            )}

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`relative flex-1 min-h-[240px] rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-6 text-center ${
                isDragging
                  ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/30'
                  : 'border-slate-300 dark:border-slate-700 bg-gradient-to-br from-indigo-50/50 via-white to-teal-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20'
              }`}
            >
              {!selectedFile ? (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-sm mb-4">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100 max-w-sm">
                    {t.dropTitle}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{t.dropSub}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-white dark:bg-slate-800 text-indigo-700 dark:text-teal-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xs cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{t.selectFile}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="sm:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/60 cursor-pointer transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{language === 'bn' ? 'ছবি তুলুন' : 'Camera'}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full space-y-4">
                  <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-5 h-5 text-indigo-600 dark:text-teal-400 shrink-0" />
                      <div className="text-left min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {selectedFile.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {(selectedFile.size / 1024).toFixed(0)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelection}
                      aria-label="Remove selected file"
                      className="p-2 min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {previewUrl && (
                    <div className="max-h-48 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
                      <img
                        src={previewUrl}
                        alt="Result sheet preview"
                        referrerPolicy="no-referrer"
                        className="max-h-48 w-auto object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary Extract Action */}
            <button
              type="button"
              disabled={!selectedFile || isExtracting}
              onClick={() => selectedFile && onExtractFile(selectedFile)}
              className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                !selectedFile || isExtracting
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white shadow-sm active:scale-[0.99]'
              }`}
            >
              {isExtracting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.scanningAi}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{t.analyzeWithAi}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-6 sm:p-8">
        <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-5">
          {t.howItWorksTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.steps.map((step, idx) => (
            <div key={idx} className="space-y-1.5">
              <h3 className="font-display text-sm sm:text-base font-semibold text-indigo-700 dark:text-teal-300">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
