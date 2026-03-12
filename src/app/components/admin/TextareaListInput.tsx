import { useState, useEffect } from 'react';
import { Info } from 'lucide-react';

interface TextareaListInputProps {
  value: string[];
  onChange: (items: string[]) => void;
  label: string;
  placeholder?: string;
  helpText?: string;
  rows?: number;
}

export function TextareaListInput({ 
  value, 
  onChange, 
  label, 
  placeholder = 'Enter items (one per line)', 
  helpText = 'Each line will be one item in the list',
  rows = 6 
}: TextareaListInputProps) {
  // Convert array to text on mount
  const [textValue, setTextValue] = useState('');

  useEffect(() => {
    // Only set initial value if textValue is empty and value has items
    if (textValue === '' && value && Array.isArray(value) && value.length > 0 && value.some(v => v && v.trim())) {
      setTextValue(value.filter(v => v && v.trim()).join('\n'));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setTextValue(newText);
    
    // Convert text to array (each line is one item)
    const lines = newText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    onChange(lines);
  };

  const itemCount = textValue.split('\n').filter(line => line.trim()).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-gray-900">
          {label}
        </label>
        <span className="text-xs text-gray-500">
          {itemCount} item{itemCount !== 1 ? 's' : ''}
        </span>
      </div>
      
      <textarea
        value={textValue}
        onChange={handleChange}
        rows={rows}
        placeholder={placeholder}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-y font-mono text-sm"
      />
      
      <div className="flex items-start gap-2 text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded-lg p-3">
        <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
        <p>{helpText}</p>
      </div>
    </div>
  );
}
