# Database Setup

This folder contains the database schema and migration files for Bali Adventours.

---

## 🚀 Quick Start (For New Installations)

**If you're installing for the first time**, you only need ONE file:

### **`schema.sql`** ⭐ START HERE

This is the complete, production-ready database schema. It includes:
- All tables (tours, bookings, users, reviews, blog, etc.)
- Row Level Security (RLS) policies
- Database functions and triggers
- Proper relationships and constraints

**How to use:**
1. Open your Supabase project
2. Go to **SQL Editor**
3. Copy the contents of **`schema.sql`**
4. Paste and **Run**
5. ✅ Done! Your database is ready

**See `/INSTALLATION.md` for detailed step-by-step instructions.**

---

## 📁 Other Files in This Folder

All other `.sql` files are **historical migrations** used during development. 

**You don't need them** for a fresh installation - they're already included in `schema.sql`.

### Migration Files (Historical - Already Applied)
- `COMPLETE_FIX_UPDATED.sql` - Bug fixes (already in schema.sql)
- `migrate-tours.sql` - Data migration (for dev)
- `upsert-tours.sql` - Tour updates (for dev)
- `add-packages-pricing.sql` - Package pricing (already in schema.sql)
- `add_payment_settings.sql` - Payment settings (already in schema.sql)
- `blog_system_migration*.sql` - Blog setup (already in schema.sql)
- `fix-*` and `diagnose-*` - Development troubleshooting

**These are kept for reference only.**

---

## 🔧 Database Structure

The `schema.sql` file creates these main tables:

### Core Tables
- **`tours`** - Tour packages and details
- **`bookings`** - Customer bookings
- **`users`** - User accounts (customers + admins)
- **`reviews`** - Tour reviews and ratings
- **`blog_posts`** - Blog articles
- **`tour_addons`** - Additional services
- **`tour_availability`** - Calendar availability
- **`wishlist`** - Customer saved tours
- **`payment_settings`** - Payment configuration

### Security
- **Row Level Security (RLS)** enabled on all tables
- **Policies** for admin vs customer access
- **Authentication** via Supabase Auth
- **Triggers** for automatic user creation

---

## ⚠️ Important Notes

### Before You Begin
1. **Backup First**: If you're modifying an existing database, back it up
2. **Fresh Install**: For new setups, just run `schema.sql`
3. **Don't Run Multiple**: Don't run migration files if you already ran `schema.sql`

### After Running schema.sql
1. Create your first admin user (see `/CREATE_ADMIN_USER.md`)
2. Configure email functions (see `/BREVO_SETUP_GUIDE.md`)
3. Add your first tours via Admin Dashboard

---

## 🆘 Troubleshooting

### "Error: relation already exists"
**Cause**: You're trying to run `schema.sql` on a database that already has tables.

**Solution**: 
- For fresh install: Drop the database and recreate
- For updates: Don't run `schema.sql` again

### "Permission denied for schema public"
**Cause**: User doesn't have proper permissions.

**Solution**:
- Make sure you're running as the database owner
- Check Supabase project permissions

### "Function already exists"
**Cause**: Running migrations multiple times.

**Solution**:
- Use `CREATE OR REPLACE FUNCTION` (already in schema.sql)
- Or drop functions first if needed

---

## 📚 Learn More

- **Installation Guide**: `/INSTALLATION.md`
- **Database Schema Diagram**: Contact support for ERD
- **API Documentation**: See Supabase auto-generated docs
- **Customization**: Safe to add your own tables/columns

---

## 🔐 Security Best Practices

The database is configured with:
- ✅ RLS enabled on all public tables
- ✅ Separate policies for admin/customer access
- ✅ Secure password hashing (via Supabase Auth)
- ✅ SQL injection protection
- ✅ Proper foreign key constraints

**Keep it secure:**
- Never disable RLS on public tables
- Always use parameterized queries
- Keep your Supabase keys secret
- Regularly update Supabase

---

**Need Help?** 
- Check `/INSTALLATION.md` for setup instructions
- Contact support via CodeCanyon item page
- Review Supabase logs for specific errors

---

**Last Updated**: March 12, 2026  
**Version**: 1.0.0
