# 📦 Installation Guide - Bali Adventours

Welcome! This guide will help you install and set up Bali Adventours on your own server or hosting.

**Estimated Setup Time**: 30-45 minutes

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Step-by-Step Installation](#step-by-step-installation)
4. [Configuration](#configuration)
5. [First Admin User](#first-admin-user)
6. [Deployment](#deployment)
7. [Troubleshooting](#troubleshooting)
8. [Next Steps](#next-steps)

---

## ✅ Prerequisites

Before you begin, make sure you have:

### Required Accounts (All Free Tiers Available)

- [ ] **Supabase Account** - [Sign up](https://supabase.com) (Database & Auth)
- [ ] **Brevo Account** - [Sign up](https://www.brevo.com) (Email service)
- [ ] **ImgBB Account** - [Sign up](https://imgbb.com) (Image hosting)
- [ ] **Vercel Account** - [Sign up](https://vercel.com) (Hosting - recommended)

### Optional (For Payments)

- [ ] **PayPal Developer Account** - [Sign up](https://developer.paypal.com)
- [ ] **Stripe Account** - [Sign up](https://stripe.com) (If you want Stripe payments)

### Development Tools

- [ ] **Node.js** 18+ - [Download](https://nodejs.org)
- [ ] **npm** or **pnpm** (comes with Node.js)
- [ ] **Git** - [Download](https://git-scm.com)
- [ ] **Code Editor** (VS Code recommended)

---

## 🚀 Quick Start

For experienced developers who want to get started quickly:

```bash
# 1. Extract files
unzip bali-adventours.zip
cd bali-adventours

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# 4. Run database migration in Supabase
# Copy /database/schema.sql and run in Supabase SQL Editor

# 5. Start development server
npm run dev

# 6. Visit http://localhost:5173
```

**Need detailed steps?** Continue reading below! 👇

---

## 📝 Step-by-Step Installation

### Step 1: Extract & Install Dependencies

1. **Extract the ZIP file** you downloaded from CodeCanyon
   ```bash
   unzip bali-adventours-v1.0.0.zip
   cd bali-adventours
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```
   
   Or if you prefer pnpm:
   ```bash
   pnpm install
   ```

   **⏱️ This takes 2-3 minutes**

---

### Step 2: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and **sign in/sign up**

2. Click **"New Project"**

3. Fill in the details:
   - **Project Name**: `bali-adventours` (or your choice)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Free tier works fine for testing

4. Click **"Create new project"**

   **⏱️ Project creation takes 2-3 minutes**

5. **Save your project credentials**:
   - Go to **Settings** → **API**
   - Copy:
     - ✅ **Project URL** (looks like `https://xxxxx.supabase.co`)
     - ✅ **anon/public key** (starts with `eyJ...`)

---

### Step 3: Set Up Database

1. In your Supabase project, go to **SQL Editor**

2. Click **"New Query"**

3. **Open** `/database/schema.sql` from the extracted files

4. **Copy all the SQL** from `schema.sql`

5. **Paste** into the Supabase SQL Editor

6. Click **"Run"** (or press `Ctrl/Cmd + Enter`)

7. ✅ You should see "Success. No rows returned"

**✨ Your database is now ready!**

---

### Step 4: Configure Environment Variables

1. In your project folder, create a file called `.env.local`

2. Copy this template and **replace with your values**:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_SITE_URL=http://localhost:5173

# ImgBB (for image uploads)
VITE_IMGBB_API_KEY=your-imgbb-api-key

# PayPal (Optional - for payments)
VITE_PAYPAL_CLIENT_ID=your-paypal-client-id

# Site Configuration
VITE_SITE_NAME=Bali Adventours
VITE_SITE_TAGLINE=Your Adventure Begins Here
```

**Where to get these values:**

- **VITE_SUPABASE_URL**: From Step 2 (Supabase Settings → API)
- **VITE_SUPABASE_ANON_KEY**: From Step 2 (Supabase Settings → API)
- **VITE_IMGBB_API_KEY**: Get from [ImgBB API page](https://api.imgbb.com)
- **VITE_PAYPAL_CLIENT_ID**: Get from [PayPal Developer Dashboard](https://developer.paypal.com)

**💡 Tip**: You can skip PayPal for now and add it later.

---

### Step 5: Configure Supabase Edge Function (Email)

1. In Supabase, go to **Edge Functions** → **Deploy new function**

2. **Copy** the contents of `/supabase/functions/send-booking-email/index.ts`

3. Create a new function:
   - **Name**: `send-booking-email`
   - **Paste** the code

4. Set up **Secrets** (Supabase Settings → Edge Functions):
   ```
   BREVO_API_KEY=your-brevo-api-key
   FROM_EMAIL=noreply@yourdomain.com
   FROM_NAME=Bali Adventours
   ADMIN_EMAIL=admin@yourdomain.com
   ```

5. **Deploy** the function

**📧 Email Setup Guide**: See `BREVO_SETUP_GUIDE.md` for detailed email configuration.

---

### Step 6: Test Local Development

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Open your browser** and go to:
   ```
   http://localhost:5173
   ```

3. ✅ **You should see the homepage!**

**🎉 Congratulations! Your site is running locally!**

---

## 👤 First Admin User

To access the admin dashboard, you need to create an admin user:

### Method 1: Via Supabase SQL Editor

1. **First, sign up** on your site:
   - Go to `http://localhost:5173/customer/register`
   - Create an account with your email

2. **Then, run this SQL** in Supabase:
   ```sql
   -- Update user role to admin
   UPDATE public.users 
   SET role = 'admin' 
   WHERE email = 'your-email@example.com';
   ```

3. **Now you can login** at:
   ```
   http://localhost:5173/admin/login
   ```

### Method 2: Directly via SQL

```sql
-- 1. First create the auth user (in Supabase Dashboard → Authentication → Users)
-- Or use this SQL:

-- 2. Then create admin user record
INSERT INTO public.users (id, email, full_name, role)
SELECT 
  id, 
  email, 
  'Admin User', 
  'admin'
FROM auth.users
WHERE email = 'admin@yourdomain.com';
```

**📖 Detailed Guide**: See `CREATE_ADMIN_USER.md`

---

## 🌐 Deployment

### Deploy to Vercel (Recommended)

Vercel offers the best experience for this project with built-in:
- ✅ Automatic deployments
- ✅ Cron jobs for email automation
- ✅ Free SSL certificates
- ✅ CDN & performance optimization

**Step-by-Step**:

1. **Push code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-github-repo-url
   git push -u origin main
   ```

2. **Import to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click **"New Project"**
   - Import your GitHub repository
   - Click **"Deploy"**

3. **Add Environment Variables**:
   - In Vercel project settings → **Environment Variables**
   - Add all variables from your `.env.local`
   - **Important**: Remove `VITE_` prefix is NOT needed (Vite handles this)

4. **Set up Cron Jobs**:
   - See `VERCEL_CRON_SETUP.md` for email automation

5. **Update Site URL**:
   - After deployment, update `VITE_SITE_URL` in Vercel to your production URL
   - Example: `https://your-site.vercel.app`

**📖 Full Guide**: See `DEPLOYMENT_GUIDE.md`

### Deploy to Netlify (Alternative)

See `DEPLOYMENT_GUIDE.md` for Netlify instructions.

---

## 🔧 Configuration

### Customize Your Site

#### 1. **Site Settings** (via Admin Panel)
   - Login to admin → **Site Settings**
   - Upload logo
   - Set contact information
   - Customize email templates

#### 2. **Colors & Branding**
   - Edit `/src/styles/theme.css`:
   ```css
   :root {
     --primary: #ea580c;  /* Your brand color */
     --secondary: #1f2937; /* Secondary color */
   }
   ```

#### 3. **Content Pages**
   - Edit `/src/app/pages/AboutPage.tsx`
   - Edit `/src/app/pages/ContactPage.tsx`
   - Edit `/src/app/pages/PrivacyPage.tsx`
   - Edit `/src/app/pages/TermsPage.tsx`

#### 4. **Payment Settings**
   - Login to admin → **Payment Settings**
   - Configure PayPal, Bank Transfer, or Credit Card

**📖 Customization Guide**: See `TOUR_MANAGEMENT_GUIDE.md`

---

## 🆘 Troubleshooting

### Common Issues

#### ❌ "Failed to load tours"

**Solution**:
1. Check Supabase connection (URL and key correct?)
2. Verify database migration completed successfully
3. Check browser console for specific error

#### ❌ "Cannot upload images"

**Solution**:
1. Verify ImgBB API key is set in `.env.local`
2. Check if API key is valid (not expired)
3. Try generating a new key from ImgBB

#### ❌ "Email not sending"

**Solution**:
1. Verify Brevo API key in Supabase Edge Function secrets
2. Check Brevo account is active (not suspended)
3. Verify FROM_EMAIL is verified in Brevo
4. See `BREVO_SETUP_GUIDE.md`

#### ❌ "Admin login not working"

**Solution**:
1. Verify user role is set to 'admin' in database
2. Check SQL query ran successfully
3. Clear browser cache and try again

#### ❌ "npm install fails"

**Solution**:
1. Make sure Node.js 18+ is installed
2. Try: `npm cache clean --force`
3. Delete `node_modules` and `package-lock.json`
4. Run `npm install` again

#### ❌ "Build fails on Vercel"

**Solution**:
1. Check all environment variables are set
2. Verify Node.js version (18+) in Vercel settings
3. Check build logs for specific error

### Still Having Issues?

1. **Check the console**: Press F12 → Console tab for errors
2. **Check Supabase logs**: Supabase Dashboard → Logs
3. **Review documentation**: Check other .md files in root
4. **Contact Support**: Via CodeCanyon item support page

---

## 📚 Next Steps

### After Installation

1. ✅ **Create Your First Tour**
   - Go to Admin → Tours → Add New Tour
   - Fill in details, add images
   - Set up packages and pricing
   - See `TOUR_MANAGEMENT_GUIDE.md`

2. ✅ **Configure Payment Settings**
   - Go to Admin → Payment Settings
   - Set up PayPal or bank transfer
   - See `PAYPAL_SETUP_GUIDE.md`

3. ✅ **Customize Email Templates**
   - Go to Admin → Site Settings → Email tab
   - Customize booking confirmations
   - Set up branding

4. ✅ **Set Up Email Automation**
   - See `BREVO_SETUP_GUIDE.md`
   - See `VERCEL_CRON_SETUP.md`

5. ✅ **Add Blog Posts**
   - Go to Admin → Blog → Add New Post
   - Write helpful travel content
   - Boost SEO with blog

6. ✅ **Test Booking Flow**
   - Make a test booking
   - Verify email sends
   - Check admin can manage it

### Learning Resources

- 📖 `README.md` - Project overview
- 📖 `PROJECT_SUMMARY.md` - Complete feature list
- 📖 `TOUR_MANAGEMENT_GUIDE.md` - Managing tours
- 📖 `BREVO_SETUP_GUIDE.md` - Email setup
- 📖 `PAYPAL_SETUP_GUIDE.md` - Payment setup
- 📖 `DEPLOYMENT_GUIDE.md` - Deployment options
- 📖 `VERCEL_CRON_SETUP.md` - Automation setup

---

## 🎯 Success Checklist

Before going live, make sure:

- [ ] Database is set up correctly
- [ ] Admin user can login
- [ ] At least 3-5 tours created
- [ ] Images uploading successfully
- [ ] Payment method configured
- [ ] Email sending works (test booking)
- [ ] Site Settings configured (logo, contact)
- [ ] About/Contact pages customized
- [ ] Privacy Policy & Terms updated
- [ ] Test booking works end-to-end
- [ ] Mobile design looks good
- [ ] Custom domain connected (if using)
- [ ] SSL certificate active (HTTPS)
- [ ] Supabase project on paid plan (if expecting traffic)

---

## 💬 Support

Need help? Here's how to get support:

1. **📖 Check Documentation**: Most questions answered in guides
2. **🔍 Search Issues**: Check if others had same problem
3. **💬 Contact Support**: Via CodeCanyon item support page
4. **⏰ Response Time**: Usually within 24-48 hours

---

## 🎉 You're All Set!

Congratulations! You've successfully installed Bali Adventours.

Start creating amazing tour experiences for your customers! 🏝️

---

**Built with ❤️ for the travel industry**

**Version**: 1.0.0  
**Last Updated**: March 12, 2026

---

**Questions?** See other documentation files or contact support via CodeCanyon.
