
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
  type ReactElement,
} from "react";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  type LucideIcon,
} from "lucide-react";

import { cn } from "../lib/utils";

// =========================
// 1. Types
// =========================

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  title?: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

type ToastExtraOptions = Pick<ToastOptions, "duration">;

interface ToastFunction {
  (options?: ToastOptions): number;

  success: (
    title?: string,
    description?: string,
    opts?: ToastExtraOptions
  ) => number;

  error: (
    title?: string,
    description?: string,
    opts?: ToastExtraOptions
  ) => number;

  info: (
    title?: string,
    description?: string,
    opts?: ToastExtraOptions
  ) => number;
}

interface UIContextValue {
  toast: ToastFunction;
  dismiss: (id: number) => void;
}

interface ToastViewportProps {
  toasts: ToastItem[];
  dismiss: (id: number) => void;
}

// =========================
// 2. Context
// =========================

const UIContext = createContext<UIContextValue | undefined>(undefined);

// =========================
// 3. Toast Variants
// =========================

const VARIANTS: Record<
  ToastVariant,
  {
    icon: LucideIcon;
    iconClass: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    iconClass: "text-[var(--success)] bg-[var(--accent-soft)]",
  },

  error: {
    icon: AlertCircle,
    iconClass: "text-[var(--danger)] bg-[#F8E3E0]",
  },

  info: {
    icon: Info,
    iconClass: "text-[var(--accent-strong)] bg-[var(--accent-soft)]",
  },
};

// =========================
// 4. Generate ID
// =========================

let _id = 0;

const nextId = (): number => ++_id;

// =========================
// 5. UI Provider
// =========================

export function UIProvider({
  children,
}: PropsWithChildren): ReactElement {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const timers = useRef(
    new Map<number, ReturnType<typeof setTimeout>>()
  );

  // Remove toast
  const dismiss = useCallback((id: number): void => {
    setToasts((prev) => prev.filter((t) => t.id !== id));

    const timer = timers.current.get(id);

    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  // Create toast
  const createToast = useCallback(
    (options: ToastOptions = {}): number => {
      const {
        title,
        description,
        variant = "info",
        duration = 4200,
      } = options;

      const id = nextId();

      setToasts((prev) => [
        ...prev,
        {
          id,
          title,
          description,
          variant,
        },
      ]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          dismiss(id);
        }, duration);

        timers.current.set(id, timer);
      }

      return id;
    },
    [dismiss]
  );

  // Convenience helpers
  const toast = useMemo<ToastFunction>(
    () =>
      Object.assign(createToast, {
        success: (
          title?: string,
          description?: string,
          opts?: ToastExtraOptions
        ) =>
          createToast({
            title,
            description,
            variant: "success",
            ...opts,
          }),

        error: (
          title?: string,
          description?: string,
          opts?: ToastExtraOptions
        ) =>
          createToast({
            title,
            description,
            variant: "error",
            ...opts,
          }),

        info: (
          title?: string,
          description?: string,
          opts?: ToastExtraOptions
        ) =>
          createToast({
            title,
            description,
            variant: "info",
            ...opts,
          }),
      }),
    [createToast]
  );

  // Cleanup timers when provider unmounts
  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      timers.current.clear();
    };
  }, []);

  return (
    <UIContext.Provider value={{ toast, dismiss }}>
      {children}

      <ToastViewport toasts={toasts} dismiss={dismiss} />
    </UIContext.Provider>
  );
}

// =========================
// 6. Custom Hooks
// =========================

export function useToast(): ToastFunction {
  const ctx = useContext(UIContext);

  if (!ctx) {
    throw new Error("useToast must be used inside UIProvider");
  }

  return ctx.toast;
}

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);

  if (!ctx) {
    throw new Error("useUI must be used inside UIProvider");
  }

  return ctx;
}

// =========================
// 7. Toast Viewport
// =========================

function ToastViewport({
  toasts,
  dismiss,
}: ToastViewportProps): ReactElement {
  return (
    <div className="pointer-events-none fixed top-5 right-5 z-50 flex flex-col gap-2.5 w-[360px] max-w-[calc(100vw-32px)]">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const variant = VARIANTS[t.variant] || VARIANTS.info;
          const Icon = variant.icon;

          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: -8,
                scale: 0.97,
                transition: { duration: 0.18 },
              }}
              transition={{
                type: "spring",
                duration: 0.4,
                bounce: 0.18,
              }}
              className="pointer-events-auto bg-[var(--surface)] border border-[var(--border)] shadow-hover rounded-2xl p-3.5 flex items-start gap-3"
            >
              <div
                className={cn(
                  "h-8 w-8 shrink-0 rounded-xl flex items-center justify-center",
                  variant.iconClass
                )}
              >
                <Icon size={15} />
              </div>

              <div className="flex-1 min-w-0">
                {t.title && (
                  <div className="text-sm font-semibold text-[var(--ink)] leading-tight">
                    {t.title}
                  </div>
                )}

                {t.description && (
                  <div className="text-xs text-[var(--ink-muted)] mt-0.5 leading-snug">
                    {t.description}
                  </div>
                )}
              </div>

              <button
                onClick={() => dismiss(t.id)}
                className="h-7 w-7 rounded-full hover:bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
                aria-label="Dismiss"
              >
                <X size={13} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}