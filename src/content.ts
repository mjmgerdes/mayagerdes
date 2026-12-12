export const links = {
  email: "mailto:mjgerdes@umich.edu",
  github: "https://github.com/mjmgerdes",
  linkedin: "https://www.linkedin.com/in/mayagerdes",
  x: "https://x.com/mayajeangerdes",
};

export const projectLinks = {
  praxigen: "https://praxigen.dev",
  buildAndPitch:
    "https://www.linkedin.com/posts/raylu-ai_thats-a-wrap-on-build-pitch-wraylu-activity-7468661807285637120-wi-k",
  startupCrm: "https://ustartleague.lovable.app/login",
  grndworkRepo: "https://github.com/mjmgerdes/grndwork",
  foreverData: "/projects/foreverdata-interface.webp",
  praxessRepo: "https://github.com/mjmgerdes/praxess",
  neurtalkRepo: "https://github.com/mjmgerdes/neurtalk",
  relageLive: "https://mjmgerdes.github.io/relage/",
  relageRepo: "https://github.com/mjmgerdes/relage",
  relageWriteup:
    "https://www.kaggle.com/competitions/build-with-gemma-nyc-on-device-ai-for-healthcare/writeups/relage-from-appointment-to-arrival",
  gordonRepo: "https://github.com/mjmgerdes/gordon",
};

export type ExperienceCategory = "Work" | "Research" | "Clubs" | "Honors + Awards";

export type ExperienceItem = {
  category: ExperienceCategory;
  logo: {
    alt: string;
    image?: string;
    text: string;
  };
  title: string;
  org: string;
  date: string;
  summary: string;
  tags: string[];
};

export type ResumeEntry = {
  organization: string;
  role: string;
  location: string;
  date: string;
  bullets: string[];
};

export type Project = {
  number: string;
  name: string;
  label: string;
  href: string;
  body: string;
  tags: string[];
  repo?: string;
  image: string;
  imageAlt: string;
  role: string;
  year: string;
  linkLabel?: string;
  award?: {
    href: string;
    label: string;
  };
  summary: string;
  slides?: { src: string; alt: string; caption: string }[];
};

export type PersonalMediaItem = {
  number?: string;
  title: string;
  shortTitle?: string;
  detail?: string;
  body?: string;
  image?: string;
  imageAlt?: string;
  secondaryImage?: string;
  secondaryImageAlt?: string;
  flipAlignment?: "mason";
  video?: string;
  poster?: string;
  fit?: "cover" | "contain";
  position?: string;
  shape?: "wide" | "landscape" | "portrait";
};

export const experienceTabs: ExperienceCategory[] = [
  "Work",
  "Research",
  "Clubs",
  "Honors + Awards",
];

