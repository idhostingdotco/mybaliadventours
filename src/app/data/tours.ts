export interface Tour {
  id: string;
  title: string;
  location: string;
  price: number;
  originalPrice?: number;
  duration: string;
  rating: number;
  reviewCount: number;
  image: string;
  video?: string; // Optional video URL
  category: string;
  featured?: boolean;
  description?: string;
  highlights?: string[];
  included?: string[];
  notIncluded?: string[];
  itinerary?: { time: string; activity: string; image?: string }[];
  minPerson?: number;
  maxPerson?: number;
}

export const tours: Tour[] = [
  {
    id: "discover-ubud-full-day-journey-with-jungle-swing-P2SNDH",
    title: "Discover Ubud Full Day Journey with Jungle Swing",
    location: "Ubud, Bali",
    price: 45,
    originalPrice: 65,
    duration: "10 hours",
    rating: 4.9,
    reviewCount: 324,
    image: "https://images.unsplash.com/photo-1711241707155-ba44d6dfb630?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwanVuZ2xlJTIwc3dpbmd8ZW58MXx8fHwxNzcyNzc2MTY4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    video: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Sample YouTube video
    category: "Adventure",
    featured: true,
    description: "Experience the best of Ubud in a full-day journey featuring the iconic jungle swing, pristine rice terraces, ancient temples, and traditional villages. This comprehensive tour showcases the cultural heart of Bali while providing thrilling adventure activities.",
    highlights: [
      "Swing through the jungle canopy with stunning valley views",
      "Visit the famous Tegallalang Rice Terraces",
      "Explore sacred temples including Tirta Empul",
      "Walk through traditional Balinese villages",
      "Visit a local coffee plantation",
      "Professional photography assistance at all spots"
    ],
    included: [
      "Hotel pickup and drop-off",
      "Private air-conditioned vehicle",
      "English-speaking driver/guide",
      "All entrance fees",
      "Mineral water",
      "Parking fees"
    ],
    notIncluded: [
      "Personal expenses",
      "Lunch and dinner",
      "Travel insurance",
      "Gratuities (optional)"
    ],
    itinerary: [
      { 
        time: "08:00 AM", 
        activity: "Hotel pickup from your accommodation",
        image: "https://images.unsplash.com/photo-1669545192473-f4d88714fe2f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwaG90ZWwlMjBzdW5zZXQlMjByZXR1cm58ZW58MXx8fHwxNzcyNzkzOTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      { 
        time: "09:00 AM", 
        activity: "Jungle Swing Experience - Soar over lush valleys",
        image: "https://images.unsplash.com/photo-1736259762030-69d6ccff5cca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwanVuZ2xlJTIwc3dpbmclMjBhZHZlbnR1cmV8ZW58MXx8fHwxNzcyNzkzOTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      { 
        time: "11:00 AM", 
        activity: "Tegallalang Rice Terraces - Photo opportunity",
        image: "https://images.unsplash.com/photo-1554689021-c9e70753d301?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwcmljZSUyMHRlcnJhY2VzJTIwdGVnYWxhbGFuZ3xlbnwxfHx8fDE3NzI3OTM5NDV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      { 
        time: "12:30 PM", 
        activity: "Traditional lunch at local restaurant (own expense)",
        image: "https://images.unsplash.com/photo-1682139710677-cb02f6bc4211?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRvbmVzaWFuJTIwZm9vZCUyMGJ1ZmZldCUyMHJlc3RhdXJhbnR8ZW58MXx8fHwxNzcyNzkzOTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      { 
        time: "02:00 PM", 
        activity: "Tirta Empul Temple - Holy spring water temple",
        image: "https://images.unsplash.com/photo-1693649113183-283327208912?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdGVtcGxlJTIwZW50cmFuY2UlMjBtb3JuaW5nfGVufDF8fHx8MTc3Mjc5Mzk0NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      { 
        time: "03:30 PM", 
        activity: "Coffee Plantation visit and tasting",
        image: "https://images.unsplash.com/photo-1558699692-65505eece6d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwd2F0ZXJmYWxsJTIwbmF0dXJlfGVufDF8fHx8MTc3Mjc3MjM0Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      { 
        time: "05:00 PM", 
        activity: "Return to hotel",
        image: "https://images.unsplash.com/photo-1669545192473-f4d88714fe2f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwaG90ZWwlMjBzdW5zZXQlMjByZXR1cm58ZW58MXx8fHwxNzcyNzkzOTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      }
    ],
    minPerson: 1,
    maxPerson: 15
  },
  {
    id: "tanah-lot-sunset-temple-tour",
    title: "Tanah Lot Sunset Temple Tour",
    location: "Tanah Lot, Bali",
    price: 35,
    duration: "6 hours",
    rating: 4.8,
    reviewCount: 542,
    image: "https://images.unsplash.com/photo-1724568834710-d5db3faab7e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdGFuYWglMjBsb3QlMjB0ZW1wbGV8ZW58MXx8fHwxNzcyNzc2MTczfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Cultural",
    featured: true,
    description: "Witness the magical sunset at Tanah Lot, one of Bali's most iconic sea temples.",
    minPerson: 2,
    maxPerson: 20
  },
  {
    id: "mount-batur-sunrise-trekking",
    title: "Mount Batur Sunrise Trekking",
    location: "Mount Batur, Bali",
    price: 55,
    originalPrice: 75,
    duration: "12 hours",
    rating: 4.9,
    reviewCount: 892,
    image: "https://images.unsplash.com/photo-1691505496303-4554525e70f0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwbW91bnQlMjBiYXR1ciUyMHN1bnJpc2V8ZW58MXx8fHwxNzcyNzc2MTc0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Adventure",
    featured: true,
    description: "Trek to the summit of Mount Batur and witness an unforgettable sunrise over the volcanic landscape.",
    minPerson: 2,
    maxPerson: 12
  },
  {
    id: "nusa-penida-island-tour",
    title: "Nusa Penida Island Full Day Tour",
    location: "Nusa Penida, Bali",
    price: 65,
    duration: "12 hours",
    rating: 4.7,
    reviewCount: 456,
    image: "https://images.unsplash.com/photo-1534081333815-ae5019106622?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwc25vcmtlbGluZyUyMGRpdmluZ3xlbnwxfHx8fDE3NzI3NzYxNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Island Hopping",
    description: "Explore the stunning beaches and cliffs of Nusa Penida island.",
    minPerson: 2,
    maxPerson: 15
  },
  {
    id: "ubud-rice-terrace-cultural-tour",
    title: "Ubud Rice Terrace & Cultural Tour",
    location: "Ubud, Bali",
    price: 40,
    duration: "8 hours",
    rating: 4.8,
    reviewCount: 378,
    image: "https://images.unsplash.com/photo-1729673767346-b9970ff56599?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1YnVkJTIwcmljZSUyMHRlcnJhY2V8ZW58MXx8fHwxNzcyNzc2MTY3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Cultural",
    featured: true,
    description: "Immerse yourself in Ubud's cultural heritage and stunning landscapes.",
    minPerson: 1,
    maxPerson: 20
  },
  {
    id: "bali-water-sports-adventure",
    title: "Bali Water Sports Adventure",
    location: "Tanjung Benoa, Bali",
    price: 50,
    originalPrice: 70,
    duration: "4 hours",
    rating: 4.6,
    reviewCount: 289,
    image: "https://images.unsplash.com/photo-1644145051522-cf6ad94771ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwd2F0ZXJmYWxsJTIwYWR2ZW50dXJlfGVufDF8fHx8MTc3Mjc3NjE2OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Water Sports",
    description: "Experience thrilling water sports including jet ski, parasailing, and banana boat.",
    minPerson: 1,
    maxPerson: 10
  },
  {
    id: "sacred-temples-tour",
    title: "Sacred Temples of Bali Tour",
    location: "Various, Bali",
    price: 38,
    duration: "9 hours",
    rating: 4.9,
    reviewCount: 621,
    image: "https://images.unsplash.com/photo-1615804608072-29d3d68d6fa1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdGVtcGxlJTIwdHJhdmVsfGVufDF8fHx8MTc3Mjc3NjE2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Cultural",
    featured: true,
    description: "Visit the most sacred and beautiful temples in Bali.",
    minPerson: 2,
    maxPerson: 20
  },
  {
    id: "monkey-forest-sanctuary-tour",
    title: "Monkey Forest Sanctuary & Ubud Tour",
    location: "Ubud, Bali",
    price: 30,
    duration: "5 hours",
    rating: 4.7,
    reviewCount: 445,
    image: "https://images.unsplash.com/photo-1616207963720-3d78ac5c0682?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwbW9ua2V5JTIwZm9yZXN0fGVufDF8fHx8MTc3NzI3NzEwMjF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Nature",
    description: "Get up close with playful monkeys in their natural sanctuary.",
    minPerson: 1,
    maxPerson: 15
  },
  {
    id: "bali-traditional-cooking-class",
    title: "Bali Traditional Cooking Class",
    location: "Ubud, Bali",
    price: 42,
    duration: "5 hours",
    rating: 4.9,
    reviewCount: 567,
    image: "https://images.unsplash.com/photo-1636549882106-494b8efa2f03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwY29va2luZyUyMGNsYXNzfGVufDF8fHx8MTc3Mjc3NjE3NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Culinary",
    featured: true,
    description: "Learn to cook authentic Balinese dishes with a local chef.",
    minPerson: 2,
    maxPerson: 10
  },
  {
    id: "ayung-river-rafting",
    title: "Ayung River White Water Rafting",
    location: "Ubud, Bali",
    price: 48,
    duration: "6 hours",
    rating: 4.8,
    reviewCount: 734,
    image: "https://images.unsplash.com/photo-1624935957394-428a5f633c14?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwcmFmdGluZyUyMGFkdmVudHVyZXxlbnwxfHx8fDE3NzI3NzYxNzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Adventure",
    description: "Experience thrilling rapids through the jungle and rice fields.",
    minPerson: 2,
    maxPerson: 20
  },
  {
    id: "balinese-spa-wellness",
    title: "Balinese Spa & Wellness Experience",
    location: "Seminyak, Bali",
    price: 60,
    originalPrice: 85,
    duration: "3 hours",
    rating: 4.9,
    reviewCount: 412,
    image: "https://images.unsplash.com/photo-1680669115320-e874dd7dbe08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwc3BhJTIwd2VsbG5lc3N8ZW58MXx8fHwxNzcyNzc2MTc0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Wellness",
    featured: true,
    description: "Relax with traditional Balinese massage and spa treatments.",
    minPerson: 1,
    maxPerson: 8
  },
  {
    id: "bali-cultural-dance-show",
    title: "Bali Cultural Dance Performance",
    location: "Ubud, Bali",
    price: 25,
    duration: "3 hours",
    rating: 4.8,
    reviewCount: 598,
    image: "https://images.unsplash.com/photo-1709614503171-c18df73d4078?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwY3VsdHVyYWwlMjBkYW5jZXxlbnwxfHx8fDE3NzI3NzYxNjl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Cultural",
    description: "Watch traditional Legong, Barong, and Kecak dance performances.",
    minPerson: 1,
    maxPerson: 50
  },
  {
    id: "beach-sunset-tour",
    title: "Romantic Beach Sunset Tour",
    location: "Seminyak, Bali",
    price: 32,
    duration: "4 hours",
    rating: 4.7,
    reviewCount: 321,
    image: "https://images.unsplash.com/photo-1717501787981-d5f28eb2df5f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwc3Vuc2V0JTIwYmVhY2h8ZW58MXx8fHwxNzcyNzc2MTY5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Beach",
    description: "Enjoy stunning sunset views at Bali's most beautiful beaches.",
    minPerson: 2,
    maxPerson: 10
  },
  {
    id: "traditional-village-tour",
    title: "Traditional Balinese Village Tour",
    location: "Penglipuran, Bali",
    price: 28,
    duration: "6 hours",
    rating: 4.8,
    reviewCount: 267,
    image: "https://images.unsplash.com/photo-1738077398088-b56627bd9c3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdHJhZGl0aW9uYWwlMjB2aWxsYWdlfGVufDF8fHx8MTc3Mjc3NjE3Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Cultural",
    description: "Experience authentic Balinese village life and traditions.",
    minPerson: 2,
    maxPerson: 15
  },
  {
    id: "volcano-trekking-adventure",
    title: "Volcano Trekking Adventure",
    location: "Mount Agung, Bali",
    price: 70,
    duration: "14 hours",
    rating: 4.9,
    reviewCount: 189,
    image: "https://images.unsplash.com/photo-1669901529685-8cdba1222953?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdm9sY2FobyUyMGhpa2luZ3xlbnwxfHx8fDE3NzI3NzYxNjl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Adventure",
    description: "Challenge yourself with a trek to Bali's highest volcano peak.",
    minPerson: 2,
    maxPerson: 8
  },
  {
    id: "luxury-beach-resort-day",
    title: "Luxury Beach Resort Day Pass",
    location: "Nusa Dua, Bali",
    price: 55,
    duration: "8 hours",
    rating: 4.7,
    reviewCount: 423,
    image: "https://images.unsplash.com/photo-1729606559548-f1983999e9cd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwYmVhY2glMjByZXNvcnR8ZW58MXx8fHwxNzcyNzc2MTY4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    category: "Beach",
    description: "Enjoy luxury facilities, pools, and private beach access.",
    minPerson: 1,
    maxPerson: 20
  }
];