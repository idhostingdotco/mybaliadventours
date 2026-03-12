import { Phone, Mail, MessageCircle, Clock } from "lucide-react";

interface ContactInfo {
  email?: string;
  phone?: string;
  whatsapp?: string;
  support_hours?: string;
}

interface TourContactInfoProps {
  contactInfo?: ContactInfo;
}

export function TourContactInfo({ contactInfo }: TourContactInfoProps) {
  // Check if we have any contact data
  const hasContactData = contactInfo && (
    contactInfo.email || 
    contactInfo.phone || 
    contactInfo.whatsapp || 
    contactInfo.support_hours
  );

  if (!hasContactData) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl p-8 border border-orange-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Still have questions?</h2>
      <p className="text-gray-700 mb-6">Our team is here to help you plan the perfect adventure</p>
      
      <div className="grid md:grid-cols-2 gap-4">
        {contactInfo.email && (
          <div className="bg-white rounded-lg p-4 flex items-start gap-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
              <Mail className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Email Us</h3>
              <a href={`mailto:${contactInfo.email}`} className="text-orange-600 hover:text-orange-700 text-sm">
                {contactInfo.email}
              </a>
            </div>
          </div>
        )}

        {contactInfo.phone && (
          <div className="bg-white rounded-lg p-4 flex items-start gap-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
              <Phone className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Call Us</h3>
              <a href={`tel:${contactInfo.phone}`} className="text-orange-600 hover:text-orange-700 text-sm">
                {contactInfo.phone}
              </a>
            </div>
          </div>
        )}

        {contactInfo.whatsapp && (
          <div className="bg-white rounded-lg p-4 flex items-start gap-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">WhatsApp</h3>
              <a 
                href={`https://wa.me/${contactInfo.whatsapp.replace(/[^0-9]/g, '')}`} 
                className="text-green-600 hover:text-green-700 text-sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                {contactInfo.whatsapp}
              </a>
            </div>
          </div>
        )}

        {contactInfo.support_hours && (
          <div className="bg-white rounded-lg p-4 flex items-start gap-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Support Hours</h3>
              <p className="text-gray-600 text-sm">{contactInfo.support_hours}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