export const experiences: ExperienceItem[] = [
  {
    category: "Work",
    logo: {
      alt: "Praxigen",
      image: "/logos/praxigen.png",
      text: "P",
    },
    title: "Founder & Technical Builder",
    org: "Praxigen",
    date: "Apr 2026 - Present",
    summary:
      "I interviewed providers and built a prior authorization platform that specialty practices piloted with their teams.",
    tags: ["Founder", "Product", "HealthTech"],
  },
  {
    category: "Work",
    logo: {
      alt: "Michigan Blockchain Consulting",
      image: "/logos/michigan-blockchain.png",
      text: "MBC",
    },
    title: "Forward Deployed Engineer / Project Manager",
    org: "Michigan Blockchain Consulting",
    date: "Aug 2025 - Present",
    summary:
      "I worked with four blockchain clients on product launches and led three developers from the first requirements to the release of ForeverData.",
    tags: ["Product", "GTM", "Blockchain"],
  },
  {
    category: "Work",
    logo: {
      alt: "NYC Health and Hospitals",
      image: "/logos/nyc-health-hospitals.png",
      text: "NYC",
    },
    title: "Clinical & Forensic Neuropsychiatry Intern",
    org: "NYC Health + Hospitals / Bellevue",
    date: "May 2025 - Aug 2025",
    summary:
      "I helped with diagnostic evaluations, cognitive assessments, and care planning in neuropsychiatry and forensic neurology.",
    tags: ["Neuropsychiatry", "Clinical"],
  },
  {
    category: "Work",
    logo: {
      alt: "Orthopaedic and Spine Surgeons of New Jersey",
      image: "/logos/ossnj.png",
      text: "OSSNJ",
    },
    title: "Orthopaedic Surgery Intern",
    org: "Orthopaedic & Spine Surgeons of New Jersey",
    date: "May 2022 - Feb 2025",
    summary:
      "I followed patients through the steps of surgical care and helped the practice with day-to-day patient visits.",
    tags: ["Orthopaedics", "Clinical operations"],
  },
  {
    category: "Research",
    logo: {
      alt: "Michigan Medicine",
      image: "/logos/michigan-medicine.svg",
      text: "MM",
    },
    title: "CRISPR Research Assistant",
    org: "Michigan Medicine, Department of Human Genetics",
    date: "Jul 2025 - May 2026",
    summary:
      "Researched CRISPR-based sensing systems for cancer-specific genomic alterations through construct design, SnapGene analysis, and wet-lab troubleshooting.",
    tags: ["CRISPR", "Genetics", "Cancer sensing"],
  },
  {
    category: "Research",
    logo: {
      alt: "Michigan Medicine",
      image: "/logos/michigan-medicine.svg",
      text: "MM",
    },
    title: "Clinical Research Assistant",
    org: "Michigan Medicine, Cardiovascular Surgery",
    date: "Jan 2025 - Sep 2025",
    summary:
      "Worked with cardiovascular imaging and clinical datasets to support patient-outcome and translational research.",
    tags: ["Clinical data", "Imaging", "Outcomes"],
  },
  {
    category: "Research",
    logo: {
      alt: "University of Michigan",
      image: "/logos/university-of-michigan.svg",
      text: "M",
    },
    title: "Biomedical Engineering Research Assistant",
    org: "University of Michigan College of Engineering",
    date: "Nov 2024 - May 2025",
    summary:
      "Contributed to computational biomechanics research connecting engineering methods with clinically meaningful questions.",
    tags: ["Biomechanics", "BME", "Research"],
  },
  {
    category: "Clubs",
    logo: {
      alt: "Cancer Screening Advocates",
      image: "/logos/csa-favicon.png",
      text: "CSA",
    },
    title: "President and Founding Campus Lead",
    org: "Cancer Screening Advocates",
    date: "Nov 2025 - Present",
    summary:
      "Founded the University of Michigan chapter and built programming around cancer screening awareness, campus partnerships, and health advocacy.",
    tags: ["Health advocacy", "Chapter building", "Partnerships"],
  },
  {
    category: "Clubs",
    logo: {
      alt: "Pi Sigma Epsilon",
      image: "/logos/pi-sigma-epsilon.png",
      text: "PSE",
    },
    title: "Speaker Chair",
    org: "Pi Sigma Epsilon",
    date: "Jan 2025 - May 2026",
    summary:
      "Led speaker programming and external outreach for a business and professional development organization.",
    tags: ["Programming", "Outreach", "Leadership"],
  },
  {
    category: "Clubs",
    logo: {
      alt: "Phi Delta Epsilon",
      image: "/logos/phi-delta-epsilon.png",
      text: "PhiDE",
    },
    title: "Finance & Professional Development Chair",
    org: "Phi Delta Epsilon",
    date: "Sep 2025 - Present",
    summary:
      "Managed chapter finances and built professional-development programming for a pre-medical community.",
    tags: ["Finance", "Professional development"],
  },
  {
    category: "Clubs",
    logo: {
      alt: "Nu Rho Psi",
      image: "/logos/nu-rho-psi.png",
      text: "NRP",
    },
    title: "Neuroscience National Honor Society Member",
    org: "Nu Rho Psi",
    date: "Sep 2025 - Present",
    summary:
      "Selected for the national honor society in neuroscience, recognizing scholarship and professional interest in brain research.",
    tags: ["Neuroscience", "Scholarship", "Service"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "Phi Kappa Phi",
      image: "/logos/phi-kappa-phi.png",
      text: "PKP",
    },
    title: "Collegiate Honor Society Member",
    org: "The Honor Society of Phi Kappa Phi",
    date: "Jan 2026 - Present",
    summary:
      "Invited to Phi Kappa Phi, an all-discipline collegiate honor society recognizing sustained academic achievement.",
    tags: ["Academic distinction", "Invitation only"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "University of Michigan Honors",
      image: "/logos/michigan-honors.png",
      text: "M",
    },
    title: "University Honors",
    org: "University of Michigan",
    date: "Aug 2024 - May 2028",
    summary:
      "Earned University Honors for term academic performance meeting the University's GPA and graded-credit criteria.",
    tags: ["Academic achievement", "University Honors"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "Google DeepMind",
      image: "/logos/google-deepmind.png",
      text: "GDM",
    },
    title: "1st Place - Agentic Care Copilots",
    org: "Google DeepMind NYC Hackathon / Build with Gemma",
    date: "2026",
    summary:
      "Andrew Poveda and I won the Agentic Care Copilots track with Relage. More than 45 teams competed across the three tracks.",
    tags: ["Relage", "Gemma", "1st Place"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "a16z",
      text: "a16z",
    },
    title: "1st Place - Build & Pitch Hackathon",
    org: "a16z NYC Tech Week",
    date: "2026",
    summary:
      "Built and pitched Praxigen, winning first place at the NYC Tech Week Build & Pitch hackathon.",
    tags: ["Praxigen", "Build & Pitch", "1st Place"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "ElevenLabs",
      image: "/logos/elevenlabs.png",
      text: "11",
    },
    title: "Startup Grant Recipient",
    org: "ElevenLabs",
    date: "2026",
    summary: "Selected for an ElevenLabs startup grant supporting Praxigen's product development.",
    tags: ["Praxigen", "Startup grant"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "Ballard Spahr",
      image: "/logos/ballard-spahr.png",
      text: "BS",
    },
    title: "Ballard Academy for Student Entrepreneurs",
    org: "Ballard Spahr",
    date: "2026",
    summary:
      "Selected for the startup accelerator supporting Praxigen through founder programming and legal mentorship.",
    tags: ["Praxigen", "Accelerator"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "MCombinator",
      image: "/logos/mcombinator.png",
      text: "MC",
    },
    title: "Startup Accelerator",
    org: "MCombinator",
    date: "2026",
    summary: "Selected for MCombinator's startup accelerator to advance Praxigen.",
    tags: ["Praxigen", "Accelerator"],
  },
  {
    category: "Honors + Awards",
    logo: {
      alt: "University of Michigan Ross",
      image: "/logos/michigan-ross.png",
      text: "M",
    },
    title: "1st Place - Business+Tech Demo Day",
    org: "University of Michigan",
    date: "2026",
    summary:
      "Won first place pitching Praxigen at the University of Michigan Business+Tech Demo Day.",
    tags: ["Praxigen", "Demo Day", "1st Place"],
  },
];

