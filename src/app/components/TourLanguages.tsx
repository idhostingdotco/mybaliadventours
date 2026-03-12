import { Languages } from "lucide-react";

interface TourLanguagesProps {
  languages?: string[];
}

export function TourLanguages({ languages }: TourLanguagesProps) {
  // If we have database content, use it
  if (languages && languages.length > 0 && languages.some(lang => lang.trim() !== '')) {
    const validLanguages = languages.filter(lang => lang.trim() !== '');
    
    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Languages className="w-6 h-6" />
          Languages offered
        </h2>
        <div className="flex flex-wrap gap-2">
          {validLanguages.map((lang, index) => (
            <span key={index} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
              {lang}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // Fallback hardcoded content
  return null;
}
