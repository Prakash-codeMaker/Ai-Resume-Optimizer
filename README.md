# 🚀 AI Resume Optimizer (CareerAlign)

[![GitHub License](https://img.shields.io/github/license/Prakash-codeMaker/Ai-Resume-Optimizer)](https://github.com/Prakash-codeMaker/Ai-Resume-Optimizer/blob/main/LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

> **"We help your resume pass ATS filters while preserving your authentic voice—no hallucinations, no paywalls, no data selling."**

AI Resume Optimizer is a production-ready, ATS-first tool designed to help job seekers optimize their resumes with truthfulness and transparency. Built with a multi-layer defense against AI hallucinations, it ensures that your professional story remains yours while meeting the technical requirements of modern recruiting systems.

---

## ✨ Key Features

- 🎯 **ATS-First Optimization**: Specifically designed to meet formatting and structural requirements of Applicant Tracking Systems.
- 📊 **Intelligent Match Scoring**: Detailed analysis across four dimensions:
  - **Structure**: Section detection and organization.
  - **Skills**: Keyword and phrase coverage for targeted roles.
  - **Impact**: Quantified achievements and strong action verbs.
  - **Formatting**: Compatibility checks to avoid parsing failures.
- 🤖 **Hallucination-Proof AI**: Surgical updates to resume content that preserve your actual experience while improving phrasing.
- 🔄 **AI Key Manager**: Robust backend system for rotating Gemini API keys to handle high-traffic and quota limits.
- 🔒 **Privacy by Design**: Built with a GDPR mindset. Your data is yours.
- 📑 **Comprehensive Documentation**: Over 18,000 words of architectural documentation covering every aspect of the system.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
- **Visuals**: [Three.js](https://threejs.org/) (React Three Fiber) & [GSAP](https://gsap.com/) for premium animations
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) with [TypeScript](https://www.typescriptlang.org/)
- **API Framework**: [Express 5](https://expressjs.com/)
- **Database**: [SQLite](https://www.sqlite.org/) with [SQLAlchemy-like patterns]
- **AI Integration**: [Google Gemini Pro](https://deepmind.google/technologies/gemini/)
- **Parsing**: `pdf-parse` for robust resume extraction

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v20 or higher)
- npm or yarn
- Gemini API Key(s)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Prakash-codeMaker/Ai-Resume-Optimizer.git
   cd Ai-Resume-Optimizer
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   # Create a .env file based on the config requirements
   # Add your GEMINI_API_KEYS=key1,key2...
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Access the App**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```text
├── backend/                # Express + TypeScript Server
│   ├── src/
│   │   ├── analysis/       # Scoring & Logic
│   │   ├── utils/          # AI Key Manager & Helpers
│   │   └── index.ts        # Entry point
├── frontend/               # Next.js 16 Client
│   ├── src/
│   │   ├── components/     # UI Components (3D & Interactive)
│   │   ├── lib/            # State & API hooks
│   │   └── app/            # App Router Pages
└── docs/                   # 18k+ words of Architecture Docs
```

---

## 📖 Documentation

For a deep dive into the architecture and product philosophy, explore the `/docs` directory:

- [Product Foundation](./01-product-foundation.md)
- [User Flow](./02-user-flow.md)
- [Frontend Architecture](./03-frontend-architecture.md)
- [Backend Architecture](./04-backend-architecture.md)
- [Scalability & Production](./06-scalability-production.md)

---

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ for job seekers everywhere.