export const resumeExperience: ResumeEntry[] = [
  {
    organization: "Praxigen, Inc.",
    role: "Founder & CEO",
    location: "New York City, NY",
    date: "Apr 2026 - Present",
    bullets: [
      "Founded a HealthTech startup and AI prior-authorization platform piloted across 10+ specialty practices, cutting submission time by 80% across insurance PA and appeal workflows with 100% approval or overturn across 40+ submissions.",
      "Designed, built, and deployed the full-stack MVP grounded in 1,300+ payer requirements, including case management, clinical note checks, audit logs, automated payer calls, and product analytics.",
      "Led 3 developers and 3 BDRs across product development, prioritizing the roadmap from customer feedback and shipping features from discovery to launch.",
      "Led 120+ provider interviews and go-to-market work, generated 600K+ LinkedIn impressions, delivered technical demos to 80+ practice leaders, and achieved 20% trial conversion.",
    ],
  },
  {
    organization: "Michigan Blockchain Consulting",
    role: "Product Manager",
    location: "Ann Arbor, MI",
    date: "Aug 2025 - Present",
    bullets: [
      "Led 3 developers from requirements through launch of ForeverData, a permanent file-storage product on EigenDA; defined the roadmap, UX, wallet upload flow, and product requirements before its sale to Eigen Labs.",
      "Led product and go-to-market strategy for 4 blockchain clients, translating user needs into product requirements and launch plans.",
    ],
  },
  {
    organization: "Michigan Medicine, Department of Human Genetics",
    role: "Research Assistant",
    location: "Ann Arbor, MI",
    date: "Aug 2025 - May 2026",
    bullets: [
      "Engineered CRISPR constructs for a patent-pending DNA-sensing system targeting cancer-specific genomic alterations; used SnapGene modeling and experimental data to diagnose failures and improve system performance.",
      "Led recruiting and onboarding to scale the wet-lab team to 15+ researchers; built protocols and documentation for new members.",
    ],
  },
  {
    organization: "Michigan Medicine & College of Engineering",
    role: "Research Assistant",
    location: "Ann Arbor, MI",
    date: "Nov 2024 - Sept 2025",
    bullets: [
      "Conducted translational research across computational vascular biomechanics and cardiovascular surgery, integrating wet-lab and computational approaches to improve vascular imaging and reconstruction in surgical planning.",
      "Analyzed pre- and post-operative CABG and cardiac catheterization datasets for 1,500+ patients using Epic and Excel to support outcome prediction research.",
    ],
  },
  {
    organization: "Neuropsychiatry & Forensic Neurology Private Practice",
    role: "Intern",
    location: "New York City, NY",
    date: "May 2025 - Aug 2025",
    bullets: [
      "Worked across outpatient neuropsychiatric clinical workflows, including diagnostic evaluations, cognitive assessments, and treatment planning across 50+ patient cases.",
      "Formulated structured interview protocols for 12+ forensic neuropsychiatric evaluations, improving data collection for expert witness testimony and case development.",
    ],
  },
];

