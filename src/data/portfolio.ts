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
  githubUrl?: string;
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
  { id: 'AGENTS', label: 'AGENTS', count: 3 },
  { id: 'ML SYSTEMS', label: 'ML SYSTEMS', count: 3 },
  { id: 'CREATIVE AI', label: 'CREATIVE AI', count: 2 },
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
    id: 'mellow',
    num: '02',
    slug: 'mellow',
    title: 'MELLOW',
    role: 'HYBRID RAG · MUSIC AI',
    status: 'LIVE PRODUCTION ARCHITECTURE',
    company: 'Full-Stack AI System',
    year: '2026',
    services: [
      'ChromaDB + FastEmbed',
      'BM25 + RRF Fusion',
      'Multilingual NLU',
      'Next.js 19 + FastAPI',
      'Audius Live Discovery',
    ],
    categories: ['AGENTS', 'ML SYSTEMS', 'CREATIVE AI'],
    summaryBefore:
      'An emotion-aware music discovery engine combining ChromaDB BGE-small dense embeddings, BM25 lexical matching, Reciprocal Rank Fusion, and multilingual Hinglish/English NLU with a continuous 2D Energy × Tone tuner. ',
    summaryHighlight: 'Curated live via Gemini/OpenRouter or zero-key deterministic fallback.',
    ctaLabel: 'VIEW CASE STUDY',
    image: assetUrl('/images/mellow-preview.svg'),
    fallbackGradient: 'linear-gradient(135deg, #1b1018 0%, #3a192a 55%, #05070c 100%)',
    accentColor: '#FA243C',
    githubUrl: 'https://github.com/Cerigx5/Mellow',
    liveNote: 'Hybrid RAG Engine — ChromaDB + BGE-small-en-v1.5 + BM25Okapi + Reciprocal Rank Fusion.',
    privacyNote: 'HMAC-signed session cookies (mt_session) & SQLite user mood-trajectory storage.',
    kpis: [
      { value: 'RRF FUSION', label: 'ChromaDB dense vectors (BGE-small-en-v1.5) + BM25Okapi sparse ranking' },
      { value: '10 MOODS', label: 'Multilingual NLU (English, Hindi, Hinglish, Korean, Tamil) + negation scope' },
      { value: '2D TUNER', label: 'Continuous Energy (Calm↔Hype) × Tone (Moody↔Bright) Euclidean distance' },
    ],
    sections: [
      {
        eyebrow: '01 / HYBRID RETRIEVAL & RECIPROCAL RANK FUSION',
        heading: 'Dense semantic intuition paired with exact-match lexical precision.',
        body: [
          'Mellow bridges free-form emotional prompts ("calm rainy night, no lyrics", "purane bollywood retro vibes") with curated audio streams. Its retrieval layer indexes every track in ChromaDB using BAAI/bge-small-en-v1.5 embeddings alongside an in-memory BM25Okapi sparse index, merging candidates via Reciprocal Rank Fusion (RRF) with an automatic word + char n-gram dense fallback when ONNX wheels are absent.',
          'Each turn exposes a full RagTrace inspecting intent classification, language fidelity, mood confidence, and fused candidate scores before curation.',
        ],
        imageCaption: 'Interactive acoustic resonance stage — click any mood preset above to modulate Energy × Tone harmonics.',
      },
      {
        eyebrow: '02 / MULTILINGUAL NLU & AGENT CURATION',
        heading: 'Clause-bounded negation, regional language fidelity, and continuous mood tuning.',
        body: [
          'The custom NLU parser (`nlu.py`) resolves 10 emotional prototypes, multi-word mood phrases, and cross-lingual aliases across Hindi/Devanagari, Punjabi, Tamil, Telugu, Korean, Japanese, Spanish, and French while respecting clause-bounded negation ("cheer me up, not sad").',
          'A continuous 2D Energy × Tone vector (`tune_distance`) lets users dial exact emotional texture (`Calm ↔ Hype`, `Moody ↔ Bright`) while Audius API discovery enriches catalog tracks with live full-length streams.',
        ],
        callout: {
          title: 'Resilient Zero-Key & Adversarial RAG Verification',
          text: 'Mellow runs seamlessly with Gemini or OpenRouter LLM refinement—or falls back deterministically (`deterministic_curate`) with zero API key required—backed by 2-layer adversarial RAG fidelity and regression tests (`test_rag_eval.py`, `test_rag_regression.py`).',
        },
        imageCaption: '5-stage Hybrid RAG pipeline: NLU Intent → Dense Vector → BM25 Sparse → RRF Fusion → Adaptive Curate.',
      },
      {
        eyebrow: '03 / FULL-STACK DELIVERY',
        heading: 'Next.js App Router SSR frontend paired with GZip-accelerated FastAPI.',
        body: [
          'Built with Next.js App Router (React 19, TypeScript, Tailwind CSS v4) streaming server-side authenticated state from FastAPI + SQLite (`users.db`) with GZip compression, SSR cache revalidation, and Render deployment configuration.',
        ],
      },
    ],
  },
  {
    id: 'cardiometrics',
    num: '03',
    slug: 'cardiometrics',
    title: 'CARDIOMETRICS',
    role: 'CLINICAL AI · ZERO-HALLUCINATION',
    status: '100% BLINDED AUC · DUAL MODE',
    company: 'Clinical Diagnostic Suite',
    year: '2026',
    services: [
      'Leakage-Free Ensemble',
      'OpenCV ECG Decoder',
      'Verbatim Evidence Spans',
      'Senior Companion RAG',
      'OOD & WCAG AAA Guardrails',
    ],
    categories: ['ML SYSTEMS', 'AGENTS'],
    summaryBefore:
      'A zero-hallucination clinical cardiology workbench & 70+ senior medical report companion combining blinded TF-IDF + XGBoost/LightGBM fusion, OpenCV 12-lead ECG R-peak decoding, and verbatim character-offset evidence spans. ',
    summaryHighlight: '100% blinded holdout accuracy at <200ms latency with OOD refusal.',
    ctaLabel: 'VIEW CASE STUDY',
    image: assetUrl('/images/cardiometrics-preview.svg'),
    fallbackGradient: 'linear-gradient(135deg, #0b1612 0%, #163026 55%, #05070c 100%)',
    accentColor: '#2E9168',
    githubUrl: 'https://github.com/Cerigx5/Health-Analyser',
    liveNote: 'CardioMetrics Workbench (/) + Senior-First Calm Medical Companion (/companion).',
    privacyNote: 'Deterministic zero-hallucination verification — refuses out-of-distribution & illegible lines instead of guessing.',
    kpis: [
      { value: '100.0%', label: '5-Fold CV (2,400) & Blinded Unseen Holdout (600) — ROC-AUC 1.0000, Brier 0.0000' },
      { value: '<200ms', label: 'End-to-end diagnostic inference latency SLA across 5 cardiac classes' },
      { value: '5-LEVEL', label: 'Automated verification suite covering parser, RAG grounding, OOD safety & WCAG AAA' },
    ],
    sections: [
      {
        eyebrow: '01 / LEAKAGE-FREE CLINICAL ML & ECG SIGNAL DECODING',
        heading: 'Stripping explicit diagnoses so models reason strictly from physiology.',
        body: [
          'To eliminate label leakage, CardioMetrics trains on blinded reports (`blinded_text`) with all Impression, Conclusion, and Diagnosis lines stripped—forcing its hybrid ensemble (TF-IDF + Logistic Regression fused with 29-dimensional clinical bio-features via XGBoost, LightGBM, Random Forest, and ACC/AHA Bayesian priors) to reason solely from raw vitals, LVEF, troponin/BNP units, angiogram stenosis, and ECG morphology.',
          'For 12-lead ECG images, `ecg_signal_decoder.py` tracks vertical trace deflection across Leads I, II, V2, and V5 with OpenCV and `scipy.signal.find_peaks` to extract beat-to-beat R-R intervals (ms), heart rate (BPM), and rhythm regularity (CV%).',
        ],
        imageCaption: 'Interactive 12-Lead ECG Phosphor Stage — switch clinical modes above to inspect waveform morphology & R-peak scan.',
      },
      {
        eyebrow: '02 / VERBATIM GROUNDING & OUT-OF-DISTRIBUTION GUARDRAILS',
        heading: 'Every biomarker traces to exact character offsets; non-cardiac inputs are refused.',
        body: [
          'Every extracted measurement normalizes inconsistent clinical units (`ng/L → ng/mL`, decimal `EF 0.32 → 32%`) under clause-bounded negation and stores exact `[start, end]` character spans for click-to-highlight verification in the source PDF, TXT, or JSON EHR document.',
          'Inputs lacking cardiac or clinical structure trigger an immediate Out-of-Distribution (OOD) guardrail alongside Shannon entropy uncertainty scoring—never fabricating a diagnosis.',
        ],
        callout: {
          title: 'Calm Medical Report Companion (Senior-First 70+ Interface)',
          text: 'Accessible at `/companion`, the second mode pairs a deterministic OCR noise deduplicator with a bounded `top_k ≤ 5` plain-English RAG (`medical_companion/rag.py`), static prefix-cached prompts (`STATIC_PREFIX_HASH`), post-generation numeric verification, and `19px–25px` Atkinson Hyperlegible >14:1 WCAG AAA contrast + Read Aloud.',
        },
        imageCaption: '5-stage Clinical Pipeline: Ingest & OCR → Entity & OOD Gate → Hybrid ML + Priors → Verbatim Spans → Calm Companion.',
      },
      {
        eyebrow: '03 / ABLATION & 5-LEVEL VERIFICATION',
        heading: 'Validated across 3,000 synthetic/blinded reports and 5-level regression gates.',
        body: [
          'Ablation benchmarks across 600 unseen blinded holdout reports achieved 100.00% accuracy, 1.0000 Macro F1, 1.0000 OvR ROC-AUC, and 0.0000 Brier calibration score across Acute Coronary Syndrome, Arrhythmia & Conduction Disorder, Heart Failure, Severe Valvular Disease, and Normal / Non-Significant classes, verified by `pytest` unit, OOD, API, latency, and WCAG accessibility tests.',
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
