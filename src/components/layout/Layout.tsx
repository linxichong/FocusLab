import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '@/app/themeContext';

const navItems = [
  { to: '/', label: '首页', end: true },
  { to: '/train', label: '训练' },
  { to: '/exercises', label: '练习' },
  { to: '/history', label: '历史' },
  { to: '/settings', label: '设置' },
];

export function Layout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-surface/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-5xl flex items-center justify-between px-4 h-14">
          <span className="font-semibold tracking-tight">FocusLab</span>
          <nav className="flex items-center gap-1" aria-label="主导航">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    isActive ? 'bg-accent/15 text-accent' : 'text-muted hover:text-text'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={toggleTheme}
              className="ml-2 rounded-lg px-3 py-1.5 text-sm text-muted hover:text-text transition-colors"
              aria-label="切换主题"
            >
              {theme === 'dark' ? '浅色' : '深色'}
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