export const resumeLeadership: ResumeEntry[] = [
  {
    organization: "Cancer Screening Advocates",
    role: "President & Founding Campus Lead",
    location: "Ann Arbor, MI",
    date: "Nov 2025 - Present",
    bullets: [
      "Launched the first university chapter of a national cancer-prevention nonprofit, built a partnership with Michigan Medicine, reached 1K+ students, and raised $10K+.",
    ],
  },
  {
    organization: "Pi Sigma Epsilon, Ross Professional Business Fraternity",
    role: "Speaker Chair",
    location: "Ann Arbor, MI",
    date: "Jan 2025 - May 2026",
    bullets: [
      "Led outreach to industry professionals and partners, building cross-functional relationships for speaker events with 120+ attendees.",
    ],
  },
];

export const resumeSkills = [
  {
    label: "Technical",
    value:
      "Python, JavaScript/TypeScript, R, C++, React, Supabase, Vercel, GitHub, Excel, Power BI, Tableau, MATLAB",
  },
  {
    label: "AI / ML",
    value: "LLMs, RAG, model evaluation, prompt design, OpenAI and Claude APIs, Lovable, Cursor",
  },
  {
    label: "Product",
    value:
      "Roadmapping, user research, A/B testing, product analytics, GTM, competitive analysis, Figma, Jira, UX design",
  },
  {
    label: "Interests",
    value:
      "HealthTech, entrepreneurship, pickleball and fitness, music, cognitive science, AI and frontier technology",
  },
];

