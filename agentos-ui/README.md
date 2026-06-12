# AgentOS UI — Frontend Prototype

A premium, futuristic AI SaaS dashboard prototype for **AgentOS** — an Agentic AI Marketplace and AI Operating System.

## Project Structure

```
agentos-ui/
├── index.html          Landing page
├── login.html          Authentication — Sign In
├── signup.html         Authentication — Create Account
├── dashboard.html      Main dashboard with charts
├── marketplace.html    Agent marketplace + installed agents
├── workflows.html      Visual workflow builder
├── analytics.html      Analytics + AI Command Center
├── billing.html        Subscription plans + invoices
├── settings.html       Profile, API keys, integrations
│
├── css/
│   ├── styles.css      Global design system, landing page
│   ├── dashboard.css   Dashboard, sidebar, all page styles
│   └── animations.css  Keyframes, transitions, effects
│
├── js/
│   ├── app.js          Core app logic (sidebar, toasts, etc.)
│   ├── charts.js       Chart.js configurations
│   └── workflow.js     Workflow builder logic
│
└── assets/
    ├── icons/          (SVG icons if needed)
    ├── images/         (Screenshots, OG images)
    └── logos/          (Brand assets)
```

## Running Locally

No build process required — pure HTML/CSS/JS.

**Option 1 — Open directly:**
```
Double-click index.html in your browser
```

**Option 2 — Local server (recommended for best experience):**
```bash
# Python
python -m http.server 3000

# Node.js (npx)
npx serve .

# VS Code
Install "Live Server" extension → Right click index.html → Open with Live Server
```

Then visit: `http://localhost:3000`

## Pages Overview

| Page | File | Description |
|------|------|-------------|
| Landing | `index.html` | Hero, features, pricing, testimonials |
| Sign In | `login.html` | Email + social login with glassmorphism |
| Sign Up | `signup.html` | Registration with password strength meter |
| Dashboard | `dashboard.html` | Overview, stats, charts, agent status |
| Marketplace | `marketplace.html` | Browse agents, installed agents view |
| Workflows | `workflows.html` | Drag-and-drop workflow builder |
| Analytics | `analytics.html` | Charts, AI command center, live logs |
| Billing | `billing.html` | Plans, usage metrics, invoice history |
| Settings | `settings.html` | Profile, API keys, WhatsApp, theme |

## Design System

### Colors
```css
--primary:      #6366f1   /* Indigo — AI/tech brand */
--secondary:    #8b5cf6   /* Purple — accent */
--accent:       #06b6d4   /* Cyan — highlights */
--accent-green: #10b981   /* Success states */
--accent-yellow:#f59e0b   /* Warning states */
--accent-red:   #ef4444   /* Error states */
--bg-primary:   #05060a   /* Darkest background */
--bg-card:      #161921   /* Card backgrounds */
```

### Typography
- Font: **Inter** (Google Fonts)
- Monospace: **JetBrains Mono** (code, logs)
- Scale: 12px → 72px

### Components
- Buttons: `btn-primary`, `btn-secondary`, `btn-ghost`, `btn-accent`
- Badges: `badge-primary`, `badge-green`, `badge-yellow`, `badge-red`
- Cards: `card`, `card-glass`, `card-hover`
- Toggles, Progress bars, Avatars, Dropdowns

## Key Features

### Workflow Builder
- Visual drag-and-drop interface in `workflows.html`
- Node types: Trigger, AI Agent, Human Approval, Action, Condition, Delay
- SVG connector lines with arrowheads
- Properties panel for selected nodes
- Toolbar: Run simulation, Save, Zoom, Auto-arrange, Clear

### Analytics & Command Center
- Live log streaming (simulated in `app.js`)
- AI Reasoning Console with step-by-step display
- Agent collaboration status with animated indicators
- All charts powered by Chart.js 4.x

### Authentication
- Social login buttons (Google, GitHub)
- Password strength meter
- Animated transitions on form submit
- Demo credentials shown for easy testing

### Dashboard
- Animated stat counters
- Sidebar collapse/expand (state saved in localStorage)
- Notification panel
- User dropdown menu

## External Dependencies

All loaded via CDN — no npm install needed:
- **Chart.js 4.4.0** — charts on dashboard and analytics pages
- **Inter + JetBrains Mono** — Google Fonts

## Deployment

### Netlify (Recommended)
1. Drag the `agentos-ui/` folder to [netlify.com/drop](https://app.netlify.com/drop)
2. Done — instant HTTPS URL

### Vercel
```bash
npm i -g vercel
cd agentos-ui
vercel
```

### GitHub Pages
1. Push folder to a GitHub repo
2. Settings → Pages → Deploy from branch → `main / root`

### Traditional Hosting
Upload all files to any web host (cPanel, FTP, etc.) maintaining folder structure.

## Customization Guide

### Change Brand Name
Search and replace `AgentOS` across all HTML files.

### Change Colors
Edit `--primary`, `--secondary`, etc. in `css/styles.css` `:root {}` block.

### Add New Pages
1. Copy the sidebar + topbar HTML from any dashboard page
2. Change `class="nav-item active"` to the appropriate nav item
3. Add your content in `.page-content`

### Add Real Charts Data
In `js/charts.js`, replace the mock arrays in each function with API calls:
```js
const response = await fetch('/api/analytics/usage');
const data = await response.json();
// pass data to Chart.js
```

### Connect Real Backend
Replace `setTimeout` simulations in `app.js` with actual `fetch()` calls.

## Browser Support

- Chrome 90+ ✅
- Firefox 88+ ✅
- Safari 14+ ✅
- Edge 90+ ✅
- Mobile browsers ✅

## License

MIT — Free to use for commercial and personal projects.

---

Built with ♥ for Indian SaaS founders, automation agencies, and AI startups.
