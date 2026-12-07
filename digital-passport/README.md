# Digital-Passport
**AI-Powered Bridge Between Users, Startups & Government**  
*Built by Team Cursed Coders (Voyager Coding Club, KCC ITM)*

## Architecture & Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS (Custom Crisp White & Warm Terracotta Design System)
- **Backend:** Node.js, Express, REST API, Socket.io (Real-time updates), JWT + Role-Based Access Control (RBAC), AES-256-CBC Field Encryption + Bcrypt Password Hashing
- **Database:** MongoDB (Mongoose ODM) with full relational schema design (also compatible with PostgreSQL schema included in `/database`)
- **AI Diagnostic Layer:** Multimodal AI Diagnostic Assistant with domain classification (`Digital`, `Mechanical`, `Electrical`), guided troubleshooting, and automated startup matching.

## Quick Start Guide
1. **Configure Environment:**
   Copy `.env.example` to `backend/.env` and add your `MONGO_URI` and `AI_API_KEY`.
2. **Start Backend:**
   ```bash
   cd backend
   npm install
   npm run seed   # Seeds initial demo startups across Mechanical, Electrical & Digital + Admin account
   npm run dev
   ```
3. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
