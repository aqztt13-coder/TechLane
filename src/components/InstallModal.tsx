import React from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

interface InstallModalProps {
  open: boolean;
  isIOS: boolean;
  onClose: () => void;
}

export const InstallModal: React.FC<InstallModalProps> = ({
  open,
  isIOS,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="تثبيت تطبيق تيك لين"
    >
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-[#E0E3E6] dark:border-slate-800 max-h-[85dvh] overflow-y-auto overscroll-contain flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="أيقونة تيك لين" className="w-11 h-11 rounded-xl shadow-sm" />
            <div>
              <h2 className="font-display text-xl text-[#191C1E] dark:text-white">
                تثبيت تيك لين
              </h2>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                تطبيق مستقل · يعمل بدون إنترنت
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق تعليمات التثبيت"
            className="w-8 h-8 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <div className="bg-[#F8FAFC] dark:bg-slate-800 rounded-xl p-4 text-xs text-[#191C1E] dark:text-slate-200 flex flex-col gap-2.5 leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[#2563EB]">
              <Share className="w-4 h-4" aria-hidden="true" />
              <span>التثبيت على iPhone أو iPad (سفاري)</span>
            </div>
            <p>
              1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط متصفح Safari.
            </p>
            <p>
              2. مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
            </p>
            <p>
              3. اضغط <strong>إضافة (Add)</strong> لتشغيل متجر تيك لين بملء الشاشة في أي وقت.
            </p>
          </div>
        ) : (
          <div className="bg-[#F8FAFC] dark:bg-slate-800 rounded-xl p-4 text-xs text-[#191C1E] dark:text-slate-200 flex flex-col gap-2.5 leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[#2563EB]">
              <Smartphone className="w-4 h-4" aria-hidden="true" />
              <span>التثبيت عبر قائمة المتصفح</span>
            </div>
            <p>
              افتح قائمة المتصفح (أو ابحث عن أيقونة{' '}
              <Download className="w-3.5 h-3.5 inline text-[#2563EB]" aria-hidden="true" />{' '}
              التثبيت في شريط العنوان) ثم اختر{' '}
              <strong>تثبيت تطبيق تيك لين</strong>.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-full bg-[#2563EB] text-white text-sm font-bold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
        >
          حسناً، فهمت
        </button>
      </div>
    </div>
  );
};