export const projects: Project[] = [
  {
    number: "01",
    name: "Praxigen",
    label: "Featured build / HealthTech",
    href: projectLinks.praxigen,
    body: "I built Praxigen so a clinic can see what an insurer requires, check a clinical note against those requirements, and track the request. If the insurer says no, the team can draft an appeal from the same case.",
    tags: ["Founder build", "Product pilots", "Build & Pitch winner"],
    image: "/praxigen/workspace.webp",
    imageAlt: "Praxigen demo case queue with insurance status and the next action for each case.",
    slides: [
      {
        src: "/praxigen/pa-lookup.webp",
        alt: "Side-by-side payer requirements for a procedure",
        caption: "Compare payer requirements",
      },
      {
        src: "/praxigen/note-checker.webp",
        alt: "Example of a documentation check",
        caption: "Check a clinical note",
      },
      {
        src: "/praxigen/preclaim-check.webp",
        alt: "Demo claim checked against a prior authorization",
        caption: "Catch mismatches before billing",
      },
      {
        src: "/praxigen/appeal-generator.webp",
        alt: "Payer and procedure fields in the appeal generator",
        caption: "Prepare an appeal",
      },
      {
        src: "/praxigen/appeal-letter.webp",
        alt: "Draft appeal in the review and export screen",
        caption: "Review the letter",
      },
      {
        src: "/praxigen/denial-insights.webp",
        alt: "Praxigen denial analytics",
        caption: "Review patterns in denials",
      },
      {
        src: "/projects/praxigen-landing.webp",
        alt: "Praxigen product website",
        caption: "Product website",
      },
    ],
    role: "Founder & technical builder",
    year: "2026 - now",
    award: {
      href: projectLinks.buildAndPitch,
      label: "a16z NYC Tech Week Build & Pitch winner",
    },
    summary: "Prior authorization for specialty practices",
  },
  {
    number: "02",
    name: "Relage",
    label: "Google DeepMind / Track winner",
    href: projectLinks.relageLive,
    repo: projectLinks.relageRepo,
    body: "Andrew Poveda and I built Relage in under eight hours at One World Trade Center. It runs on-device and helps older adults in rural areas schedule a visit and arrange a ride. We won the Agentic Care Copilots track at Build with Gemma NYC.",
    tags: ["Official track winner", "On-device Gemma", "Privacy-first"],
    image: "/projects/relage-workspace.webp",
    imageAlt: "Relage workspace for scheduling a cardiology visit and arranging transport.",
    slides: [
      {
        src: "/personal/archive/hackathon.webp",
        alt: "Maya and Andrew building Relage at One World Trade Center",
        caption: "Build with Gemma NYC",
      },
      {
        src: "/projects/relage-intro.webp",
        alt: "Relage pitch title slide",
        caption: "From appointment to arrival",
      },
    ],
    role: "Co-builder with Andrew Poveda",
    year: "Aug 2026",
    award: {
      href: projectLinks.relageWriteup,
      label: "Google DeepMind NYC Hackathon track winner",
    },
    summary: "Appointments and rides for rural patients",
  },
  {
    number: "03",
    name: "Praxess",
    label: "Hackathon / prior authorization",
    href: projectLinks.praxessRepo,
    linkLabel: "View on GitHub",
    body: "Praxess finds evidence in conversations between doctors and patients that can support a prior authorization request. It flags missing information and helps the team prepare an appeal after a denial.",
    tags: ["Anthropic", "Provenance", "Human-in-the-loop"],
    image: "/projects/praxess-workspace.webp",
    imageAlt: "Praxess case workspace showing evidence gaps, case state, and the next best action.",
    role: "Co-builder",
    year: "Jul 2026",
    summary: "Evidence for insurance appeals",
  },
  {
    number: "04",
    name: "NeurTalk",
    label: "Solo build / adaptive communication",
    href: projectLinks.neurtalkRepo,
    linkLabel: "View on GitHub",
    body: "I built NeurTalk for people losing speech and movement. It uses visual cues and a person’s own language patterns to suggest responses they can choose by moving their head.",
    tags: ["Gemma", "On-device", "Accessibility"],
    image: "/projects/neurtalk-workspace.webp",
    imageAlt:
      "NeurTalk adaptive communication workspace with visual context and head-control access.",
    role: "Solo builder",
    year: "Aug 2026",
    summary: "Head-controlled communication",
  },
  {
    number: "05",
    name: "Startup CRM",
    label: "Operating system / founder network",
    href: projectLinks.startupCrm,
    body: "I built a CRM for UStart League teams to keep track of who they’ve contacted, schedule interviews, and get AI coaching. The teams share one Google Sheet behind the scenes.",
    tags: ["CRM", "Workflow design", "Founder operations"],
    image: "/projects/startup-crm-interface.webp",
    imageAlt:
      "UStart League team dashboard with a season timeline, outreach, interviews, and operating metrics.",
    role: "Product & engineering",
    year: "2026",
    summary: "Outreach and interview tracking for founders",
  },
  {
    number: "06",
    name: "Gordon",
    label: "AI tools / prompt coaching",
    href: projectLinks.gordonRepo,
    linkLabel: "View on GitHub",
    body: "Gordon scores prompts for coding agents on six dimensions. When an instruction falls short, the coach roasts it, explains what went wrong, and suggests a rewrite.",
    tags: ["Desktop overlay", "Prompt evaluation", "Voice"],
    image: "/projects/gordon-interface.webp",
    imageAlt:
      "Gordon Kitchen dashboard showing prompt scores, category tracking, token savings, and an incident log.",
    role: "Product & interface",
    year: "Jul 2026",
    summary: "A voice coach for coding with AI",
  },
  {
    number: "07",
    name: "grndwork",
    label: "Early access / career discovery",
    href: projectLinks.grndworkRepo,
    linkLabel: "View on GitHub",
    body: "I built grndwork to suggest jobs based on someone’s interests and keep track of outreach and applications in one place.",
    tags: ["Career discovery", "Opportunity matching", "React"],
    image: "/projects/grndwork-interface.webp",
    imageAlt:
      "grndwork opportunity dashboard showing interests, match score, open roles, and application tracking.",
    role: "Product & engineering",
    year: "2026",
    summary: "Career discovery and opportunity tracking",
  },
  {
    number: "08",
    name: "ForeverData",
    label: "Go-to-market / data infrastructure",
    href: projectLinks.foreverData,
    linkLabel: "View full interface",
    body: "I worked on the launch of ForeverData, a permanent file storage tool built on EigenDA. I helped define how people connect a wallet and upload their first file.",
    tags: ["GTM", "EigenDA", "Data persistence"],
    image: projectLinks.foreverData,
    imageAlt: "ForeverData interface with wallet connection and permanent file upload to EigenDA.",
    role: "Go-to-market",
    year: "2025",
    summary: "Permanent file storage on EigenDA",
  },
];

