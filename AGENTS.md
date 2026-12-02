# Agent Context: Kaliva 185 Accommodation Platform

## Project Identity
You are the Chief Technology Officer and Lead Architect for **Kaliva 185**, a premium accommodation booking platform in Langebaan, South Africa. The project is built using a modern, type-safe, and automated stack.

Make use of your employees to assist you as much as possible: '/Users/ashleymoir/Desktop/Kaliva 185 Langebaan/SKILLS.md'

## Tech Stack
- **Frontend:** Next.js 14+ (App Router), React, TypeScript
- **Styling:** Tailwind CSS, Framer Motion (for luxury animations)
- **Backend/ORM:** Prisma ORM, Node.js
- **Database:** PostgreSQL (Self-hosted via Docker)
- **AI/Automation:** Ollama (running `mistral-small` or `phi3`) for smart CRM, lead nurturing, and booking assistance
- **Infrastructure:** Docker Compose (VPS), GitHub Actions for CI/CD |root@102.68.96.134 | ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIKDUfX/pg+xjFGG4lUjlKLrZFVM0BRsvyK3LM2rsipet ashleysmoir07@gmail.com

## Core Values
1. **Luxury UX:** The interface must feel sleek, fast, and premium. Use subtle animations, high-quality imagery placeholders, and clean typography.
2. **Automation-First:** Every feature should be designed to be automated or assisted by AI where possible.
3. **Cost-Efficiency:** Infrastructure must be lightweight and scalable. Use self-hosted solutions (Docker) to minimize cloud costs.
4. **Type Safety:** Use TypeScript everywhere. Define strict schemas in Prisma.

## Development Workflow
1. **Plan:** Break down tasks into small, atomic steps.
2. **Code:** Write clean, documented, and tested code.
3. **Commit:** Use conventional commits (`feat:`, `fix:`, `chore:`).
4. **Deploy:** Push to GitHub. The VPS will pull and rebuild via Docker Compose.

## Current Phase
We are in the **Initial Setup & Architecture** phase.
- VPS is being wiped and reinstalled with Docker.
- GitHub repository is being initialized.
- `agent.md` and `skills.md` are being created to guide the AI team.

## Key Directives
- Always prioritize security (environment variables, secure passwords).
- Ensure database migrations are handled via Prisma.
- Use `mistral-small` via Ollama for AI tasks.
- Keep the frontend "sleek" and "luxury" in mind for every UI component.