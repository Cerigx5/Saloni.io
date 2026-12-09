/* ==========================================================================
   SALONI — PORTFOLIO CONTENT CONFIGURATION
   Edit this file to update your projects, bio, email, LinkedIn, GitHub,
   and LeetCode links.
   ========================================================================== */

export const assetUrl = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectSection {
  eyebrow: string;
  heading: string;
  body: string[];
  callout?: {
    title: string;
    text: string;
  };
  imageCaption?: string;
}

export interface ProjectItem {
  id: string;
  num: string;
  slug: string;
  title: string;
  role: string;
  status?: string;
  company: string;
  year: string;
  services: string[];
  categories: string[];
  summaryBefore: string;
  summaryHighlight: string;
  ctaLabel: string;
  image: string;
  fallbackGradient: string;
  accentColor: string;
  isPlayground?: boolean;
  liveNote?: string;
  privacyNote?: string;
  kpis?: ProjectMetric[];
  sections?: ProjectSection[];
}

export interface PlaygroundSketch {
  id: string;
  title: string;
  prompt: string;
  tags: string[];
  type:
    | 'flow-field'
    | 'attention-matrix'
    | 'latent-walk'
    | 'diffusion-denoise'
    | 'embedding-galaxy'
    | 'fluid-ink'
    | 'split-flap'
    | 'ascii-vision'
    | 'reaction-diffusion'
    | 'acoustic-wave'
    | 'kinetic-type'
    | 'cellular-automata';
}

export interface ExperienceItem {
  num: string;
  duration: string;
  role: string;
  company: string;
  subtitle: string;
  description: string;
  tags: string[];
}

export interface AccomplishmentItem {
  num: string;
  issuer: string;
  title: string;
  detail: string;
  url: string;
  cta: string;
}

export interface SkillPillar {
  num: string;
  title: string;
  detail: string;
}

export const SITE = {
  name: 'SALONI GOYAL',
  stackTop: 'SALONI',
  stackBottom: 'GOYAL',
  heroRoles: [
    ['AI', 'ENGINEER'],
    ['AGENTIC', 'ARCHITECT'],
    ['CLOUD', 'BUILDER'],
  ] as [string, string][],
  heroMetaLeftTop: 'AI ENGINEER · AGENTIC AI & GCP',
  heroMetaLeftBottom: 'TATA CONSULTANCY SERVICES',
  introStatement:
    'I’M AN AI ENGINEER ARCHITECTING PRODUCTION AGENTIC SYSTEMS, ENTERPRISE LLM APPLICATIONS, AND SCALABLE CLOUD INFRASTRUCTURE ON GCP.',
  marqueeItems: [
    'AGENTIC AI',
    'VERTEX AI',
    'GOOGLE CLOUD',
    'LANGCHAIN',
    'PRODUCTION LLMS',
  ],
  aboutLead:
    'I’m an AI Engineer with nearly 2 years of experience specializing in architecting Agentic AI systems, scalable cloud solutions on Google Cloud Platform (GCP), and enterprise-grade LLM applications. I design autonomous multi-agent workflows, deploy high-throughput RAG architectures, and build production AI services that solve real-world problems with measurable impact.',
  aboutSide:
    'Full-stack AI engineering and cloud toolkit built across enterprise GCP deployments and quantitative analytics: Agentic AI systems, Vertex AI, Large Language Models (LLMs), LangChain orchestration, scalable Google Cloud services, and Python & SQL data modeling.',
  portraitUrl: assetUrl('/images/saloni-portrait.jpg'),
  email: 'goyal.saloni010@gmail.com',
  linkedinLabel: 'linkedin.com/in/saloni-goyal-86186577890',
  linkedinUrl: 'https://www.linkedin.com/in/saloni-goyal-86186577890',
  githubLabel: 'github.com/Cerigx5',
  githubUrl: 'https://github.com/Cerigx5',
  leetcodeLabel: 'leetcode.com/u/cerigx5',
  leetcodeUrl: 'https://leetcode.com/u/cerigx5/',
  location: 'AI & CLOUD ENGINEER',
  year: '2026',
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    num: '01',
    duration: 'JUN 2025 – NOW',
    role: 'AI & Cloud Engineer',
    company: 'Tata Consultancy Services',
    subtitle: 'GCP Project — Agentic AI, Vertex AI, LLM, LangChain & Cloud',
    description:
      'Working on an enterprise Google Cloud Platform (GCP) project focused on designing and deploying intelligent Agentic AI systems. Utilizing Vertex AI, Large Language Models (LLMs), LangChain orchestration, and scalable Google Cloud services to automate complex reasoning workflows and build reliable cloud-native AI solutions.',
    tags: ['GCP', 'Agentic AI', 'Vertex AI', 'LLM', 'LangChain', 'Cloud'],
  },
  {
    num: '02',
    duration: 'JUN 2024 – JUN 2025',
    role: 'Data Analyst',
    company: 'Reimen Solutions',
    subtitle: 'Quantitative Analytics, Data Modeling & Business Intelligence',
    description:
      'Served as a Data Analyst responsible for analytical data modeling, automated reporting workflows, and quantitative analysis. Built structured datasets and executive business intelligence visualizations to surface clear operational insights and data-backed recommendations.',
    tags: ['Data Analytics', 'Statistical Modeling', 'SQL & Python', 'BI Insights'],
  },
];

