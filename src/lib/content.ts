// Single source of truth for site content. Edit here, not in components.

export const profile = {
  name: "Eric Zhou",
  headline: "CS + Math @ Northwestern",
  email: "erichyzhou@u.northwestern.edu",
  site: "https://ericzhou12.github.io",
  github: "https://github.com/ericzhou12",
  linkedin: "https://www.linkedin.com/in/erichyzhou/",
  cv: "/eric-zhou-cv.pdf",
};

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/writing", label: "Writing" },
  { href: "/projects", label: "Projects" },
];

export const about: string[] = [
  "I study computer science and math at Northwestern. I'm interested in solving hard problems, currently on mechanistic interpretability, AI control, post-training, and safety as a whole. I've previously done work in distributed systems and machine learning.",
  "Feel free to reach out at my email! I'm always open to feedback and new ideas. ",
];

export type Post = {
  id: string;
  title: string;
  /** Longer title shown when the post is open; lists use `title`. */
  fullTitle?: string;
  date: string;
  /** One or two sentences shown under the title in link previews. */
  summary: string;
  tags: string[];
  /** Plain paragraphs. Omitted for posts written as a component in features/writing. */
  body?: string[];
  /** Estimated reading time, set by hand. */
  minutes: number;
  /** Interactive piece shown after the text; see features/writing/post-view.tsx. */
  graphic?: "box";
};

/** Newest first. */
export const posts: Post[] = [
  {
    id: "intelligence-authoritarianism",
    title: "Intelligence Authoritarianism",
    date: "Dec 2026",
    summary:
      "Frontier labs are closing intelligence off from the world in the name of safety. Thinking through how a monopoly on intelligence could be prevented, and why externally solved alignment looks like the only way out.",
    tags: ["opinion", "AI", "alignment"],
    minutes: 4,
  },
  {
    id: "the-ink-press",
    title: "The Ink Press: Token optimization through task state compression",
    date: "Dec 2026",
    summary:
      "We post-trained Inkling 2 Mini with offline GRPO on simple state-tracking problems, rewarding correct answers that use fewer tokens. Token spend fell ~41% on state-tracking tests and ~23% on other benchmarks.",
    tags: ["research", "post-training", "RL"],
    minutes: 19,
  },
  {
    id: "quadrant-encoding-in-qwen",
    title: "Quadrant Encoding in Qwen",
    date: "Nov 2026",
    summary:
      "Can models encode information over irrelevant activations? Modifying a broad category of activations (Q3, or negative gate-closed activations) can causally change reasoning length irrespective of the neurons themselves.",
    tags: ["research", "interpretability", "CoT"],
    minutes: 15,
  },
  {
    id: "the-box-with-no-walls",
    minutes: 3,
    title: "The Box with (no) Walls",
    date: "Sep 2026",
    summary:
      "You are trapped in a box. The walls are right there and as you walk up to face the wall, you look up to see its daunting figure loom over you. But have you ever tried to walk through it?",
    tags: ["opinion", "ambition", "self-doubt"],
    graphic: "box",
  },
];

/** Old post ids that still resolve, mapped to the id they moved to. */
export const movedPosts: Record<string, string> = {
  "scaling-q3-activations": "quadrant-encoding-in-qwen",
};

export type Project = {
  id: string;
  title: string;
  year: string;
  description: string;
  tags: string[];
  links: { label: string; href: string }[];
  /** Id of a post whose body is shown under the links. */
  writeup?: string;
  /** PDF url shown in an embedded viewer. */
  pdf?: string;
};

export const projects: Project[] = [
  {
    id: "ink-press",
    title: "The Ink Press",
    year: "2026",
    description:
      "Our entry to the White Circle Halo post-training competition. We post-trained Inkling 2 Mini with offline GRPO on simple state-tracking problems, rewarding correct answers that use fewer tokens. The adapter cut tokens by ~41% on state-tracking tests and ~23% on outside math, coding and instruction benchmarks, with accuracy holding.",
    tags: ["Post-training", "RL", "LoRA"],
    links: [
      { label: "Hugging Face Space", href: "https://huggingface.co/spaces/erichyzhou/ink-press" },
      { label: "Adapter", href: "https://huggingface.co/erichyzhou/inkling-2-mini-state-tracking-lora" },
      { label: "GitHub", href: "https://github.com/ericzhou12/ink-press" },
    ],
    writeup: "the-ink-press",
  },
  {
    id: "quadrant-encoding-in-qwen",
    title: "Quadrant Encoding in Qwen",
    year: "2026",
    description:
      "Tests whether Q3 neuron firings control reasoning length in small dense models, following up Goodfire's \"Neurons as an Interpretable Basis\". On Qwen3-1.7B, scaling the Q3 leaks moves thinking length from about 2.1x to 0.4x of normal. Work in progress; results are preliminary.",
    tags: ["Python", "Interpretability", "Qwen3"],
    links: [
      { label: "GitHub", href: "https://github.com/ericzhou12/neuron-quadrant-interventions" },
    ],
    writeup: "quadrant-encoding-in-qwen",
  },
  {
    id: "autopilot",
    title: "AutoPilot: Learning to Steer High Speed Robust BFT",
    year: "2026",
    description:
      "A reinforcement learning framework that monitors runtime conditions and tunes BFT protocol parameters online, with decentralized learning to resist adversarial data pollution. Built on Autobahn, it cuts end-to-end latency by 49.8% versus the default configuration.",
    tags: ["Reinforcement Learning", "BFT", "Distributed Systems"],
    links: [{ label: "arXiv", href: "https://arxiv.org/abs/2606.09120" }],
    pdf: "https://arxiv.org/pdf/2606.09120",
  },
  {
    id: "aquanet",
    title: "AquaNet",
    year: "2025",
    description:
      "Trained a neural network to predict 3 lake water-quality indicators, averaging 0.34 RMSE across 100 trials.",
    tags: ["PyTorch", "NumPy", "pandas"],
    links: [
      { label: "GitHub", href: "https://github.com/ericzhou12/GreatLakesWaterQualityANN" },
    ],
  },
  {
    id: "black-litterman",
    title: "Modified Black-Litterman Model",
    year: "2025",
    description:
      "A modified Black-Litterman stock allocation model distributing capital by sector, optimizing the Sharpe ratio via SLSQP.",
    tags: ["Python", "SciPy", "pandas"],
    links: [{ label: "GitHub", href: "https://github.com/ericzhou12/WGHSIC" }],
  },
];
