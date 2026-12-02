# Kaliva 185 - Luxury Accommodation Platform

Premium self-catering accommodation booking platform in Langebaan, Western Cape, South Africa.

## Tech Stack

- **Frontend:** Next.js 14+ (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS, Framer Motion
- **Backend/ORM:** Prisma ORM, PostgreSQL
- **Database:** PostgreSQL 16 (Docker)
- **Caching:** Redis 7 (Docker)
- **AI/Automation:** Ollama (llama3.2:3b) for CRM & lead nurturing
- **Infrastructure:** Docker Compose, GitHub Actions CI/CD
- **Reverse Proxy:** Nginx with Let's Encrypt SSL

## Project Structure

```
kaliva-185/
├── .github/workflows/     # CI/CD pipelines
├── prisma/                # Database schema & migrations
├── public/                # Static assets
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── api/          # API routes
│   │   ├── globals.css   # Global styles
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Home page
│   ├── components/       # React components
│   │   └── ui/           # UI primitives
│   └── lib/              # Utilities & configs
│       └── prisma.ts     # Prisma client singleton
├── docker-compose.yml    # Local & production services
├── Dockerfile            # Multi-stage Docker build
├── nginx.conf            # Nginx reverse proxy config
├── tailwind.config.ts    # Tailwind configuration
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 16 (via Docker)
- Ollama (for AI features)

### Local Development

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd kaliva-185
   npm install
   ```

2. **Start infrastructure services:**
   ```bash
   docker compose up -d postgres redis ollama
   ```

3. **Set up database:**
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. **Pull Ollama model:**
   ```bash
   docker exec kaliva-ollama ollama pull llama3.2:3b
   ```

5. **Start development server:**
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000`

### Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |
| `NEXTAUTH_SECRET` | Auth secret (min 32 chars) |
| `NEXTAUTH_URL` | Auth callback URL |
| `OLLAMA_BASE_URL` | Ollama API endpoint |
| `OLLAMA_MODEL` | Model name (llama3.2:3b) |
| `EMAIL_API_KEY` | Resend/SendGrid API key |
| `OZOW_SITE_CODE` | Ozow payment site code |
| `OZOW_PRIVATE_KEY` | Ozow payment private key |
| `REDIS_URL` | Redis connection string |

## Database Schema

Key models:
- **User** - Authentication & profiles
- **Property** - Accommodation listings
- **Availability** - Date-based availability & pricing
- **Booking** - Reservations with status tracking
- **Payment** - Payment records (Ozow, EFT, etc.)
- **Inquiry** - Lead management with AI tagging
- **Review** - Guest reviews

## Deployment

### Production (VPS)

1. **Server setup:**
   ```bash
   # On VPS (AlmaLinux 10)
   dnf update -y
   dnf install -y docker docker-compose nginx certbot python3-certbot-nginx
   systemctl enable --now docker nginx
   firewall-cmd --permanent --add-service={http,https}
   firewall-cmd --reload
   setsebool -P httpd_can_network_connect 1
   ```

2. **Configure environment:**
   ```bash
   mkdir -p /etc/kaliva185
   # Create /etc/kaliva185/production.env with production secrets
   chmod 600 /etc/kaliva185/production.env
   ```

3. **Deploy via GitHub Actions:**
   - Push to `main` branch
   - Workflow builds Docker image
   - SSH deploys to VPS via docker-compose

### SSL Certificate

```bash
certbot --nginx -d kaliva185langebaan.co.za -d www.kaliva185langebaan.co.za
```

## AI Features (Ollama)

- **Smart CRM:** Auto-tagging leads, summarizing inquiries
- **Lead Nurturing:** Automated email/SMS workflows
- **Booking Assistant:** Chatbot for availability & booking help

Model: `llama3.2:3b` (3B params, ~2GB RAM)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations |
| `npm run db:studio` | Open Prisma Studio |

## License

Private - All rights reserved.