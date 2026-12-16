import { AppTheme } from '../types';

interface ThemeSelectorProps {
  theme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
}

const themes: { id: AppTheme; label: string }[] = [
  { id: 'sapphire', label: 'Sapphire' },
  { id: 'amethyst', label: 'Amethyst' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'rose-gold', label: 'Rose gold' },
];

export default function ThemeSelector({ theme, onThemeChange }: ThemeSelectorProps) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label="Background theme">
      <span className="text-[10px] uppercase tracking-wider text-slate-400">Theme</span>
      {themes.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`theme-swatch theme-swatch--${option.id}`}
          aria-label={`${option.label} theme`}
          aria-pressed={theme === option.id}
          title={option.label}
          onClick={() => onThemeChange(option.id)}
        />
      ))}
    </div>
  );
}
