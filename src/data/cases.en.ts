import type { CaseStudy } from './cases';

/**
 * Versão em inglês dos cases. Só os campos de texto; código, stack, links e
 * imagens continuam vindo de cases.ts. Os prints seguem a mesma ordem de lá.
 */
export type CaseText = Pick<CaseStudy, 'context' | 'headline' | 'summary' | 'readings' | 'story' | 'points' | 'closing'> & {
  screens?: { alt: string; caption: string }[];
  glossary?: { term: string; body: string }[];
  challenge?: { short: string; body: string };
  screensNote?: string;
  video?: { label: string; caption: string };
  architecture: { alt: string; caption: string };
  repoLabel: string;
};

export const casesEn: Record<string, CaseText> = {
  fixa: {
    context: 'Personal app in production',
    headline: 'The material from my courses turns into daily review on my iPhone, even offline.',
    summary:
      'Fixa is the PWA I use so I stop forgetting what I study. I upload a photo of my notebook, a PDF, an Excalidraw drawing or code, an LLM writes flashcards and exercises, I approve them in the Queue, and FSRS scheduling, like Anki’s, decides what comes back each day. Studying runs on the device, syncs with my own server, and Claude works with it over MCP.',
    readings: [
      { label: 'delivery', value: '48 PRs in three days' },
      { label: 'tests', value: '819 in Vitest + end to end' },
      { label: 'scheduling', value: 'FSRS-7, 90% retention' },
      { label: 'AI', value: 'ZDR, no training on the data' }
    ],
    repoLabel: 'Repository',
    story:
      'I take long courses, like System Design, algorithms, AWS and my college classes, and I used to forget what I had seen a few weeks later. The material was scattered across notebook photos, Excalidraw drawings, PDFs and code, and turning all that into flashcards by hand was too much work. In Fixa each file becomes a Source, the AI proposes the items and nothing reaches my study until I approve it. A session is built for one hand and no typing, for the 20 to 30 minutes a day before I move on to new material, and every item shows where it came from.',
    glossary: [
      {
        term: 'PWA',
        body: 'Progressive Web App: a website you install on your phone’s home screen that opens like an app, with its own icon, and works without internet. Fixa does not go through the App Store.'
      },
      {
        term: 'Source',
        body: 'A file I upload (a photo, a PDF, an Excalidraw drawing, text or code) or a text Claude sends. Every generated item points to the source it came from.'
      },
      {
        term: 'Study item',
        body: 'The smallest thing you review: a flashcard, a multiple choice question, a true or false statement, or a blank you fill by picking an option, with no typing.'
      },
      {
        term: 'Approval Queue',
        body: 'Where the items the AI generated wait for me to approve, edit or discard them. Only approved items enter my study.'
      },
      {
        term: 'Spaced repetition and FSRS',
        body: 'Spaced repetition schedules each item to come back close to the moment I would forget it. FSRS is the algorithm that estimates that moment, the same one Anki offers.'
      },
      {
        term: 'Local-first',
        body: 'The app keeps its data on the device itself and works without a network. The server gets the changes when the connection comes back and keeps the official copy.'
      },
      {
        term: 'MCP',
        body: 'Model Context Protocol, the protocol that lets an assistant like Claude use another system’s tools. Over MCP, and with my authorization, Claude reads and changes Fixa’s courses, sources and items.'
      },
      {
        term: 'ZDR',
        body: 'Zero Data Retention: the AI provider keeps nothing of what it received once it answers. Every Fixa call requires it and forbids the data from being used for training.'
      }
    ],
    screensNote:
      'Running locally with sample data. In dev the LLM is a fake, so I wrote the Queue items by hand in place of the placeholder text it returns.',
    screens: [
      {
        alt: 'Three Fixa screens on an iPhone in dark mode: Today with 20 items to review and 6 waiting for approval, an answered multiple choice question with the right option marked and its explanation, and the Queue with a flashcard generated from lru-cache.ts and the Discard, Edit and Approve buttons.',
        caption:
          'On the iPhone, where the app lives: Today, a quick exercise graded on the spot with its explanation, and the Queue with a generated item waiting for approval.'
      },
      {
        alt: 'The Queue on desktop: on the left the sources lru-cache.ts and teorema-cap.md, with three items each; on the right the generated flashcard and the Discard, Edit and Approve buttons with the D, E and A keys.',
        caption: 'The Queue on desktop, with the sources beside it. Every action has its own key, and the card also swipes to either side.'
      },
      {
        alt: 'See in source opened over the Queue: the file lru-cache.ts with numbered lines and line 2, where the item came from, highlighted.',
        caption: 'See in source opens the original at the spot the item came from. Here it is line 2 of the code; in a PDF it is the page, in a drawing it is the block.'
      }
    ],
    architecture: {
      alt: 'Fixa diagram with the iPhone PWA and Claude as clients, the Hono server with the API, generation, sync and MCP, data in SQLite and Cloudflare R2, the LLM through OpenRouter and the shared domain module.',
      caption:
        'The PWA studies on the device, with IndexedDB, and talks to the server through a cursor-based sync. The server is a single Hono process: the API with Google or GitHub sign-in, a worker that sends each source to the LLM, the sync and the MCP endpoint for Claude. SQLite keeps the official copy, R2 keeps the originals, and the study engine is the same module on both sides.'
    },
    points: [
      {
        title: 'Nothing gets in without approval',
        body: 'Each source goes to the LLM on its own, through a worker inside the server itself, and the queue is the sources table in SQLite. What comes back goes through validation in plain TypeScript: four distinct options, a blank with its marker and a right answer that does not give itself away by being the longest. An item that fails is dropped, and the rest waits in the Queue.'
      },
      {
        title: 'See in source',
        body: 'Every item keeps an anchor: the PDF page, the lines of the text or the block of the drawing. One tap opens the original at that spot, with pdf.js for PDFs and the same Excalidraw reader that feeds the LLM. Anything already opened stays in Cache Storage and opens offline.'
      },
      {
        title: 'Truly local-first',
        body: 'Items, answers and whatever has not been uploaded yet live in IndexedDB, and the service worker caches the whole app. Sync is an endpoint of my own with a cursor: answers are append-only, items follow the last edit, and a device that lost everything rebuilds its history from the server.'
      },
      {
        title: 'Scheduling recomputed',
        body: 'FSRS-7 picks the next interval, with Anki’s 1 and 10 minute learning steps. The schedule is not stored: it comes from the answer history, replayed in order, which is why the device and the server arrive at the same Today.'
      },
      {
        title: 'Claude over MCP',
        body: 'Fixa is a remote MCP server, with the OAuth 2.1 authorization server in the same process: PKCE, client metadata documents by URL and tokens stored only as hashes. There are 21 tools for Claude to read and change courses, sources, items, Today and Progress. Whatever it deletes stays in Recently deleted for 7 days.'
      },
      {
        title: 'Privacy',
        body: 'The LLM key lives only on the server. Every call goes out with data collection denied and zero retention, and a test checks that for every source type. Each call is logged with the provider that served it, the tokens and the cost.'
      },
      {
        title: 'Operations',
        body: 'Every PR runs typecheck, lint, the engine and API suites and the end-to-end tests in WebKit. On main, the Docker image goes through a smoke test, is pushed to GHCR tagged with the commit and is deployed by a self-hosted runner on the VPS, behind a Cloudflare Tunnel with no open port. Rolling back is switching the tag, and SQLite is backed up to Google Drive every day.'
      },
      {
        title: 'Built with AI agents',
        body: 'I wrote the spec and the decisions before the code, and the screens were designed in pen.dev. Each ticket became an issue: a Claude agent implemented it with TDD in its own worktree, a Gemini reviewer read the PR after CI went green, and the merge only happened once the screen was checked in the browser. From the first commit, on 5 December 2026, to the 48th pull request took three days.'
      }
    ],
    closing:
      'The AI does the repetitive part, reading the material and proposing the items, and nothing reaches my study without going through me.'
  },
  'chrono-crash': {
    context: 'Full-stack challenge',
    headline: 'A crash game with real money flows, realtime and observability.',
    summary:
      'React/Vite up front, NestJS split into Game and Wallet, RabbitMQ carrying financial commands, Keycloak, Kong, PostgreSQL, Prisma, Socket.IO and a full observability stack.',
    readings: [
      { label: 'services', value: '2, Game and Wallet' },
      { label: 'messaging', value: 'RabbitMQ, outbox/inbox' },
      { label: 'fairness', value: 'HMAC SHA-256' },
      { label: 'coverage', value: '84.58%' }
    ],
    repoLabel: 'Repository',
    story:
      'I treated the challenge as a realtime casino and wanted it obvious where each responsibility lives. The Game Service never touches the balance, the Wallet Service keeps the ledger in cents with BigInt, Kong is the single entry point, Keycloak issues identity, Socket.IO publishes round events and observability keeps the whole thing auditable.',
    video: {
      label:
        'Video of a Chrono Crash round: a R$ 50.00 bet during the countdown, the multiplier climbs, cash out at 1.80x, the balance at the top goes up and the round ends in a crash.',
      caption:
        'A whole round running locally: I bet R$ 50.00 during the countdown, cash out at 1.80x and the balance at the top goes up with the payout. The round carries on without me until the crash. I cut part of the countdown and the climb to keep it short.'
    },
    screens: [
      {
        alt: 'Chrono Crash during a round: multiplier at 1.09x, an accepted R$ 10.00 bet and the cash out button active.',
        caption: 'A round in progress with an accepted bet. The balance comes from the Wallet Service, the multiplier arrives over Socket.IO.'
      },
      {
        alt: 'Grafana dashboard with bet volume, total wagered, payouts, crashes by range, RTP and WebSocket events.',
        caption: 'The provisioned Grafana dashboard with the metrics the game exports to Prometheus.'
      }
    ],
    architecture: {
      alt: 'Chrono Crash architecture diagram with React Vite, Kong, Keycloak, Game Service, Wallet Service, RabbitMQ, PostgreSQL and observability.',
      caption:
        'React/Vite goes through Kong. The gateway routes REST and Socket.IO to the Game Service, Keycloak issues JWTs, Game and Wallet validate them via JWKS, RabbitMQ carries the financial commands and Prometheus, Grafana, Jaeger and OpenTelemetry make the operation visible.'
    },
    points: [
      {
        title: 'Financial consistency',
        body: 'Game never changes a balance directly. Debits and credits go through RabbitMQ, an outbox in Game, an inbox in Wallet and idempotent commands.'
      },
      {
        title: 'Auditable realtime',
        body: 'Each round publishes snapshot, betting window, ticks, crash, settlement, bets and cashouts over Socket.IO.'
      },
      {
        title: 'Observable operations',
        body: 'Prometheus tracks bets, cashouts, WebSocket, RTP, auto bet and wallet commands. Jaeger receives traces through OTEL.'
      },
      {
        title: 'Security and identity',
        body: 'Keycloak handles login with authorization code flow and PKCE on the frontend. The NestJS services validate JWTs via JWKS.'
      },
      {
        title: 'Verifiable mechanics',
        body: 'Provably fair with serverSeedHash before the round, serverSeed revealed after the crash, HMAC SHA-256, auto cashout and Martingale auto bet.'
      },
      {
        title: 'Tests',
        body: 'Bun test, Vitest, Playwright, API and browser E2E, Docker healthchecks and a baseline quality gate. The README records 17 API E2E tests, 7 browser tests, 84.58% coverage and 1.46% duplication.'
      }
    ],
    closing:
      'The case is about context boundaries. Money moves through idempotent messaging, and the operation is instrumented end to end.'
  },
  iaejovem: {
    context: 'HackFaesa2025',
    headline: "Emotional support inside the school routine, without exposing the student's conversation.",
    summary:
      'Students talk to Ayla, an AI with a warm tone. Teachers see a score and attention signals but never read the private content. Chat, score and dashboard live in separate layers.',
    readings: [
      { label: 'roles', value: '3, student, teacher, admin' },
      { label: 'score', value: '0 to 10, conversation stays closed' },
      { label: 'AI', value: 'Abacus.AI, streaming' },
      { label: 'trail', value: 'audit log for sensitive actions' }
    ],
    repoLabel: 'Repository',
    story:
      'Students need a private place to talk. The school needs to notice when something deserves attention. The project keeps the private chat, the emotional score and the teaching dashboard apart.',
    video: {
      label:
        'Video of IAeJovem: the student opens the chat and says exam week is wearing them out, Ayla answers warmly and asks more, and the rewards shop shows up at the end.',
      caption:
        'From the student dashboard to the chat with Ayla and the points shop. The app is running locally, and the AI replies in this video are sample texts.'
    },
    screens: [
      {
        alt: 'A conversation with Ayla: the student says they are tired from exam week and Ayla responds warmly and asks what weighs on them most.',
        caption: "A conversation with Ayla. The AI's reply in this screenshot is sample text."
      },
      {
        alt: 'Student dashboard with shortcuts to chat, points and the store, plus conversation and point counters.',
        caption: "The student's dashboard with points, this week's conversations and the rewards store."
      }
    ],
    architecture: {
      alt: 'IAeJovem architecture diagram with actors, RBAC middleware, dashboards, API routes, Abacus AI and a Prisma PostgreSQL data layer.',
      caption:
        "Middleware opens routes by role, dashboards call API Routes, Ayla talks through Abacus.AI and the emotional analysis stays separate from the private text."
    },
    points: [
      {
        title: 'Privacy by design',
        body: 'Teachers follow the score and alerts. The conversation itself never reaches their dashboard.'
      },
      {
        title: 'More than a chat',
        body: 'Points, rewards, dashboards, notifications, auditing and bulk actions.'
      },
      {
        title: 'Ayla has her own voice',
        body: 'The conversation was written to sound warm, young and direct.'
      }
    ],
    closing:
      'AI in a sensitive product: useful to the school, with an enforced boundary around the privacy of whoever is talking.'
  },
  'case-flow': {
    context: 'InovaApp2025',
    headline: 'A loose message goes in, an organized ticket comes out.',
    summary:
      "A ticketing system with a Kanban board, access by department and a chatbot that reads the user's message, pulls out the context and creates the ticket with title, category and priority already filled in.",
    readings: [
      { label: 'input', value: 'message → ticket' },
      { label: 'status', value: '4 Kanban columns' },
      { label: 'roles', value: 'Admin, IT, Support, Finance' },
      { label: 'history', value: 'the conversation becomes context' }
    ],
    repoLabel: 'Repository',
    story:
      'Users describe the problem their own way, and the team needs an organized ticket to act on. The AI sits in that handoff: it reads the message, suggests a structure and hands the Kanban a ticket that is closer to ready for triage.',
    video: {
      label:
        'Video of Case Flow: in the chatbot, someone writes that the second floor printer is not printing, gets a summary with title, IT department and high priority, confirms, and the ticket is created.',
      caption:
        'The message becomes a ticket summary, the person confirms and the chatbot creates it. The app is running locally, and the AI analysis in this video is a sample.'
    },
    screens: [
      {
        alt: 'Case Flow Kanban dashboard with new, in-progress, finished and reopened tickets, each with department and priority.',
        caption: 'Kanban with tickets by status, department and priority.'
      },
      {
        alt: 'Case Flow chatbot turning a message into a ticket summary with title, description, IT department and high priority.',
        caption: "The chatbot turns the message into a ticket and asks for confirmation. The AI analysis in this screenshot is sample data."
      }
    ],
    architecture: {
      alt: 'Case Flow architecture diagram with users, Next.js frontend, serverless API Routes, Abacus.AI NLP, Prisma ORM, NextAuth and PostgreSQL.',
      caption:
        'The UI sends messages and actions to serverless API Routes. External NLP interprets the request and Prisma stores tickets, users and comments in PostgreSQL.'
    },
    points: [
      {
        title: 'Where the AI fits',
        body: 'AI turns free text into data the team can actually use.'
      },
      {
        title: 'Ownership by department',
        body: 'Roles and categories make it clear who can see, take and resolve each request.'
      },
      {
        title: 'One closed loop',
        body: 'Ticket, comments, status, Kanban and history live in the same flow.'
      }
    ],
    closing:
      'The AI understands intent, organizes the request and sends the ticket into the support flow with the structure the team needs.'
  },
  'dev-roast': {
    context: 'AI code review',
    headline: 'AI code review that ends on a page worth sharing.',
    summary:
      'Users paste a snippet and get technical critique, a score, a verdict, suggestions and a result page. Underneath it is server-first: tRPC, Drizzle, Server Components and syntax highlighting done on the server.',
    readings: [
      { label: 'render', value: 'server-first' },
      { label: 'types', value: 'Drizzle → tRPC → React' },
      { label: 'highlight', value: 'Shiki on the server' },
      { label: 'output', value: 'shareable page + OG image' }
    ],
    repoLabel: 'Repository',
    story:
      'Dev-roast starts with pasting a piece of code. The tone is a roast, and the product returns analysis, score, verdict, suggestions and a final page that works as shareable content.',
    video: {
      label:
        'Video of Dev-roast: a function with three nested ifs goes into the editor, the roast my code button is clicked, and out come a 2.4 out of 10 score, the roast line, the analysis and a suggested fix.',
      caption:
        'I drop in the code, ask for the roast and get a score, an analysis and a better version. The app is running locally, and the AI analysis in this video is a sample.'
    },
    screens: [
      {
        alt: 'Dev-roast home screen with the code editor, roast mode on and the roast my code button.',
        caption: 'The input editor, with language detection and roast mode.'
      },
      {
        alt: 'Share image for a roast: score 1.8 out of 10, verdict needs serious help and the roast line.',
        caption: 'The image generated to share a result. Sample roast.'
      },
      {
        alt: 'Dev-roast Shame Leaderboard listing the lowest-scoring code with a snippet of each.',
        caption: 'The leaderboard of the worst code, rendered with Shiki on the server.'
      }
    ],
    architecture: {
      alt: 'Dev-roast architecture diagram with Client, Next.js App Router, tRPC Router, Gemini and PostgreSQL.',
      caption:
        'Server-first flow: pages and Server Components prepare data through tRPC, mutations go through an API Route, the analysis uses Gemini and results are stored in PostgreSQL with Drizzle ORM.'
    },
    points: [
      {
        title: 'A tone that sticks',
        body: 'The roast gives the analysis a voice so the result is easier to remember.'
      },
      {
        title: 'Current stack',
        body: 'Next.js 16, React 19, tRPC, TanStack Query, Drizzle and Tailwind v4.'
      },
      {
        title: 'Less work for the client',
        body: 'Server Components, prefetch with hydration and server-side Shiki cut the work the browser has to do.'
      }
    ],
    closing: 'AI to review code, a shareable page as the output and a server-first architecture underneath.'
  },
  'nasa-space-apps-2026': {
    context: "NASA's worldwide challenge",
    challenge: {
      short: "NASA's worldwide hackathon: two days, the agency's open data, 14 and 15 November 2026.",
      body: "The NASA Space Apps Challenge is NASA's worldwide hackathon, which the agency presents as the largest annual hackathon in the world. Over two days, teams gathered at hundreds of local events use open data from NASA and 17 partner space agencies to solve challenges written by their experts. The 2026 edition took place on 14 and 15 November, with teams of up to six people. Ours picked the Lunar Landing Site Navigator challenge."
    },
    headline: "Will a lander at the Moon's south pole see the Sun and the Earth? For how long?",
    summary:
      "Lunar Landing Site Navigator, our team's project for the NASA Space Apps Challenge 2026. You pick a Site and a Window, and the app tells you when the Sun and the Earth go out of view and which terrain feature hides each one. FastAPI and NumPy in the engine, SPICE and the LOLA maps for data, React and Three.js in the interface.",
    readings: [
      { label: 'sites', value: '134, 130 from Artemis' },
      { label: 'horizon', value: '720 rays at 3 resolutions' },
      { label: 'ephemeris', value: 'SPICE with DE440' },
      { label: 'validation', value: '29 of 32 checks pass' }
    ],
    repoLabel: 'Repository',
    story:
      "At the Moon's south pole the Sun stays within about 1.5° of the horizon and circles it once a month, so a single ridge decides whether a solar panel works. We took that to the Lunar Landing Site Navigator challenge as one question: from that point, in that window, does the lander see the Sun and the Earth? All computation happens in the backend, the whole Query fits in the link and every answer names what hid the Sun or the Earth. The Sun matters because it charges the panels, and the Earth because without it in view there is no direct communication.",
    glossary: [
      {
        term: 'Site',
        body: 'An exact point on the Moon, given by latitude and longitude. The app has 134 of them, and a typed coordinate becomes a Site too.'
      },
      {
        term: 'Window',
        body: 'The time span the question covers: a start instant and a duration. The default is one lunar month, about 29.5 days.'
      },
      {
        term: 'Artemis',
        body: 'The NASA programme to take people back to the Moon. 130 of the Sites come from a list of candidate landing sites published for it.'
      },
      {
        term: 'The engine',
        body: 'The part of the system that does the maths. It takes the Site and the Window, works out where the Sun and the Earth are in the sky and compares that with the terrain around. It is a Python program running on the server, and the screen only shows the result.'
      },
      {
        term: 'Ephemeris',
        body: 'Tables that say where each body is at each instant. They are how the engine knows which way the Sun and the Earth lie as seen from the Moon.'
      },
      {
        term: 'SPICE and DE440',
        body: 'SPICE is the NASA toolkit for computing positions in space, the same one real missions use. DE440 is the ephemeris it reads: the JPL file with the orbits of the Sun, the Earth and the Moon.'
      },
      {
        term: 'DEM',
        body: 'Short for Digital Elevation Model, a map of terrain heights. Each small square holds the altitude of that patch of ground. A 20 m DEM has one value every 20 metres, and the smaller the number, the more detail.'
      },
      {
        term: 'LOLA',
        body: 'Lunar Orbiter Laser Altimeter, the instrument on the NASA LRO probe that measures the height of the lunar ground by firing a laser from orbit. The DEMs the engine uses come from those measurements.'
      },
      {
        term: 'Horizon mask',
        body: 'The horizon line seen from a Site. For each direction around it, it keeps the height of the highest terrain that way. If the Sun is below that line, it is hidden.'
      },
      {
        term: 'Occluder',
        body: 'The mountain, ridge or crater rim that forms the horizon in one direction. It is what hides the Sun or the Earth.'
      },
      {
        term: 'IAU and the Gazetteer',
        body: 'The IAU is the International Astronomical Union, which gives craters and mountains their official names. The Gazetteer is the catalogue of those names, and it is where the name of whatever hid the Sun comes from.'
      },
      {
        term: 'Sunset and Earthset',
        body: 'The instant the Sun, or the Earth, goes behind the terrain. Sunrise and Earthrise are the way back. At the pole the terrain causes most of them, not the rotation of the Moon.'
      },
      {
        term: 'Sun fraction',
        body: 'The share of the disc of the Sun above the horizon at an instant, from 0 to 100%.'
      },
      {
        term: 'JPL Horizons',
        body: 'A service from JPL, the NASA laboratory, that computes where bodies are in the sky. It is the independent reference used to check that the numbers from the engine agree.'
      }
    ],
    screensNote: 'Screenshots of the app published at lunar.luizfbm.win.',
    video: {
      label:
        "Video of the app: from the south pole map the lander touches down at Connecting Ridge CR03, a 14-day Window is chosen, and the ground view shows the Earth going down behind the ridge and the Sun going behind the terrain.",
      caption:
        'The whole flow in the published app: I pick Site CR03 at Connecting Ridge and a 14-day Window with VIPER. In the ground view, the no-link period shows the Earth going down behind the ridge, and the battery period shows the Sun already behind the terrain.'
    },
    screens: [
      {
        alt: 'Ground view at Site 001, Connecting Ridge: the Sun over the terrain, the Earth overhead, the Window timeline and the panel with Sun and Earth hours.',
        caption:
          'The ground view at Connecting Ridge. In this Window the Sun does not set, and the Earth goes behind Mons Malapert, 134 km away.'
      },
      {
        alt: "Map of the Moon's south pole with the regions marked, including Connecting Ridge, Mons Malapert, Haworth, Nobile Rim and Shackleton.",
        caption: 'The south pole from above, with the catalogue regions and the chosen Site.'
      },
      {
        alt: 'Proof page with the table of where a number can be wrong: source of error, size, effect on the answer and where the size comes from.',
        caption: 'The Proof page opens by saying where a number can be wrong, before it lists the checks.'
      }
    ],
    architecture: {
      alt: 'Lunar Landing Site Navigator diagram with the React and Three.js interface, the FastAPI API, the visibility engine and NASA data.',
      caption:
        "The interface sends the Query to the API through the OpenAPI contract. The engine gets the Sun's and the Earth's positions from SPICE every 15 minutes, builds the Horizon mask with 720 rays over the LOLA DEMs and compares the two. Queue, cache and the assistant sit at the edge of the API."
    },
    points: [
      {
        title: 'A horizon at three resolutions',
        body: "One ray every 0.5° of azimuth over nested DEMs: 20 m out to 5 km, 80 m out to 100 km and 240 m out to 300 km. Each ray allows for the Moon's curvature and keeps the highest angle."
      },
      {
        title: 'What did the hiding',
        body: "Every Sunset, Sunrise, Earthset and Earthrise comes with its Occluder: azimuth, distance and the feature's name in the IAU Gazetteer."
      },
      {
        title: 'The Sun as a disc',
        body: 'The Sun counts as visible while any part of its disc is above the horizon, and the Earth counts by its centre. A partly visible Sun never rounds to 0% or to 100%.'
      },
      {
        title: 'Validation without tuning',
        body: "There are 32 published checks against JPL Horizons, the eclipse of 14 March 2025, NASA's 18.6-year map and real landings. 29 pass, 2 fail and 1 is only an example. No tolerance was changed to make a check pass, and the failing ones are listed first."
      },
      {
        title: 'Negative controls',
        body: 'Some checks have to fail on purpose, such as turning the horizon silhouette by 1° or shifting time by 10 minutes. They show the test can tell a wrong answer from a right one.'
      },
      {
        title: 'Operations',
        body: 'Three containers on one VPS with Docker Compose: the backend, Caddy and a Cloudflare Tunnel. The engine runs 4 jobs at once, and when the queue is full the API answers 503 busy with Retry-After.'
      },
      {
        title: 'Built with AI agents',
        body: 'The team chose the question, the data, the models and the tolerances. Agents wrote most of the code on their own branches, and a pull request only went in once the diff was read and the checks were green. The numbers in the app come from NASA data, not from a language model.'
      }
    ],
    closing: 'The app answers one question and shows, on the same page, where that answer can be wrong.'
  }
};
