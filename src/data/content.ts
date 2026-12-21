/* ------------------------------------------------------------------
   Single source of truth for every word on the site.
   Everything here comes from Raj's resume (Dec 2026) and GitHub.
------------------------------------------------------------------- */

export const PROFILE = {
  name: 'Raj Kokate',
  role: 'Software Engineer · Full-Stack · AI/ML',
  location: 'Indore, Madhya Pradesh',
  email: 'rajkokater@gmail.com',
  github: 'https://github.com/Raj1865',
  linkedin: 'https://www.linkedin.com/in/raj-kokate',
  resume: '/Raj_Kokate_Resume.pdf',
};

export const NAV = [
  { id: 'play', label: 'PLAY' },
  { id: 'about', label: 'PLAYER' },
  { id: 'skills', label: 'INVENTORY' },
  { id: 'projects', label: 'QUESTS' },
  { id: 'trophies', label: 'TROPHIES' },
  { id: 'journey', label: 'MAP' },
  { id: 'contact', label: 'BOSS' },
] as const;

export const HERO_STATS = [
  { value: '8.89', label: 'CGPA / 10' },
  { value: '1ST', label: 'HACKATHON' },
  { value: 'MULTI', label: 'PATENTS' },
  { value: '2', label: 'ORACLE CERTS' },
];

export const MARQUEE = [
  'FULL-STACK', 'AI / ML', 'ANDROID', 'HACKATHON WINNER', 'PATENT CO-INVENTOR',
  'ORACLE CERTIFIED', 'PUBLISHED RESEARCHER', 'DESIGN HEAD', 'SHIPS ON TIME',
];

export const CHARACTER_SHEET = [
  { k: 'CLASS', v: 'Software Engineer (Full-Stack · AI/ML)' },
  { k: 'GUILD', v: 'VIT Vellore · B.Tech IT' },
  { k: 'BASE', v: 'Indore, Madhya Pradesh' },
  { k: 'GRADUATES', v: '2027' },
  { k: 'SIDE CLASS', v: 'Design Head, DLA Club' },
  { k: 'STATUS', v: 'Open to full-time roles' },
];

export const EDUCATION = [
  {
    school: 'Vellore Institute of Technology',
    detail: 'B.Tech, Information Technology',
    place: 'Vellore, Tamil Nadu',
    when: '2023-2027',
    score: '8.89',
    unit: 'CGPA',
    pct: 88.9,
  },
  {
    school: 'Shri Barfani Academy',
    detail: 'Class XII (MPBSE)',
    place: 'Indore, Madhya Pradesh',
    when: '2023',
    score: '83.4',
    unit: '%',
    pct: 83.4,
  },
  {
    school: 'Sanmati Higher Secondary School',
    detail: 'Class X (CBSE)',
    place: 'Indore, Madhya Pradesh',
    when: '2021',
    score: '90.6',
    unit: '%',
    pct: 90.6,
  },
];

export type IconName =
  | 'code' | 'server' | 'database' | 'wrench' | 'chip' | 'chart' | 'bot'
  | 'trophy' | 'medal' | 'cert' | 'scroll' | 'bulb';

export const SKILLS: { icon: IconName; color: string; name: string; tag: string; items: string[] }[] = [
  { icon: 'code', color: 'var(--red)', name: 'Languages', tag: 'SYNTAX', items: ['Java', 'JavaScript', 'Python'] },
  {
    icon: 'server', color: 'var(--orange)', name: 'Backend & Mobile', tag: 'SERVER POWER',
    items: ['Node.js', 'Express.js', 'REST API Design', 'Firebase Realtime DB', 'Android Studio (Java)'],
  },
  { icon: 'database', color: 'var(--blue)', name: 'Databases', tag: 'DATA VAULT', items: ['MongoDB', 'MySQL'] },
  {
    icon: 'bot', color: 'var(--purple)', name: 'AI / Agentic Tools', tag: 'AI COMPANION',
    items: ['Claude Code', 'ChatGPT Codex', 'Google Antigravity', 'Prompt Engineering'],
  },
  {
    icon: 'chip', color: 'var(--green)', name: 'Core CS', tag: 'KNOWLEDGE BASE',
    items: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'Agile / SDLC'],
  },
  { icon: 'chart', color: 'var(--sky-deep)', name: 'Analytics', tag: 'DATA SIGHT', items: ['KNIME', 'Power BI', 'Excel', 'Google Sheets'] },
  { icon: 'wrench', color: 'var(--paper)', name: 'Tools', tag: 'UTILITY BELT', items: ['Git', 'GitHub', 'Figma'] },
];