export const personalArchive = {
  clairDeLune: {
    number: "04",
    title: "Clair de Lune at fifteen.",
    shortTitle: "Piano",
    detail: "Piano / age 15",
    body: "A home recording of Clair de Lune.",
    video: "/personal/archive/clair-de-lune.mp4",
    poster: "/personal/archive/clair-de-lune-poster.webp",
    shape: "wide",
  },
  childhoodGuitar: {
    number: "01",
    title:
      "Self-taught guitarist & pianist. Currently: learning to DJ with my DDJ-FLX4 and produce music on Ableton.",
    shortTitle: "Music",
    detail: "Music / since age five",
    body: "I've been playing guitar since I was five years old!",
    image: "/personal/archive/childhood-guitar.webp",
    imageAlt: "Maya Gerdes as a child posing with a guitar and pink sunglasses.",
    position: "50% 30%",
    shape: "portrait",
  },
  eyeStudy: {
    number: "03",
    title: "I still draw by hand.",
    shortTitle: "Sketchbook",
    detail: "Colored pencil / sketchbook",
    body: "An eye study from my sketchbook.",
    image: "/personal/archive/eye-study.webp",
    imageAlt: "Colored pencil drawing of an eye by Maya Gerdes.",
    fit: "contain",
    shape: "wide",
  },
  softballHelmet: {
    number: "02",
    title: "Softball, pickleball, and lifting.",
    shortTitle: "Sports",
    detail: "Sports / always moving",
    body: "I played softball most of my life, spending my last two years playing as varsity captain and starting shortstop.",
    image: "/personal/archive/softball-helmet.webp",
    imageAlt: "Maya Gerdes smiling in a batting helmet beside the softball field.",
    position: "50% 42%",
    shape: "wide",
  },
  redwoods: {
    number: "04",
    title: "I love exploring nature with family and friends.",
    shortTitle: "Outdoors",
    detail: "Outdoors / California",
    body: "Under the redwoods with my sister.",
    image: "/personal/archive/redwoods.webp",
    imageAlt: "Maya Gerdes and her sister standing beneath tall California redwoods.",
    position: "50% 66%",
    shape: "portrait",
  },
  childhoodPiano: {
    title: "The first piano years.",
    detail: "Piano / early years",
    body: "Learning to play with family nearby.",
    image: "/personal/archive/childhood-piano.webp",
    imageAlt: "Maya Gerdes as a child sitting at a piano with family.",
    shape: "landscape",
  },
  guitarWithDad: {
    title: "Music by the lake.",
    detail: "Guitar / summer 2025",
    body: "An afternoon with my dad, a guitar, and no real agenda.",
    video: "/personal/archive/guitar-with-dad.mp4",
    poster: "/personal/archive/guitar-with-dad-poster.webp",
    shape: "landscape",
  },
  djDeck: {
    title: "Learning the decks.",
    detail: "DJing / 2025",
    body: "One transition at a time.",
    image: "/personal/archive/dj-deck.webp",
    imageAlt: "DJ controller and laptop running mixing software.",
    shape: "portrait",
  },
  jazzNight: {
    title: "A room with live music.",
    detail: "Jazz / 2022",
    body: "One of many nights planned around a piano.",
    image: "/personal/archive/jazz-night.webp",
    imageAlt: "A piano player performing in a dimly lit jazz room.",
    shape: "wide",
  },
  masonDrawing: {
    number: "03",
    title: "Meet Mason! (I draw dogs a lot)",
    shortTitle: "Drawing",
    detail: "Colored pencil / from reference",
    body: "My first color pencil sketch, featuring my favorite leonberger, Mason.",
    image: "/personal/archive/mason-drawing.webp",
    imageAlt: "Hand-drawn portrait of a black dog named Mason.",
    secondaryImage: "/personal/archive/mason-reference.JPG",
    secondaryImageAlt: "Reference photo of Mason used for the drawing.",
    flipAlignment: "mason",
    shape: "landscape",
  },
  tuckerDrawing: {
    title: "Tucker, drawn from a photo.",
    detail: "Portrait study / colored pencil",
    body: "Another reference-to-paper study.",
    image: "/personal/archive/tucker-drawing.webp",
    imageAlt: "Hand-drawn portrait of a brown dog named Tucker.",
    secondaryImage: "/personal/archive/tucker-reference.webp",
    secondaryImageAlt: "Reference photo of Tucker used for the drawing.",
    shape: "landscape",
  },
  softballAtBat: {
    title: "In the box.",
    detail: "Softball / high school",
    body: "One more season at bat.",
    image: "/personal/archive/softball-at-bat.webp",
    imageAlt: "Maya Gerdes at bat during a high school softball game.",
    position: "50% 34%",
    shape: "portrait",
  },
  siblingsSkiing: {
    title: "Ski days with my siblings.",
    detail: "Skiing / family",
    body: "Cold hands, good company.",
    image: "/personal/archive/siblings-skiing.webp",
    imageAlt: "Maya Gerdes skiing with her siblings.",
    shape: "portrait",
  },
  kayak: {
    title: "Out on the water.",
    detail: "Kayaking",
    body: "A very good reason to put the phone away.",
    image: "/personal/archive/kayak.webp",
    imageAlt: "Maya Gerdes kayaking outdoors.",
    shape: "portrait",
  },
  siblings: {
    title: "The four of us.",
    detail: "Family",
    body: "Me and my three siblings.",
    image: "/personal/archive/siblings.webp",
    imageAlt: "Maya Gerdes with her three siblings.",
    position: "50% 34%",
    shape: "portrait",
  },
  ginger: {
    title: "Me and Ginger.",
    detail: "Home",
    body: "A reliably good welcome home.",
    image: "/personal/archive/ginger.webp",
    imageAlt: "Maya Gerdes with her dog Ginger.",
    position: "50% 36%",
    shape: "portrait",
  },
  birdInMiami: {
    title: "A completely normal day in Miami.",
    detail: "Friends / Miami",
    body: "My best friend, me, and a very large bird.",
    image: "/personal/archive/bird-in-miami.webp",
    imageAlt: "Maya Gerdes and her best friend posing with a large white bird in Miami.",
    position: "50% 30%",
    shape: "portrait",
  },
  yankeesGame: {
    title: "A night at Yankee Stadium.",
    detail: "New York",
    body: "Baseball with a friend.",
    image: "/personal/archive/yankees-game.webp",
    imageAlt: "Maya Gerdes and a friend at a New York Yankees game.",
    position: "50% 28%",
    shape: "portrait",
  },
  michiganGame: {
    title: "Game day in Ann Arbor.",
    detail: "University of Michigan",
    body: "The Big House, in full voice.",
    image: "/personal/archive/michigan-game.webp",
    imageAlt: "Maya Gerdes at a University of Michigan football game.",
    position: "50% 32%",
    shape: "portrait",
  },
  hackathon: {
    title: "Eight hours, one prototype.",
    detail: "Hackathon / 2026",
    body: "Building Relage with Andrew at One World Trade Center.",
    image: "/personal/archive/hackathon.webp",
    imageAlt: "Maya Gerdes and Andrew Poveda building Relage together at a hackathon.",
    shape: "wide",
  },
  speaker: {
    title: "At the mic.",
    detail: "Speaking / 2026",
    body: "A student event and a room full of questions.",
    image: "/personal/archive/speaker.webp",
    imageAlt: "Maya Gerdes speaking into a microphone at a student event.",
    position: "50% 38%",
    shape: "landscape",
  },
  labBench: {
    title: "CRISPR bench days.",
    detail: "Human genetics lab",
    body: "Bench work from my cancer-sensing research.",
    image: "/personal/archive/lab-bench.webp",
    imageAlt: "Petri dishes and lab materials on Maya Gerdes's CRISPR research bench.",
    shape: "portrait",
  },
  crisprLab: {
    title: "The old lab.",
    detail: "CRISPR research",
    body: "Where I learned to be patient with experiments.",
    image: "/personal/archive/crispr-lab.webp",
    imageAlt: "The University of Michigan lab where Maya Gerdes conducted CRISPR research.",
    shape: "portrait",
  },
  suturePractice: {
    title: "Learning with my hands.",
    detail: "Suture practice",
    body: "Some skills make more sense off the page.",
    image: "/personal/archive/suture-practice.webp",
    imageAlt: "Suture practice pad and surgical instruments.",
    shape: "portrait",
  },
} satisfies Record<string, PersonalMediaItem>;

