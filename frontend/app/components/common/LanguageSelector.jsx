'use client';

const LANGUAGES = [
  { code: 'en', name: 'English',   native: 'English',  flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi',     native: 'हिन्दी',    flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil',     native: 'தமிழ்',     flag: '🇮🇳' },
  { code: 'te', name: 'Telugu',    native: 'తెలుగు',    flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada',   native: 'ಕನ್ನಡ',     flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം',   flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi',   native: 'मराठी',     flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali',   native: 'বাংলা',     flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati',  native: 'ગુજરાતી',   flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi',   native: 'ਪੰਜਾਬੀ',    flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu',      native: 'اردو',      flag: '🇵🇰' },
];

export default function LanguageSelector({ value = 'en', onChange }) {
  return (
    <div className="relative">
      <select
        id="language-selector"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="input-glass appearance-none pr-8 cursor-pointer text-xs sm:text-sm"
        aria-label="Select language"
      >
        {LANGUAGES.map((lang) => (
          <option
            key={lang.code}
            value={lang.code}
            className="bg-surface-900 text-surface-200"
          >
            {lang.flag} {lang.native} ({lang.name})
          </option>
        ))}
      </select>
      {/* Dropdown arrow */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
        <svg className="w-4 h-4 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
