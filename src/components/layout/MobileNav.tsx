import { NavLink } from "react-router-dom";
import { Heart, History, House, Settings } from "lucide-react";
import { useUpdates } from "../../app/updates";

const items = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/tools/favorites", label: "Favorites", icon: Heart, end: false },
  { to: "/tools/history", label: "History", icon: History, end: false },
  { to: "/setting", label: "Settings", icon: Settings, end: false },
];

export function MobileNav() {
  const { hasUpdate } = useUpdates();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/95 px-2 pt-2 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] backdrop-blur-xl pb-[calc(env(safe-area-inset-bottom)+0.5rem)] dark:border-slate-800 dark:bg-slate-900/95 sm:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                  : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
              }`
            }
          >
            <span className="relative inline-flex">
              <Icon size={19} strokeWidth={2} />
              {to === "/setting" && hasUpdate && (
                <span
                  aria-label="Update available"
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500 dark:border-slate-900"
                />
              )}
            </span>
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
