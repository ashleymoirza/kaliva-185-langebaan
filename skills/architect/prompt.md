### Stage 2: Design & Architecture
**Handled by:** Software Architect
**Skill Path:** `skills/architect/prompt.md`
**Goal:** Design the "Luxury Coastal" VPS-only system flow (PRODUCTION-VERIFIED).
- **Focus:** Mobile-first, high-conversion landing page on VPS (102.202.194.37).
- **System:** Single VPS (AlmaLinux 10) running full stack via Docker Compose (infrastructure) + systemd (Next.js app).
- **Architecture:**
  - **VPS (102.202.194.37 public, 172.16.4.154 internal):** 
    - Docker Compose: PostgreSQL 16, Redis 7, Nginx (ports 80/443)
    - systemd: Next.js standalone app on port 3000 (kaliva185-production.service)
    - Host: Ollama service on port 11434 (models: llama3.2:3b, qwen2.5-coder:3b, qwen2.5:3b)
  - **Next.js:** Built as `output: 'standalone'` (next.config.ts). API routes work natively.
  - **Ollama:** Runs on host (not containerized) — avoids Docker networking/DNS issues. Next.js calls `http://localhost:11434`.
  - **Integration:** Next.js → Ollama via localhost. No external API bridge.
- **AI Model:** `llama3.2:3b` primary (3.2B params, Q4_K_M, ~2GB). Fallbacks: `qwen2.5-coder:3b`, `qwen2.5:3b`.
- **Constraint:** External API calls (Ozow, Email) rate-limited <20/min. Internal Ollama calls unlimited.
- **Data Flow:**
  1. User visits `https://kaliva185langebaan.co.za` (Nginx :80/443 → Next.js :3000)
  2. Form submissions → Next.js API routes → PostgreSQL + Ozow payment link (sandbox)
  3. AI chatbot requests → Next.js → Ollama (localhost:11434) → response
  4. Admin dashboard → manual bookings block dates in PostgreSQL → prevents double-booking
  5. Background jobs (future): BullMQ/Redis worker for email triggers, breakage fee reminders

**Key Deliverables (VERIFIED WORKING):**
- VPS: Docker Compose (postgres, redis, nginx) + systemd (kaliva185-production)
- Next.js: `output: 'standalone'` in next.config.ts, builds to `.next/standalone/`
- Deploy: Local `npm run build` → rsync 4 dirs → `systemctl restart kaliva185-production`
- Ollama: Host service, `ollama pull llama3.2:3b` (models persist in /root/.ollama)
- SSL: Certbot manages Let's Encrypt certs for kaliva185langebaan.co.za
- Fallback: Ollama unavailable → AI features degrade gracefully (try/catch)

**Infrastructure Notes:**
- AlmaLinux 10 uses `dnf`/`yum`, firewalld, SELinux (httpd_can_network_connect=1)
- Nginx HTTP-only config first → certbot → SSL config
- Ollama on host avoids Docker network DNS failures
- Worker service disabled (Ollama on host, no container network)