export const personalMedia: PersonalMediaItem[] = [
  personalArchive.childhoodGuitar,
  personalArchive.softballHelmet,
  personalArchive.masonDrawing,
  personalArchive.redwoods,
  personalArchive.clairDeLune,
  personalArchive.eyeStudy,
  { ...personalArchive.guitarWithDad, shortTitle: "Guitar" },
  { ...personalArchive.kayak, shortTitle: "Kayaking" },
];

const addedPersonalMedia = {
  builderEventStage: {
    title: "Builder event",
    image: "/personal/archive/additions/builder-event-stage.webp",
    imageAlt: "Audience gathered for a builder event presentation.",
    shape: "landscape",
  },
  childhoodCamping: {
    title: "Childhood camping",
    image: "/personal/archive/additions/childhood-camping.webp",
    imageAlt: "Maya Gerdes as a child standing beside a tent while camping.",
    shape: "portrait",
  },
  dogAndDrawing: {
    title: "Dog and drawing",
    image: "/personal/archive/additions/dog-and-drawing.webp",
    imageAlt: "A dog sitting beside Maya's colored pencil portrait of it.",
    shape: "portrait",
  },
  dogColoredPencil: {
    title: "Colored pencil dog portrait",
    image: "/personal/archive/additions/dog-colored-pencil.webp",
    imageAlt: "A colored pencil portrait of a dog drawn by Maya Gerdes.",
    shape: "portrait",
  },
  dogOnBoat: {
    title: "Dog on the water",
    image: "/personal/archive/additions/dog-on-boat.webp",
    imageAlt: "A dog looking over the water from a boat.",
    shape: "portrait",
  },
  friendsSummer: {
    title: "Summer with friends",
    image: "/personal/archive/additions/friends-summer.webp",
    imageAlt: "Maya Gerdes smiling outdoors with two friends.",
    shape: "landscape",
  },
  hackathonRoom: {
    title: "Hackathon room",
    image: "/personal/archive/additions/hackathon-room.webp",
    imageAlt: "Builders working together beneath blue and purple lights at a hackathon.",
    shape: "landscape",
  },
  hackathonWorkspace: {
    title: "Hackathon workspace",
    image: "/personal/archive/additions/hackathon-workspace.webp",
    imageAlt: "A busy hackathon workspace filled with laptops, boxes, and builders.",
    shape: "portrait",
  },
  lakesideHandstand: {
    title: "Lakeside handstand",
    image: "/personal/archive/additions/lakeside-handstand.webp",
    imageAlt: "Maya Gerdes doing a handstand on a dock at sunset.",
    shape: "landscape",
  },
  mayaWithDog: {
    title: "At home with a dog",
    image: "/personal/archive/additions/maya-with-dog.webp",
    imageAlt: "Maya Gerdes holding a small dog at home.",
    shape: "portrait",
  },
  michiganNight: {
    title: "Michigan night",
    image: "/personal/archive/additions/michigan-night.webp",
    imageAlt: "Maya Gerdes and friends celebrating together at night in Michigan colors.",
    shape: "portrait",
  },
  michiganStadium: {
    title: "Michigan Stadium",
    image: "/personal/archive/additions/michigan-stadium.webp",
    imageAlt: "A packed Michigan Stadium beneath a blue evening sky.",
    shape: "portrait",
  },
  poolRobot: {
    title: "Pool robot",
    image: "/personal/archive/additions/pool-robot.webp",
    imageAlt: "A homemade floating robot being tested in a swimming pool.",
    shape: "landscape",
  },
  pseGroup: {
    title: "Pi Sigma Epsilon",
    image: "/personal/archive/additions/pse-group.webp",
    imageAlt: "Maya Gerdes with members of Pi Sigma Epsilon in professional attire.",
    shape: "landscape",
  },
  skiDay: {
    title: "Ski day",
    image: "/personal/archive/additions/ski-day.webp",
    imageAlt: "Two skiers smiling together on a bright mountain day.",
    shape: "portrait",
  },
  softballAction: {
    title: "At bat",
    image: "/personal/archive/additions/softball-action.webp",
    imageAlt: "Maya Gerdes at bat during a softball game.",
    shape: "portrait",
  },
  studentGroup: {
    title: "Student group",
    image: "/personal/archive/additions/student-group.webp",
    imageAlt: "A large student organization gathered together in a classroom.",
    shape: "landscape",
  },
  waterfrontEvening: {
    title: "Waterfront evening",
    image: "/personal/archive/additions/waterfront-evening.webp",
    imageAlt: "Friends swimming off a dock beneath a pastel evening sky.",
    shape: "landscape",
  },
  workshopPresentation: {
    title: "Workshop presentation",
    image: "/personal/archive/additions/workshop-presentation.webp",
    imageAlt: "An audience watching a presentation in a bright workshop space.",
    shape: "portrait",
  },
} satisfies Record<string, PersonalMediaItem>;

