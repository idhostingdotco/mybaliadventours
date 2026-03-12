interface TourWhatWeDoProps {
  whatWeDo?: string[];
}

export function TourWhatWeDo({ whatWeDo }: TourWhatWeDoProps) {
  // If we have database content, use it
  if (whatWeDo && whatWeDo.length > 0 && whatWeDo.some(item => item.trim() !== '')) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">What we do</h2>
        <div className="prose prose-gray max-w-none">
          <ul className="space-y-3">
            {whatWeDo.filter(item => item.trim() !== '').map((activity, index) => (
              <li key={index} className="text-gray-700 leading-relaxed flex items-start gap-3">
                <span className="text-orange-600 font-bold mt-1">•</span>
                <span>{activity}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  // Fallback hardcoded content
  return null;
}
