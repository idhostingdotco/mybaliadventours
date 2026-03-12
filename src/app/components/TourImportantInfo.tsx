import { AlertCircle } from "lucide-react";

interface ImportantInfo {
  title: string;
  description: string;
}

interface TourImportantInfoProps {
  importantInfo?: ImportantInfo[];
}

export function TourImportantInfo({ importantInfo }: TourImportantInfoProps) {
  // Filter out empty entries and validate data
  const validInfo = importantInfo?.filter(info => {
    const isValid = info && 
      typeof info === 'object' &&
      info.title && 
      info.title.trim() !== '' && 
      info.description && 
      info.description.trim() !== '';
      
    return isValid;
  });

  // If we have database content, use it
  if (validInfo && validInfo.length > 0) {
    const iconColors = [
      { bg: 'bg-orange-100', text: 'text-orange-600' },
      { bg: 'bg-orange-100', text: 'text-orange-600' },
      { bg: 'bg-orange-100', text: 'text-orange-600' },
      { bg: 'bg-orange-100', text: 'text-orange-600' },
      { bg: 'bg-orange-100', text: 'text-orange-600' },
    ];

    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Important Information</h2>
        
        <div className="space-y-4">
          {validInfo.map((info, index) => {
            const colorSet = iconColors[index % iconColors.length];
            
            return (
              <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0">
                    <div className={`w-10 h-10 rounded-full ${colorSet.bg} flex items-center justify-center`}>
                      <AlertCircle className={`w-5 h-5 ${colorSet.text}`} />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg mb-3">{info.title}</h3>
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                      {info.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Return null to let parent component show fallback
  return null;
}