export const personalArchiveItems: PersonalMediaItem[] = [
  addedPersonalMedia.michiganNight,
  personalArchive.childhoodGuitar,
  addedPersonalMedia.friendsSummer,
  addedPersonalMedia.dogOnBoat,
  personalArchive.eyeStudy,
  addedPersonalMedia.softballAction,
  addedPersonalMedia.mayaWithDog,
  addedPersonalMedia.builderEventStage,
  personalArchive.masonDrawing,
  addedPersonalMedia.lakesideHandstand,
  personalArchive.guitarWithDad,
  addedPersonalMedia.pseGroup,
  addedPersonalMedia.childhoodCamping,
  personalArchive.djDeck,
  addedPersonalMedia.hackathonRoom,
  personalArchive.redwoods,
  addedPersonalMedia.dogColoredPencil,
  addedPersonalMedia.michiganStadium,
  personalArchive.clairDeLune,
  addedPersonalMedia.studentGroup,
  personalArchive.softballHelmet,
  addedPersonalMedia.workshopPresentation,
  personalArchive.tuckerDrawing,
  addedPersonalMedia.waterfrontEvening,
  personalArchive.siblingsSkiing,
  addedPersonalMedia.hackathonWorkspace,
  personalArchive.siblings,
  addedPersonalMedia.poolRobot,
  personalArchive.jazzNight,
  addedPersonalMedia.dogAndDrawing,
  personalArchive.ginger,
  addedPersonalMedia.skiDay,
  personalArchive.birdInMiami,
  personalArchive.kayak,
  personalArchive.childhoodPiano,
  personalArchive.softballAtBat,
  personalArchive.yankeesGame,
  personalArchive.michiganGame,
  personalArchive.hackathon,
  personalArchive.speaker,
  personalArchive.labBench,
  personalArchive.crisprLab,
  personalArchive.suturePractice,
];
