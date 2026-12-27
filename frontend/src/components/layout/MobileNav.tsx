import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Settings, X } from "lucide-react";
import type { ReactElement } from "react";

import { NAV_ENTRIES } from "./navigation";
import AILogo from "./AILogo";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/utils";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

// Slide-in navigation drawer for viewports below the md breakpoint.
export function MobileNav({ open, onClose }: MobileNavProps): ReactElement {
  const { user, logout } = useAuth();
  const displayName = (user && user.name) || "Account";
  const displayEmail = (user && user.email) || "";
  const userInitial = user && user.name ? user.name.charAt(0).toUpperCase() : "R";

  useEffect((): (() => void) | undefined => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return (): void => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  function handleLogout(): void {
    onClose();
    logout();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 md:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-[var(--ink)]/30 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col bg-[var(--surface)] border-r border-[var(--border)] shadow-hover"
          >
            <div className="flex items-center justify-between gap-3 px-4 h-16 border-b border-[var(--border)]">
              <span className="flex items-center gap-2 min-w-0">
                <span className="h-10 w-10 flex items-center justify-center shrink-0">
                  <AILogo />
                </span>
                <span className="font-display text-base font-semibold text-[var(--ink)] truncate">
                  CV Anta
                </span>
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation"
                className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ENTRIES.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }): string =>
                      cn(
                        "flex items-center gap-3 h-11 px-3 rounded-2xl text-sm font-medium transition-colors",
                        isActive
                          ? "bg-blue-600 text-white shadow-card"
                          : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                      )
                    }
                  >
                    <Icon size={18} strokeWidth={2} />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="border-t border-[var(--border)] p-3 space-y-1">
              <NavLink
                to="/settings"
                onClick={onClose}
                className={({ isActive }): string =>
                  cn(
                    "flex items-center gap-3 h-11 px-3 rounded-2xl text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-600 text-white shadow-card"
                      : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                  )
                }
              >
                <Settings size={18} />
                Settings
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 h-11 px-3 rounded-2xl text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition-colors"
              >
                <LogOut size={18} />
                Log out
              </button>

              <div className="flex items-center gap-3 px-3 pt-3 mt-2 border-t border-[var(--border)]">
                <div className="h-9 w-9 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold flex items-center justify-center text-sm shrink-0">
                  {userInitial}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--ink)] truncate">
                    {displayName}
                  </div>
                  {displayEmail && (
                    <div className="text-[11px] text-[var(--ink-muted)] truncate">
                      {displayEmail}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
