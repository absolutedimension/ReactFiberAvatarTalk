import { useState } from "react";

interface NavigationItem {
  label: string;
  href: string;
}

interface NavigationBarProps {
  navigation: NavigationItem[];
  onCTA: () => void;
  isAuthenticated: boolean;
  user?: { name: string; email: string } | null;
  onSignOut?: () => void;
}

export const NavigationBar: React.FC<NavigationBarProps> = ({ navigation, onCTA, isAuthenticated, user, onSignOut }) => {
  // Mock profile for now
  // const profile = null; 
  const subscriptionBadge = null;

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-brand-teal100 text-brand-dark backdrop-blur-md border-b border-brand-primary/20">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center">
          <img src="/logo/logo-noback.png" alt="Hear Me Now logo" className="h-10 w-auto" />{subscriptionBadge}
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 text-xs font-semibold uppercase tracking-wide md:flex">
          {navigation.map(item => (
            <a key={item.label} href={item.href} className="text-brand-dark/80 transition hover:text-brand-primary">
              {item.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA Button / User Profile */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-brand-dark">
                {user.name}
              </span>
              <button
                onClick={onSignOut}
                className="text-xs font-semibold uppercase tracking-wide text-brand-grey500 hover:text-brand-primary transition"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={onCTA}
              className="inline-flex items-center rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-white shadow-hover hover:bg-brand-secondary"
            >
              Join
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
          {isAuthenticated && user ? (
             <button
                onClick={onSignOut}
                className="inline-flex items-center rounded-full bg-brand-grey100 px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-brand-grey200"
              >
                Sign Out
              </button>
          ) : (
            <button
              onClick={onCTA}
              className="inline-flex items-center rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-hover hover:bg-brand-secondary"
            >
              Join
            </button>
          )}
          <button
            onClick={toggleMenu}
            className="inline-flex items-center justify-center rounded-lg p-2 text-brand-dark hover:bg-brand-primary/10 transition-colors"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-brand-primary/20 bg-brand-teal100">
          <div className="mx-auto max-w-6xl px-6 py-4 space-y-3">
            {navigation.map(item => (
              <a
                key={item.label}
                href={item.href}
                onClick={closeMenu}
                className="block text-xs font-semibold uppercase tracking-wide text-brand-dark/80 transition hover:text-brand-primary py-2"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
