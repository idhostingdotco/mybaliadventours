# Changelog

All notable changes to Bali Adventours will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-03-12

### 🎉 Initial Release

The first production-ready release of Bali Adventours - Complete Tour Booking Platform.

### ✨ Added

#### **Customer-Facing Features**
- Modern responsive homepage with hero section and featured tours
- Tour listing page with advanced filters (category, price range, duration)
- Comprehensive tour detail pages with package-based pricing
- Complete booking flow (tour selection → add-ons → customer info → payment)
- PayPal payment integration
- Customer authentication portal
- Customer dashboard with booking history
- Wishlist functionality for saving favorite tours
- Customer profile management
- Review and rating system
- Blog system with articles and travel tips
- Search functionality with filters
- Tour comparison feature
- WhatsApp contact widget
- Responsive design for mobile, tablet, and desktop
- About and Contact pages
- Privacy Policy and Terms of Service pages
- Forgot Password and Reset Password flows

#### **Admin Dashboard**
- Modern collapsible sidebar with clean interface
- Secure authentication with role-based access control
- **Tour Management**:
  - Create, read, update, delete tours
  - Clone/duplicate existing tours
  - Package-based tiered pricing (Standard, Premium, VIP)
  - Time slot configuration
  - Image management with ImgBB integration
  - Itinerary builder with day-by-day activities
  - Important information sections
  - FAQ management
  - Location and meeting point details
  - Languages configuration
- **Booking Management**:
  - View all bookings with filters
  - Edit booking details
  - Update booking status (pending, confirmed, completed, cancelled)
  - View customer information
  - Track payments and add-ons
  - Search and filter bookings
- **Review Moderation**:
  - Approve or reject customer reviews
  - View all reviews by tour
  - Manage review visibility
- **Blog Management**:
  - Rich text editor for blog posts
  - Create, edit, delete blog articles
  - Category management
  - Featured image support
  - Publish/draft status
- **Payment Settings**:
  - Configure PayPal credentials
  - Bank transfer details
  - Credit card settings (Stripe-ready)
  - Payment method toggles
- **Add-ons Management**:
  - Create tour add-ons (equipment, meals, transport, etc.)
  - Set add-on pricing
  - Assign add-ons to specific tours
- **Availability Calendar**:
  - Set tour availability dates
  - Block unavailable dates
  - Manage capacity and slots
- **Schedule Calendar**:
  - View upcoming bookings
  - Calendar visualization of tours
  - Booking timeline
- **Analytics Dashboard**:
  - Revenue overview
  - Booking statistics
  - Review ratings summary
  - Popular tours insights
  - Charts and visualizations
- **Communications Page**:
  - Manage email templates
  - Send bulk communications
  - Track email history
- **Site Settings**:
  - Logo and branding customization
  - Email template configuration
  - Site-wide settings
  - Contact information
- **User Management**:
  - View all customers
  - Manage user roles
  - Customer details

#### **Backend & Database**
- Supabase PostgreSQL database integration
- Complete database schema with relationships
- Row Level Security (RLS) policies for data protection
- Supabase Edge Functions for email sending
- KV store for site settings
- Supabase Authentication for user management
- Database migrations and schema versioning

#### **Email Automation**
- Brevo (Sendinblue) email integration
- Automated booking confirmation emails
- Booking status change notifications
- Trip reminder emails (1 day before tour)
- Review request emails (1 day after tour)
- Vercel Cron job for daily automated emails (9:00 AM UTC)
- Customizable email templates via admin panel
- Email branding with logo support

#### **Payment Integration**
- PayPal checkout integration
- Bank transfer support
- Credit card payment structure (Stripe-ready)
- Payment settings management
- Secure payment processing

#### **Advanced Features**
- Package-based pricing with 3 tiers per tour
- Time slot booking system
- Add-ons system for tour extras
- Tour comparison (up to 3 tours)
- Abandoned booking recovery
- Automated review request system
- Customer wishlist
- Image optimization and hosting (ImgBB)
- Responsive mobile-first design
- SEO-friendly structure

#### **Security & Performance**
- JWT-based authentication via Supabase
- Password hashing and secure storage
- Role-based access control (Admin vs Customer)
- Row Level Security policies on all tables
- HTTPS enforcement
- SQL injection protection
- XSS protection
- CORS configuration
- Environment variable protection
- Image CDN integration

#### **Documentation**
- Comprehensive README with feature overview
- Deployment guide for Vercel/Netlify
- Brevo email setup guide
- PayPal integration guide
- Vercel Cron setup instructions
- Admin user creation guide
- Tour management guide
- Database schema documentation
- Project summary and feature list

### 🛠️ Technical Stack

- **Frontend**: React 18.3.1, TypeScript 5.x, Tailwind CSS 4.1
- **Routing**: React Router 7.13
- **UI Components**: Radix UI, Lucide Icons
- **Forms**: React Hook Form 7.55
- **Charts**: Recharts 2.15
- **Notifications**: Sonner 2.0
- **Rich Text**: TipTap 3.20
- **Payment**: PayPal React SDK 9.0
- **Backend**: Supabase 2.98
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Email**: Brevo API
- **Image Hosting**: ImgBB API
- **Build Tool**: Vite 6.3
- **Deployment**: Vercel (recommended)

### 📦 Included Files

- Complete source code
- Database schema (`/database/schema.sql`)
- Environment variable templates
- Documentation and setup guides
- Admin and customer authentication
- Example tour data structure

### 🎯 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

### 📝 Known Limitations

- Stripe payment integration requires additional setup
- Multi-language support not included (English only)
- No mobile native app (web-only)
- Email deliverability requires proper SPF/DKIM configuration

---

## Future Roadmap

### Planned for v1.1.0
- [ ] Stripe payment integration (full implementation)
- [ ] Enhanced analytics with export capabilities
- [ ] Customer loyalty program
- [ ] Coupon and discount system
- [ ] Multi-currency support
- [ ] Automated backup system

### Planned for v1.2.0
- [ ] Multi-language support (i18n)
- [ ] SMS notifications
- [ ] Customer chat support
- [ ] Advanced reporting
- [ ] Tour packages/bundles
- [ ] Gift certificates

### Planned for v2.0.0
- [ ] Mobile app (React Native)
- [ ] Advanced booking rules
- [ ] Integration with booking platforms (Viator, GetYourGuide)
- [ ] AI-powered tour recommendations
- [ ] Video tours
- [ ] Virtual reality previews

---

## Support

- **Documentation**: See `/README.md` and related guides
- **Support Period**: 6 months from purchase
- **Updates**: Free bug fixes and security patches
- **Contact**: Via CodeCanyon item support page

---

## License

Licensed under CodeCanyon Regular License. See `LICENSE.md` for full terms.

---

**Built with ❤️ for the travel industry**

*For detailed installation instructions, see `INSTALLATION.md`*