export type Quest = {
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: 'gold' | 'green' | 'blue';
  metric?: { value: string; label: string };
  summary: string;
  points: string[];
  stack: string[];
  links: { label: string; href: string }[];
};

export const MAIN_QUESTS: Quest[] = [
  {
    title: 'Bond Beyond',
    subtitle: 'Academic burnout early-warning app',
    badge: '1ST PLACE',
    badgeTone: 'gold',
    metric: { value: '1L', label: 'INR PRIZE POOL' },
    summary:
      'Won 1st place at the Proctor-Proctee Hackathon, VIT 2026 with an app that warns students when their workload is heading towards burnout.',
    points: [
      'Reads tasks, calendar events and marks, gives a burnout score out of 100 with the reasons, and projects it three weeks ahead.',
      'Separate student, proctor and admin views: proctors see their students ranked by risk and can message them.',
      'AI advice and a study assistant that never receive the student\'s name, email or roll number.',
      'Shipped a companion Android app alongside the web platform.',
    ],
    stack: ['Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'Groq AI API', 'Android'],
    links: [
      { label: 'Live app', href: 'https://bond-beyond-private.onrender.com/' },
      { label: 'GitHub', href: 'https://github.com/Raj1865/BURNOUT-PREDICTION' },
    ],
  },
  {
    title: 'ThermaFL',
    subtitle: 'Thermal-aware federated learning',
    badge: 'CLEARED',
    badgeTone: 'green',
    metric: { value: '5s', label: 'TELEMETRY' },
    summary:
      'Federated learning that respects the phone it runs on: training pauses and resumes based on live device heat, battery and memory.',
    points: [
      'Android edge-node app streams battery temperature, battery level and free RAM to Firebase every 5 seconds.',
      'A Python control server computes a composite α throttle that dynamically pauses or resumes on-device training.',
      'Real-time dashboard with live telemetry, training status, loss/accuracy curves and an event log.',
    ],
    stack: ['Java (Android)', 'Python', 'Firebase', 'TensorFlow Lite', 'JavaScript', 'Chart.js'],
    links: [{ label: 'GitHub', href: 'https://github.com/Raj1865/ThermaFL' }],
  },
  {
    title: 'Mental Health Support Chatbot',
    subtitle: 'Depression detection with DistilBERT',
    badge: 'CLEARED',
    badgeTone: 'blue',
    metric: { value: '97.77%', label: 'ACCURACY' },
    summary:
      'A fine-tuned transformer that spots signs of depression in text, wrapped in a careful, empathetic chat experience.',
    points: [
      'Fine-tuned DistilBERT on a combined depression dataset: 97.77% test accuracy and 0.98 F1 across both classes.',
      'Streamlit chat UI with confidence-aware responses, session state and an always-visible crisis resources sidebar.',
    ],
    stack: ['Python', 'TensorFlow', 'HuggingFace', 'DistilBERT', 'Streamlit'],
    links: [{ label: 'GitHub', href: 'https://github.com/Raj1865/Depression_Predictor' }],
  },
];

export const SIDE_QUESTS = [
  {
    title: 'SafeChain',
    desc: "Women's safety platform for filing complaints, SOS alerts and secure routing, with zero-knowledge proofs.",
    stack: 'Java · Blockchain',
    href: 'https://github.com/Raj1865/SafeChain',
  },
  {
    title: 'Anugrah',
    desc: 'Responsive donation platform: submit item details, location and photos behind secure authentication.',
    stack: 'HTML · CSS · JavaScript',
    href: 'https://github.com/Raj1865/Anugrah',
  },
  {
    title: 'Banking Transaction App',
    desc: 'A secure, scalable banking application for handling transactions efficiently.',
    stack: 'Java',
    href: 'https://github.com/Raj1865/BankingTransactionApp',
  },
];

export const ACHIEVEMENTS = [
  {
    icon: 'trophy' as IconName,
    title: '1st Place, Proctor-Proctee Hackathon',
    meta: 'VIT · 2026 · ₹1,00,000 prize pool',
    desc: 'Built and pitched an end-to-end AI/ML system under hackathon time pressure.',
  },
  {
    icon: 'medal' as IconName,
    title: 'Medhavi Chatra Laptop Yojana Scholarship',
    meta: 'Government of Madhya Pradesh · ₹25,000',
    desc: 'Awarded for academic excellence.',
  },
];

export const CERTIFICATIONS = [
  {
    title: 'Oracle Certified Professional: Java SE 21 Developer',
    issuer: 'Oracle',
    year: '2026',
    href: 'https://catalog-education.oracle.com/ords/certview/sharebadge?id=F3325268D0D91C2F131C5DF487A9F04B952AF1B6FAB56309870F07D378B887B3',
  },
  {
    title: 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
    issuer: 'Oracle',
    year: '2025',
    href: 'https://catalog-education.oracle.com/ords/certview/sharebadge?id=D8E5D74106271CF8C24A9613ACACC3B60216CCA2E5D7F25D0F25564F79A11C02',
  },
];

export const PUBLICATIONS = [
  {
    kind: 'RESEARCH PAPER',
    title: 'No-Code and Low-Code: Democratizing Software Creation',
    meta: 'Accepted & presented at ICISML 2026 · DOI pending',
    when: '2026',
  },
];

export const PATENTS = [
  { title: 'Distributed State Reconciliation Using Semantic Graphs', app: '202641109895', when: 'Sep 2026' },
  { title: 'Adaptive Quantum-Resistant VPN', app: '202641051570', when: 'May 2026' },
  { title: 'Silent Logic Corruption Detection in Visual Workflows', app: '202641027777', when: 'Mar 2026' },
];

export const JOURNEY = [
  {
    when: '2021',
    level: 'LEVEL 1',
    title: 'Tutorial cleared',
    desc: 'Finished Class X (CBSE) at Sanmati Higher Secondary School, Indore with 90.6%.',
  },
  {
    when: '2023',
    level: 'LEVEL 2',
    title: 'Pressed start',
    desc: 'Completed Class XII (MPBSE) at Shri Barfani Academy with 83.4%, then joined B.Tech Information Technology at VIT Vellore.',
  },
  {
    when: '2025',
    level: 'LEVEL 3',
    title: 'Joined the guild',
    desc: 'Became Design Head of the DLA Club: led UI/UX, branding, event promotions, merch and social content, and turned requirements into briefs across event, tech and content teams. Earned the OCI AI Foundations certification.',
  },
  {
    when: '2026',
    level: 'LEVEL 4',
    title: 'Boss rush',
    desc: 'Won the Proctor-Proctee Hackathon, presented research at ICISML 2026, co-invented multiple published patent applications, built ThermaFL and became an Oracle Certified Java SE 21 Professional.',
  },
  {
    when: '2027',
    level: 'FINAL LEVEL',
    title: 'Castle in sight',
    desc: 'Graduating with a B.Tech in IT. Next stage: a team that ships real products, where I can own problems end to end.',
  },
];
