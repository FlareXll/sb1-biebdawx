# Virtual Trucking Company (VTC) Website

A comprehensive web application for managing a Virtual Trucking Company in American Truck Simulator, built with React, TypeScript, and Supabase.

## 🚛 Features

### Core Functionality
- **User Authentication** - Email/password with role-based access control
- **Driver Applications** - Comprehensive application system with admin review
- **Job Logging** - Track deliveries with screenshot uploads and detailed metrics
- **Event Management** - Create and manage convoy events with RSVP system
- **Fleet Management** - Showcase company vehicles with detailed specifications
- **News System** - Company announcements with markdown editor
- **Leaderboards** - Weekly, monthly, and all-time rankings
- **Support System** - Ticket-based customer support
- **Achievement System** - Gamified progression with badges and rewards

### User Roles
- **Guest** - Browse public content
- **Applicant** - Submitted application, awaiting review
- **Driver** - Approved member, can log jobs and attend events
- **Staff** - Moderate content and manage users
- **Admin** - Full system access and configuration

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for development and building
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Headless UI** for accessible components
- **Zustand** for state management
- **React Hook Form** + **Zod** for form handling
- **React Markdown** for content rendering

### Backend
- **Supabase** for database, authentication, and storage
- **PostgreSQL** with Row Level Security (RLS)
- **Supabase Edge Functions** (Deno) for server logic
- **Real-time subscriptions** for live updates

### Development Tools
- **ESLint** + **Prettier** for code formatting
- **Vitest** + **React Testing Library** for testing
- **TypeScript** for type safety

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### 1. Clone and Install
```bash
git clone <repository-url>
cd vtc-website
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
```

Fill in your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SITE_NAME="Your VTC Name"
VITE_SITE_URL=http://localhost:5173
```

### 3. Database Setup

**Note:** Before proceeding, click the "Connect to Supabase" button in the top right of Bolt to set up Supabase integration.

Run the migration files in order:
1. Execute `supabase/migrations/001_initial_schema.sql` in your Supabase SQL editor
2. Execute `supabase/migrations/002_seed_data.sql` for sample data

### 4. Storage Configuration

In your Supabase dashboard:
1. Go to Storage → Create bucket named `job-screenshots`
2. Set bucket to public
3. Add RLS policy for authenticated uploads

### 5. Development Server
```bash
npm run dev
```

Visit `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Base UI components
│   ├── layout/          # Layout components
│   └── auth/            # Authentication components
├── pages/               # Page components
│   ├── auth/            # Authentication pages
│   ├── dashboard/       # User dashboard pages
│   └── admin/           # Admin panel pages
├── lib/                 # Utility libraries
├── store/               # Zustand stores
└── test/                # Test files

supabase/
├── migrations/          # Database migrations
└── functions/           # Edge functions
```

## 🔐 Database Schema

### Core Tables
- `profiles` - User profiles extending auth.users
- `divisions` - Company divisions/departments
- `applications` - Driver applications
- `jobs` - Job/delivery records
- `events` - Convoy events
- `event_rsvps` - Event attendance
- `fleets` - Truck fleet management
- `news` - News articles
- `tickets` - Support tickets
- `achievements` - Achievement definitions
- `user_achievements` - User achievement tracking
- `leaderboard_cache` - Cached ranking data
- `audit_log` - System audit trail

### Security
- Row Level Security (RLS) enabled on all tables
- Role-based access policies
- Authenticated user policies for sensitive data
- Public read access for appropriate content

## 🔧 Edge Functions

### Available Functions
- `notify-application-status` - Email notifications for application status changes
- `recalc-leaderboards` - Daily leaderboard recalculation
- `award-achievements` - Achievement processing
- `send-ticket-reply` - Support ticket notifications

### Function URLs
```
https://your-project.supabase.co/functions/v1/function-name
```

## 🎯 User Flow

### New User Journey
1. **Register** → Create account with email/password
2. **Apply** → Submit driver application form
3. **Wait** → Admin reviews and approves/rejects
4. **Approved** → Access driver dashboard and features
5. **Log Jobs** → Submit delivery records with screenshots
6. **Join Events** → RSVP for convoy events
7. **Earn Achievements** → Unlock badges and climb leaderboards

### Admin Workflow
1. **Review Applications** → Approve/reject with notes
2. **Moderate Content** → Manage news, events, fleet
3. **Review Jobs** → Approve/reject job submissions
4. **Manage Events** → Create and organize convoys
5. **Handle Support** → Respond to user tickets

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Coverage
- ✅ Component unit tests
- ✅ Authentication flow tests
- ✅ Form validation tests
- ✅ API integration tests

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Accessibility
- WCAG AA compliant
- Semantic HTML structure
- Keyboard navigation support
- Screen reader optimized
- High contrast mode support

## 🚀 Deployment

### Frontend Deployment (Netlify/Vercel)
```bash
npm run build
# Deploy dist/ folder
```

### Environment Variables for Production
```env
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_SITE_NAME="Your VTC Name"
VITE_SITE_URL=https://your-domain.com
```

### Edge Functions
Edge functions are automatically deployed to Supabase. No manual deployment needed.

## 🔒 Security Features

### Authentication
- Email/password with secure hashing
- JWT tokens with automatic refresh
- Role-based access control
- Session management

### Data Protection
- Row Level Security on all tables
- Parameterized queries prevent SQL injection
- File upload validation and scanning
- Rate limiting on API endpoints

### Privacy
- GDPR compliant data handling
- User data export/deletion capabilities
- Audit logging for sensitive operations
- Secure file storage with access controls

## 🎨 Customization

### Branding
Update these files to customize appearance:
- `tailwind.config.js` - Colors and typography
- `src/components/layout/Navbar.tsx` - Logo and navigation
- `src/components/layout/Footer.tsx` - Footer content
- `.env` - Site name and URLs

### Content
- `supabase/migrations/002_seed_data.sql` - Initial content
- Admin panel for ongoing content management
- Markdown support for rich content

## 📊 Performance

### Optimization Features
- Code splitting with React.lazy()
- Image optimization and lazy loading
- Database query optimization with indexes
- Edge function caching
- CDN integration for static assets

### Monitoring
- Real-time error tracking
- Performance metrics
- User analytics
- Database performance monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit pull request

### Code Standards
- TypeScript strict mode
- ESLint + Prettier configuration
- Component testing required
- Documentation for new features

## 📞 Support

For technical support:
1. Check documentation
2. Search existing issues
3. Create new issue with reproduction steps
4. Contact development team

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Roadmap

### Phase 1 - Core Features ✅
- User authentication and roles
- Application system
- Job logging with screenshots
- Basic admin panel

### Phase 2 - Enhanced Features
- [ ] Mobile app (React Native)
- [ ] Discord bot integration
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

### Phase 3 - Advanced Features
- [ ] AI-powered route optimization
- [ ] Voice commands integration
- [ ] VR support for events
- [ ] Blockchain-based achievements

---

Built with ❤️ for the virtual trucking community. Safe travels on the digital highways! 🚛