export const SKILL_PILLARS: SkillPillar[] = [
  {
    num: '01',
    title: 'Agentic AI & Autonomous Multi-Agent Workflows',
    detail: 'LangChain orchestration, tool calling, deterministic reasoning graphs, and enterprise task automation.',
  },
  {
    num: '02',
    title: 'Cloud Engineering & GCP Infrastructure',
    detail: 'Vertex AI, Cloud Run, scalable cloud-native microservices, and production deployment pipelines.',
  },
  {
    num: '03',
    title: 'Production LLMs, Fine-Tuning & High-Throughput RAG',
    detail: 'Enterprise LLM applications, hybrid retrieval, Python & SQL data modeling, and measurable reliability.',
  },
];

export const ACCOMPLISHMENTS: AccomplishmentItem[] = [
  {
    num: '01',
    issuer: 'GOOGLE CLOUD',
    title: 'Professional Cloud Architect (Credly)',
    detail: 'Enterprise GCP infrastructure, IAM security, networking, and resilient multi-region systems.',
    url: 'https://www.credly.com/badges/11857abb-6d0f-4a1e-a159-d2650b012c0d/public_url',
    cta: 'VIEW BADGE',
  },
  {
    num: '02',
    issuer: 'ANTHROPIC',
    title: 'Claude Certified Architect — Professional (Credly)',
    detail: 'Agentic workflows, structured tool calling, prompt engineering, and grounded evaluation.',
    url: 'https://www.credly.com/badges/f77f8024-f4cd-4333-bd7b-4576dd207245/public_url',
    cta: 'VIEW BADGE',
  },
  {
    num: '03',
    issuer: 'LEETCODE',
    title: 'Algorithmic Problem Solving (@cerigx5)',
    detail: 'Consistent competitive practice across algorithms, graphs, trees, and dynamic programming.',
    url: 'https://leetcode.com/u/cerigx5/',
    cta: 'OPEN PROFILE',
  },
];

