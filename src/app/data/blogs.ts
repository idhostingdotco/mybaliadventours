export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  author: {
    name: string;
    avatar: string;
  };
  category: string;
  date: string;
  readTime: string;
  featured: boolean;
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    title: "10 Hidden Waterfalls in Bali You Must Visit",
    slug: "hidden-waterfalls-bali",
    excerpt: "Discover the most stunning and lesser-known waterfalls across Bali, from the jungles of Ubud to the cliffs of North Bali.",
    content: `
      <h2>Introduction</h2>
      <p>Bali is renowned for its stunning waterfalls, but beyond the popular spots like Tegenungan, there are countless hidden gems waiting to be discovered. In this guide, we'll take you through 10 breathtaking waterfalls that offer a more intimate experience with nature.</p>
      
      <h2>1. Tukad Cepung Waterfall</h2>
      <p>Hidden inside a cave, this unique waterfall creates magical light beams during midday. The trek down involves climbing through a small canyon, making it an adventure in itself.</p>
      <p>Location: Bangli Regency<br>Best time to visit: 10 AM - 12 PM for the best light</p>
      
      <h2>2. Sekumpul Waterfall</h2>
      <p>Often called the most beautiful waterfall in Bali, Sekumpul is actually a cluster of 7 waterfalls. The trek is challenging but absolutely worth it.</p>
      <p>Location: North Bali<br>Trek difficulty: Moderate to difficult</p>
      
      <h2>3. Tibumana Waterfall</h2>
      <p>A peaceful alternative to the crowded Tegenungan, Tibumana offers a serene swimming spot surrounded by lush greenery.</p>
      
      <h2>4. Nungnung Waterfall</h2>
      <p>Standing at 50 meters tall, Nungnung is one of Bali's highest waterfalls. Be prepared for 509 steps down (and back up!).</p>
      
      <h2>5. Leke Leke Waterfall</h2>
      <p>A hidden gem near Munduk, this waterfall is perfect for those seeking tranquility and stunning photo opportunities.</p>
      
      <h2>6. Kanto Lampo Waterfall</h2>
      <p>Famous for its tiered rock formations, this waterfall creates beautiful cascading effects perfect for photography.</p>
      
      <h2>7. Aling-Aling Waterfall</h2>
      <p>Adventure seekers will love this spot - you can cliff jump and slide down natural water slides!</p>
      
      <h2>8. Goa Rang Reng Waterfall</h2>
      <p>Another cave waterfall, offering a unique perspective and cooler temperatures.</p>
      
      <h2>9. Banyumala Twin Waterfalls</h2>
      <p>Two waterfalls flowing side by side, creating a picturesque scene in North Bali.</p>
      
      <h2>10. Dusun Kuning Waterfall</h2>
      <p>The least crowded on this list, offering an authentic jungle waterfall experience.</p>
      
      <h2>Tips for Visiting</h2>
      <ul>
        <li>Visit early morning to avoid crowds</li>
        <li>Wear proper hiking shoes with good grip</li>
        <li>Bring swimwear and a change of clothes</li>
        <li>Respect local customs and nature</li>
        <li>Hire a local guide for the more remote waterfalls</li>
      </ul>
      
      <h2>Conclusion</h2>
      <p>These hidden waterfalls showcase Bali's natural beauty beyond the tourist trail. Each offers a unique experience, from cave waterfalls to cliff jumping spots. Start your waterfall adventure today!</p>
    `,
    image: "https://images.unsplash.com/photo-1558699692-65505eece6d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwd2F0ZXJmYWxsJTIwbmF0dXJlfGVufDF8fHx8MTc3Mjc3MjM0Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    author: {
      name: "Sarah Johnson",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
    },
    category: "Nature & Adventure",
    date: "March 1, 2026",
    readTime: "8 min read",
    featured: true
  },
  {
    id: 2,
    title: "A Complete Guide to Balinese Temple Etiquette",
    slug: "balinese-temple-etiquette",
    excerpt: "Learn the dos and don'ts of visiting Bali's sacred temples, from proper dress code to offering customs.",
    content: `
      <h2>Understanding Balinese Temples</h2>
      <p>Temples in Bali are sacred spaces where locals worship and perform ceremonies. As a visitor, it's important to show respect and follow proper etiquette.</p>
      
      <h2>Dress Code</h2>
      <p>Always wear a sarong and sash when entering temple grounds. Many temples provide these for rent at the entrance.</p>
      
      <h2>Best Temples to Visit</h2>
      <ul>
        <li>Tanah Lot - Iconic sea temple</li>
        <li>Uluwatu Temple - Clifftop sunset views</li>
        <li>Tirta Empul - Holy water temple</li>
        <li>Besakih - Mother temple of Bali</li>
      </ul>
      
      <h2>Respectful Behavior</h2>
      <p>Remove shoes before entering inner sanctums, don't stand higher than priests during ceremonies, and ask before taking photos of worshippers.</p>
    `,
    image: "https://images.unsplash.com/photo-1615804608072-29d3d68d6fa1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdGVtcGxlJTIwY2VyZW1vbnl8ZW58MXx8fHwxNzcyNzc2NjYxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    author: {
      name: "Made Astawa",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
    },
    category: "Culture & Traditions",
    date: "February 28, 2026",
    readTime: "6 min read",
    featured: true
  },
  {
    id: 3,
    title: "Best Time to Visit Bali: A Month-by-Month Guide",
    slug: "best-time-visit-bali",
    excerpt: "Planning your Bali trip? Discover the best months to visit based on weather, festivals, and crowd levels.",
    content: `
      <h2>Understanding Bali's Seasons</h2>
      <p>Bali has two main seasons: dry season (April-September) and wet season (October-March).</p>
      
      <h2>Peak Season: July-August</h2>
      <p>Best weather but most crowded and expensive. Book accommodations early.</p>
      
      <h2>Shoulder Season: April-June, September</h2>
      <p>Perfect balance of good weather and fewer crowds. Ideal for most travelers.</p>
      
      <h2>Wet Season: October-March</h2>
      <p>Lower prices and lush landscapes, but expect afternoon rain showers.</p>
    `,
    image: "https://images.unsplash.com/photo-1608335715837-1994a535d5c3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwcmljZSUyMHRlcnJhY2UlMjBzdW5yaXNlfGVufDF8fHx8MTc3Mjc5NzA0M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    author: {
      name: "David Chen",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop"
    },
    category: "Travel Planning",
    date: "February 25, 2026",
    readTime: "5 min read",
    featured: false
  },
  {
    id: 4,
    title: "Ubud Food Guide: 15 Must-Try Restaurants",
    slug: "ubud-food-guide",
    excerpt: "From traditional warungs to fine dining, explore the best culinary experiences Ubud has to offer.",
    content: `
      <h2>Why Ubud is a Food Paradise</h2>
      <p>Ubud has become Bali's culinary capital, offering everything from authentic Balinese cuisine to international fine dining.</p>
      
      <h2>Traditional Balinese</h2>
      <p>Try Babi Guling at Ibu Oka, or visit Bebek Bengal for crispy duck.</p>
      
      <h2>Healthy & Vegan Options</h2>
      <p>Clear Cafe, Alchemy, and Sayuri Healing Food offer nutritious plant-based meals.</p>
    `,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwZm9vZHxlbnwxfHx8fDE3NzI3OTcwNDV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    author: {
      name: "Emma Wilson",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop"
    },
    category: "Food & Dining",
    date: "February 20, 2026",
    readTime: "7 min read",
    featured: false
  },
  {
    id: 5,
    title: "Surfing in Bali: Beginner's Guide to the Best Beaches",
    slug: "surfing-bali-beginners",
    excerpt: "New to surfing? Learn where to catch your first wave and which beaches are perfect for beginners.",
    content: `
      <h2>Best Beginner Surf Spots</h2>
      <p>Kuta Beach, Legian, and Seminyak offer gentle waves perfect for learning.</p>
      
      <h2>Surf Schools</h2>
      <p>We recommend Odysseys Surf School and Rip Curl School of Surf for quality instruction.</p>
      
      <h2>Best Season for Beginners</h2>
      <p>April to October offers the most consistent waves with offshore winds.</p>
    `,
    image: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwc3VyZmluZ3xlbnwxfHx8fDE3NzI3OTcwNDV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    author: {
      name: "Jake Morrison",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
    },
    category: "Water Sports",
    date: "February 15, 2026",
    readTime: "6 min read",
    featured: false
  },
  {
    id: 6,
    title: "Digital Nomad Guide to Canggu",
    slug: "digital-nomad-canggu",
    excerpt: "Everything you need to know about living and working remotely in Bali's hippest beach town.",
    content: `
      <h2>Why Canggu?</h2>
      <p>Fast WiFi, coworking spaces, beach lifestyle, and a thriving digital nomad community.</p>
      
      <h2>Best Coworking Spaces</h2>
      <p>Dojo Bali, Tropical Nomad, and Outpost offer excellent facilities and networking.</p>
      
      <h2>Cost of Living</h2>
      <p>Budget $1500-3000/month including accommodation, food, and coworking.</p>
    `,
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwbm9tYWQlMjBiZWFjaHxlbnwxfHx8fDE3NzI3OTcwNDZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    author: {
      name: "Alex Rivera",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop"
    },
    category: "Lifestyle",
    date: "February 10, 2026",
    readTime: "9 min read",
    featured: true
  }
];