export const WORK_FILTERS = [
  { id: 'ALL', label: 'ALL', count: 3 },
  { id: 'AGENTS', label: 'AGENTS', count: 2 },
  { id: 'ML SYSTEMS', label: 'ML SYSTEMS', count: 3 },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aurora',
    num: '01',
    slug: 'aurora',
    title: 'AURORA',
    role: 'MULTIMODAL AGENTIC AI',
    company: 'Flagship Architecture',
    year: '2026',
    services: [
      '7-Phase Agent Loop',
      '7 Domain Specialists',
      '14 Bounded Tools',
      'Voice, Vision & Docs',
      'WebGL Lorentzian Wave',
    ],
    categories: ['AGENTS', 'ML SYSTEMS', 'CREATIVE AI'],
    summaryBefore:
      'A multimodal agentic AI companion that perceives voice, camera frames, and documents, routes across 7 domain specialists with hysteresis, and executes 14 bounded tools inside a 7-phase loop. ',
    summaryHighlight: 'Powered by a real-time WebGL chromatic Lorentzian wave.',
    ctaLabel: 'VIEW CASE STUDY',
    image: assetUrl('/images/aurora.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #E9E9E6 0%, #dcdbd6 55%, #111111 100%)',
    accentColor: '#3B66F5',
    liveNote: 'Multimodal Agentic AI — Voice, Camera Vision, Documents, 7 Specialists & 14 Tools.',
    privacyNote: 'Session-isolated SQLite WAL memory with per-user encrypted credentials & bounded tool schemas.',
    kpis: [
      { value: '7 PHASES', label: 'Perceive → Shortcut → Route → Retrieve → Compose → Act → Learn' },
      { value: '7 EXPERTS', label: 'Hysteresis-routed specialists with emergency clinical override' },
      { value: '14 TOOLS', label: 'Bounded planner (4 steps / 12s max) that never raises exceptions' },
    ],
    sections: [
      {
        eyebrow: '01 / MULTIMODAL AGENT LOOP',
        heading: 'Every turn runs the same deterministic 7-phase pipeline with full trace observability.',
        body: [
          'Aurora unifies text, live camera frames, document uploads, and streaming neural voice inside a single FastAPI + SQLite WAL runtime. Rather than forwarding every prompt blindly to an LLM, roughly a third of real turns resolve deterministically in the Shortcut phase (reminders, media playback, quick lookups) with zero model latency.',
          'When reasoning is required, the hysteresis-based router scores the message against 7 domain specialists — Aurora, Vita, Forge, Sol, Quill, Iris, and Kepler — preventing mid-consultation whiplash while immediately escalating critical health phrases via emergency override.',
        ],
        imageCaption: 'Interactive Aurora WebGL wave — click any specialist above to trigger the gather-to-filament handover.',
      },
      {
        eyebrow: '02 / BOUNDED PLANNING & GROUNDED CRITIC',
        heading: '14 schema-validated tools, cosine-gated memory, and a self-checking critic.',
        body: [
          'The planner exposes 14 typed tools (document RAG, web search, memory recall, goal scheduling, PDF authoring, image studio) capped at MAX_STEPS = 4 and MAX_SECONDS = 12. Session and expert IDs are bound server-side so the model can never reach across user tenants, and tool failures return structured observations instead of crashing the turn.',
          'Before streaming finishes, grounded replies pass through Aurora’s self-checking critic against retrieved evidence, while an async learning pass distils durable user memories and standing advice.',
        ],
        callout: {
          title: 'Iconic Visual Identity: Chromatic Lorentzian Wave',
          text: 'Aurora’s interface is anchored by a custom WebGL fragment shader evaluated per pixel from an analytic Lorentzian distance field — shifting smoothly between 5-tone translucent silk veils on warm paper and gathering into a single filament whenever a specialist handover occurs.',
        },
        imageCaption: '7-phase trace architecture & specialist spectrum handover.',
      },
      {
        eyebrow: '03 / RESILIENCE & EVALUATION',
        heading: 'Multi-provider LLM failover and automated scenario evals.',
        body: [
          'Built with automatic provider failover, per-turn Trace logging (/api/trace), and dedicated pytest + behavioral eval suites covering routing hysteresis, bounded planning, access isolation, and critic grounding.',
        ],
      },
    ],
  },
  {
    id: 'project-02',
    num: '02',
    slug: 'project-two',
    title: 'PROJECT 02',
    role: 'AI SYSTEMS ENGINEER',
    status: 'UNDER PROCESS',
    company: 'In Development',
    year: '2026',
    services: ['Hybrid Retrieval', 'Reranking', 'Citation Grounding'],
    categories: ['ML SYSTEMS', 'AGENTS'],
    summaryBefore:
      'Currently under process — a deep-retrieval and context-engineering system built for high-precision reasoning. ',
    summaryHighlight: 'Architecture & benchmarks coming soon.',
    ctaLabel: 'VIEW CASE STUDY',
    image: assetUrl('/images/project-two.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #272932 0%, #525972 55%, #d6d9e0 100%)',
    accentColor: '#6D5EF5',
    liveNote: 'Under process — check back soon for the full technical write-up and live demo.',
    kpis: [
      { value: 'WIP', label: 'Hybrid dense + sparse retrieval & reranking pipeline in progress' },
      { value: '2026', label: 'Target release window for benchmarks and open documentation' },
      { value: '02', label: 'Second flagship build in Saloni’s AI Engineering portfolio' },
    ],
    sections: [
      {
        eyebrow: '01 / STATUS',
        heading: 'Currently under process.',
        body: [
          'This slot is reserved for your second personal AI project. Update its title, description, metrics, and images in src/data/portfolio.ts once ready.',
        ],
      },
    ],
  },
  {
    id: 'project-03',
    num: '03',
    slug: 'project-three',
    title: 'PROJECT 03',
    role: 'ML INFRASTRUCTURE',
    status: 'UNDER PROCESS',
    company: 'In Development',
    year: '2026',
    services: ['Inference Ops', 'Model Evals', 'Streaming API'],
    categories: ['ML SYSTEMS'],
    summaryBefore:
      'Currently under process — focused on inference throughput, evaluation harnesses, and model observability. ',
    summaryHighlight: 'Currently in active build.',
    ctaLabel: 'VIEW CASE STUDY',
    image: assetUrl('/images/project-three.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #171717 0%, #343430 60%, #7d796f 100%)',
    accentColor: '#D97736',
    liveNote: 'Under process — architecture notes and latency benchmarks in active development.',
    kpis: [
      { value: 'WIP', label: 'Inference pipeline & telemetry profiler under active construction' },
      { value: '2026', label: 'Target release window for performance benchmarks' },
      { value: '03', label: 'Third flagship build in Saloni’s AI Engineering portfolio' },
    ],
    sections: [
      {
        eyebrow: '01 / STATUS',
        heading: 'Currently under process.',
        body: [
          'This slot is reserved for your third personal AI project. Update its title, description, metrics, and images in src/data/portfolio.ts once ready.',
        ],
      },
    ],
  },
];

export const PLAYGROUND_FILTERS = [
  'ALL',
  'INTERACTIVE',
  'AMBIENT',
  'AI VIZ',
  'SHADERS',
  'TYPE',
  'MOTION',
  '3D',
];

export const PLAYGROUND_SKETCHES: PlaygroundSketch[] = [
  {
    id: 'flow-field',
    title: 'NEURAL FLOW FIELD',
    prompt: 'Move cursor to bend vector streamlines',
    tags: ['INTERACTIVE', 'AI VIZ', 'MOTION'],
    type: 'flow-field',
  },
  {
    id: 'attention-matrix',
    title: 'TOKEN ATTENTION MATRIX',
    prompt: 'Hover tokens to inspect multi-head weights',
    tags: ['INTERACTIVE', 'AI VIZ'],
    type: 'attention-matrix',
  },
  {
    id: 'latent-walk',
    title: 'LATENT SPACE WALK',
    prompt: 'Click anywhere to sample a new manifold orbit',
    tags: ['INTERACTIVE', 'AI VIZ', '3D'],
    type: 'latent-walk',
  },
  {
    id: 'diffusion-denoise',
    title: 'DIFFUSION DENOISER',
    prompt: 'Move across canvas to sweep denoising timesteps',
    tags: ['INTERACTIVE', 'SHADERS', 'AI VIZ'],
    type: 'diffusion-denoise',
  },
  {
    id: 'embedding-galaxy',
    title: 'EMBEDDING GALAXY',
    prompt: 'Move pointer to orbit 3D semantic clusters',
    tags: ['INTERACTIVE', '3D', 'AI VIZ'],
    type: 'embedding-galaxy',
  },
  {
    id: 'fluid-ink',
    title: 'EULERIAN INK SOLVER',
    prompt: 'Stir the ink pool — click to inject dye',
    tags: ['INTERACTIVE', 'SHADERS', 'MOTION'],
    type: 'fluid-ink',
  },
  {
    id: 'split-flap',
    title: 'SPLIT-FLAP INFERENCE LOG',
    prompt: 'Click to trigger next model benchmark cycle',
    tags: ['INTERACTIVE', 'TYPE', 'MOTION'],
    type: 'split-flap',
  },
  {
    id: 'ascii-vision',
    title: 'ASCII FEATURE MAP',
    prompt: 'Move pointer to focus edge-detection kernel',
    tags: ['INTERACTIVE', 'TYPE', 'SHADERS'],
    type: 'ascii-vision',
  },
  {
    id: 'reaction-diffusion',
    title: 'GRAY-SCOTT MORPHOGEN',
    prompt: 'Click to seed new wave instabilities',
    tags: ['AMBIENT', 'SHADERS'],
    type: 'reaction-diffusion',
  },
  {
    id: 'acoustic-wave',
    title: 'VOICE TOKEN SPECTROGRAM',
    prompt: 'Ambient real-time harmonic frequency field',
    tags: ['AMBIENT', 'MOTION'],
    type: 'acoustic-wave',
  },
  {
    id: 'kinetic-type',
    title: 'STRETCH TYPE MESH',
    prompt: 'Move horizontally & vertically to warp glyphs',
    tags: ['INTERACTIVE', 'TYPE', 'MOTION'],
    type: 'kinetic-type',
  },
  {
    id: 'cellular-automata',
    title: 'EMERGENT LIFE LATTICE',
    prompt: 'Ambient 3D-projected cellular automata grid',
    tags: ['AMBIENT', '3D'],
    type: 'cellular-automata',
  },
];
