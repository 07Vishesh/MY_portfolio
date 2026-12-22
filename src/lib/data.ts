export interface ProjectData {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  status: string;
  tags: string[];
  problem: string;
  approach: string;
  architecture: string[];
  features: string[];
  githubUrl?: string;
  demoUrl?: string;
  prototypeDisclaimer?: string;
  detailedWalkthrough?: {
    overview: string;
    keyDecisions: string[];
    technicalFlow: string[];
  };
}

export interface TreeBranch {
  id: string;
  name: string;
  category: string;
  color: string;
  description: string;
  nodes: {
    id: string;
    title: string;
    type: "project" | "skill" | "milestone";
    projectId?: string;
    details: string;
    tags: string[];
  }[];
}

export const resumeFile = "Resume.pdf";

export const personalInfo = {
  name: "Vishesh Singh",
  role: "Software Developer,\nFull Stack Developer with Gen AI,\nAI Engineer",
  tagline:
    "I study computer science at PIET Jaipur. At Celebal Technologies, I built a study assistant that finds answers in textbooks.",
  email: "visheshh.singh2005@gmail.com",
  linkedin: "https://linkedin.com/in/vishesh-singh-a59a532a3",
  github: "https://github.com/07Vishesh",
  leetcode: "https://leetcode.com/u/Ss_Vish2004",
  resumePath: `/${resumeFile}`,
  location: "Jaipur, Rajasthan, India",
  education:
    "B.Tech in Computer Science Engineering, Poornima Institute of Engineering and Technology (PIET), Jaipur",
  studyPeriod: "2023–2027 · In progress",
  cgpa: "9.17",
};

export const sectionIds = [
  "about",
  "projects",
  "skills",
  "experience",
  "research",
  "contact",
  "tree",
];

export const projectsData: ProjectData[] = [
  {
    id: "aquaalert",
    shortTitle: "AquaAlert",
    title: "AquaAlert",
    subtitle:
      "I built a dashboard to help rural communities in Northeast India review changes in water quality between surveys.",
    category: "IoT · Water monitoring",
    status: "Research Prototype",
    tags: [
      "FastAPI",
      "Python",
      "IoT Telemetry (ESP32)",
      "Random Forest",
      "Geospatial Heatmaps",
      "Next.js",
    ],
    problem:
      "How could a community review changes in water quality between manual surveys?",
    approach:
      "The prototype collects turbidity, pH and dissolved solids readings from water sensors. It maps the readings to low, medium and high risk indicators for review.",
    prototypeDisclaimer:
      "Academic prototype for exploring environmental risk indicators. It has no clinical validation and cannot diagnose disease.",
    architecture: [
      "Edge Hardware: ESP32 microcontrollers with analog turbidity, pH, and TDS probes deployed at water sources",
      "Telemetry API: FastAPI microservice ingesting streaming water quality telemetry with automated anomaly thresholds",
      "Decision support model: A prototype estimates risk tiers from water readings.",
      "Geospatial Web UI: Next.js interactive heatmaps with alert dispatching and offline-first community recommendations",
    ],
    features: [
      "Water quality monitoring",
      "Multi-Parameter Telemetry (pH, TDS, Turbidity)",
      "Three-Tier Risk Scoring (Low, Medium, High)",
      "Decision thresholds",
    ],
    detailedWalkthrough: {
      overview:
        "AquaAlert bridges physical IoT water probes with statistical risk classification to give local health authorities early actionable intelligence.",
      keyDecisions: [
        "Chose low-power ESP32 architecture with deep-sleep duty cycles for rural solar battery operation.",
        "Employed Random Forest ensemble over complex deep nets to maintain transparent, interpretable feature importance for field health workers.",
        "Explicitly bounded model outputs as decision-support indicators rather than clinical diagnoses to maintain ethical engineering integrity.",
      ],
      technicalFlow: [
        "1. Physical probe samples water every 15 minutes, averaging readings to remove sensor noise.",
        "2. JSON telemetry payload transmitted via HTTP/MQTT to FastAPI ingestion endpoint.",
        "3. Features normalized and evaluated against regional historical outbreak thresholds.",
        "4. Risk level broadcast to public health dashboard with automated SMS alert triggers.",
      ],
    },
  },
  {
    id: "studyassistant",
    demoUrl: "https://advancestudyassistantrag.streamlit.app/",
    shortTitle: "Study Assistant",
    title: "AI-Powered Study Assistant",
    subtitle:
      "At Celebal Technologies, I built a tool that searches uploaded textbooks for passages that answer a student’s question.",
    category: "Generative AI · EdTech · NLP",
    status: "Application",
    tags: [
      "LangChain",
      "FAISS",
      "Python",
      "FastAPI",
      "Sentence Transformers",
      "Streamlit",
      "Next.js",
    ],
    problem:
      "How can students check an answer against a textbook without reading hundreds of pages to find the right passage?",
    approach:
      "I split documents into passages and indexed their embeddings in FAISS. LangChain uses the retrieved passages to answer a question or flags when the source lacks enough information.",
    architecture: [
      "Document Ingestion: PDF/EPUB multi-format document parser with structural markdown reconstruction",
      "Semantic Chunker: Recursive token chunker preserving header hierarchy and contextual paragraph boundaries",
      "Embedding Service: Sentence-Transformers (all-MiniLM-L6-v2) generating 384-dimensional dense semantic vectors",
      "FAISS Vector Store: In-memory L2 index for nearest neighbor semantic similarity search",
      "Reasoning & Guardrails: Prompt orchestration enforcing strict grounded response generation with fallback: 'I couldn't find that information in the uploaded documents.'",
    ],
    features: [
      "Document question answering",
      "Passage retrieval with FAISS",
      "Fallback for insufficient evidence",
      "Textbook indexing",
    ],
    detailedWalkthrough: {
      overview:
        "A full-stack RAG application built to provide accurate, grounded answers from complex study materials without guessing.",
      keyDecisions: [
        "Separated ingestion, indexing, and inference services into clean decoupled modules (loader, chunker, embeddings, index, retriever, generator).",
        "Added a fallback when the retrieved passages do not provide enough context.",
        "Integrated dual UI options: rapid prototyping via Streamlit and production deployment via Next.js.",
      ],
      technicalFlow: [
        "1. User uploads academic PDF/EPUB via loader service.",
        "2. Chunker segments content into 500-character windows with 50-character overlap.",
        "3. Sentence-transformer generates dense embeddings and registers them in FAISS index.",
        "4. Query arrives; Retriever fetches top-k closest semantic chunks.",
        "5. Prompt orchestrator synthesizes the answer solely from retrieved context.",
      ],
    },
  },
  {
    id: "boxcricket",
    shortTitle: "Box Cricket",
    title: "Box Cricket Booking App",
    subtitle:
      "I built a booking app that checks for overlapping cricket ground reservations before sending players to checkout.",
    category: "Web development · Payments",
    status: "Booking system",
    tags: [
      "React 18",
      "Node.js",
      "Express",
      "MongoDB",
      "Tailwind CSS",
      "Razorpay",
      "REST APIs",
    ],
    problem:
      "Two teams can request overlapping times by phone or chat. A start-time check alone misses a booking that begins during another game.",
    approach:
      "The app generates hourly slots and checks for overlapping MongoDB reservations before creating a payment order. Razorpay webhooks update the booking status.",
    architecture: [
      "Client SPA: React 18 with calendar slot grid, live ground availability, and instant 2-step checkout",
      "API Server: Node.js Express architecture with modular controllers for auth, grounds, availability, and bookings",
      "Conflict Prevention Query: Atomic verification checking status == 'CONFIRMED' with overlapping window: startTime < req.endTime && endTime > req.startTime",
      "Database: MongoDB with indexed compound keys on ground, date, and time bounds",
      "Payment Gateway: Razorpay webhook integration ensuring bookings are confirmed only upon verified settlement",
    ],
    features: [
      "Overlapping slot detection",
      "Hourly Dynamic Slot Partitioner",
      "Real-Time Ground Availability Matrix",
      "Payment webhook verification",
    ],
    detailedWalkthrough: {
      overview:
        "Checks a requested time window against confirmed bookings before checkout.",
      keyDecisions: [
        "Implemented slot generation utilities converting HH:MM to integer minutes for robust mathematical collision checking.",
        "Prevented race conditions by ensuring that conflicting bookings are atomically rejected before payment capture.",
        "Built responsive turf manager admin portal for instant court availability toggling.",
      ],
      technicalFlow: [
        "1. User picks date and turf ground; backend generates available hourly slots.",
        "2. User selects desired slot (e.g., 18:00 - 19:00).",
        "3. Controller executes interval overlap query against confirmed records.",
        "4. If clear, booking enters pending status and payment order is created.",
        "5. Webhook verifies payment and transitions booking to CONFIRMED.",
      ],
    },
  },
  {
    id: "habitflow",
    shortTitle: "HabitFlow",
    title: "HabitFlow",
    subtitle:
      "I built a 75-day habit tracker that keeps a streak going on scheduled rest days. A Monday, Wednesday and Friday routine only counts those three days.",
    category: "Productivity · Web development",
    status: "Application",
    tags: [
      "React",
      "Vite",
      "Node.js",
      "Express",
      "MongoDB",
      "Tailwind CSS",
      "Behavioral Analytics",
    ],
    problem:
      "A daily streak can break on Tuesday even when the person only planned to exercise on Monday, Wednesday and Friday.",
    approach:
      "I calculate streaks from scheduled days, show only today’s tasks and preserve history when a user archives a routine.",
    architecture: [
      "Frontend: React + Vite client with animated streak indicators and today-focused task lists",
      "Streak Algorithm: Schedule-aware evaluator recognizing daily vs specific weekday schedules without penalizing rest days",
      "User Discovery Module: Similarity engine matching users with shared routine targets (e.g., 75-day challenge cohorts)",
      "Database Persistence: MongoDB schema maintaining active routines, archived items, and historical completion logs",
    ],
    features: [
      "Schedule-Aware Streak Protection",
      "75-Day Challenge Progress Milestone Tracker",
      "Daily dashboard",
      "Best-Ever Streak Historical Retention",
    ],
    githubUrl: "https://github.com/07Vishesh/habitflow",
    detailedWalkthrough: {
      overview:
        "Designed around real behavioral psychology to keep users motivated throughout a 75-day routine challenge without punitive resets.",
      keyDecisions: [
        "Separated daily schedules from custom weekday schedules (MWF or TT) so off-schedule days never penalize streak momentum.",
        "Created an Archive & Restore workflow allowing users to pause habits without wiping historical records.",
        "Added similar-user discovery to connect individuals tackling matching habits and challenges.",
      ],
      technicalFlow: [
        "1. User completes onboarding with wake-up, sleep, and core habits.",
        "2. Daily-first dashboard calculates today's day number in 75-day challenge.",
        "3. Streak evaluator inspects historical log against scheduled days.",
        "4. User checks off habit; database updates streak and emits celebratory milestone.",
      ],
    },
  },
];

export const treeData: TreeBranch[] = [
  {
    id: "core-trunk",
    name: "Core Software Engineering",
    category: "Trunk / Foundation",
    color: "#dedee0",
    description:
      "The structural foundation of algorithms, system design, object-oriented principles, and robust architecture.",
    nodes: [
      {
        id: "node-dsa",
        title: "Data Structures & Algorithms",
        type: "skill",
        details:
          "Strong foundations in LeetCode problem solving, graph theory, trees, dynamic programming, and complexity optimization.",
        tags: ["C++", "Python", "Algorithms", "Optimization"],
      },
      {
        id: "node-system-design",
        title: "System Design & OOP",
        type: "skill",
        details:
          "Clean modular architecture, separation of concerns, transactional consistency, and maintainable software design.",
        tags: ["System Design", "OOP", "Design Patterns", "Clean Code"],
      },
      {
        id: "node-os-dbms",
        title: "OS & Database Internals",
        type: "skill",
        details:
          "Concurrency, process synchronization, ACID transactions, relational indexing, and schema design.",
        tags: ["OS", "DBMS", "Concurrency", "Indexing"],
      },
    ],
  },
  {
    id: "branch-ai-ml",
    name: "AI & Machine Learning / RAG",
    category: "Branch 01",
    color: "#ceced0",
    description:
      "Applied generative AI, retrieval-augmented generation pipelines, dense vector search, and predictive modeling.",
    nodes: [
      {
        id: "node-study-assistant",
        title: "AI-Powered Study Assistant",
        type: "project",
        projectId: "studyassistant",
        details:
          "End-to-end RAG application with FAISS vector indexing, LangChain orchestration, and hallucination guardrails.",
        tags: ["RAG", "FAISS", "LangChain", "FastAPI"],
      },
      {
        id: "node-celebal-rag",
        title: "Enterprise RAG Pipelines",
        type: "milestone",
        details:
          "Production RAG engineering at Celebal Technologies using sentence transformers, embeddings, and semantic search.",
        tags: ["Celebal Technologies", "RAG", "Hugging Face"],
      },
      {
        id: "node-ml-optimization",
        title: "Predictive ML & Tuning",
        type: "skill",
        details:
          "Hyperparameter tuning, feature engineering, and ensemble modeling at CodeVeda.",
        tags: ["Scikit-Learn", "Random Forest", "Feature Engineering"],
      },
    ],
  },
  {
    id: "branch-fullstack",
    name: "Web & Full-Stack Systems",
    category: "Branch 02",
    color: "#9d9d9f",
    description:
      "High-performance web applications, responsive interfaces, secure APIs, and real-time state synchronization.",
    nodes: [
      {
        id: "node-box-cricket",
        title: "Box Cricket Booking App",
        type: "project",
        projectId: "boxcricket",
        details:
          "Turf reservation engine with optimistic interval locking, double-booking prevention, and Razorpay payments.",
        tags: ["React 18", "Node.js", "Express", "MongoDB"],
      },
      {
        id: "node-nextjs-arch",
        title: "Next.js & React Architecture",
        type: "skill",
        details:
          "App Router, React Server Components, GSAP animations, Tailwind CSS styling systems, and client caching.",
        tags: ["Next.js", "React 19", "Tailwind CSS", "TypeScript"],
      },
      {
        id: "node-rest-apis",
        title: "Scalable REST APIs",
        type: "skill",
        details:
          "Express and FastAPI backend services with JWT authentication, rate limiting, and robust error handling.",
        tags: ["FastAPI", "Express", "JWT", "REST"],
      },
    ],
  },
  {
    id: "branch-iot-health",
    name: "IoT & Decision Support",
    category: "Branch 03",
    color: "#9a9a9c",
    description:
      "Hardware telemetry ingestion, geospatial risk scoring, and environmental health decision support.",
    nodes: [
      {
        id: "node-aquaalert",
        title: "AquaAlert Water Health System",
        type: "project",
        projectId: "aquaalert",
        details:
          "Early-warning prototype predicting water-borne disease risk in rural Northeast India using IoT sensor telemetry.",
        tags: ["ESP32", "IoT", "FastAPI", "Decision Support"],
      },
      {
        id: "node-telemetry",
        title: "Sensor Telemetry Ingestion",
        type: "skill",
        details:
          "Continuous analog probe sampling (pH, TDS, turbidity) with automated anomaly threshold triggers.",
        tags: ["ESP32", "Microcontrollers", "Telemetry", "Hardware Probes"],
      },
    ],
  },
  {
    id: "branch-product-habits",
    name: "Behavioral Engineering & Products",
    category: "Branch 04",
    color: "#98989a",
    description:
      "Human-centric UX, routine adherence algorithms, habit analytics, and community discovery.",
    nodes: [
      {
        id: "node-habitflow",
        title: "HabitFlow 75-Day Tracker",
        type: "project",
        projectId: "habitflow",
        details:
          "Schedule-aware streak engine, daily-first dashboard, archive workflow, and similar-user routine discovery.",
        tags: ["HabitFlow", "React", "MongoDB", "Analytics"],
      },
      {
        id: "node-behavioral-ux",
        title: "User Discovery & Habit Mechanics",
        type: "skill",
        details:
          "Designing motivational loops, streak recovery grace periods, and peer routine matching.",
        tags: ["UX Design", "Streak Engine", "User Discovery"],
      },
    ],
  },
];

export const experienceData = [
  {
    role: "Data Science Intern",
    company: "Celebal Technologies",
    projectId: "studyassistant",
    location: "Jaipur, Rajasthan",
    period: "May 2026 – July 2026",
    type: "Internship",
    contributions: [
      "Built a study assistant in Python and LangChain that answers questions using passages from uploaded documents.",
      "Indexed textbook passages with FAISS and compared the relevance of search results from different embedding models.",
      "Measured response time and checked whether the retrieved passages supported each answer.",
    ],
    skills: ["Python", "LangChain", "RAG", "FAISS", "Hugging Face", "FastAPI"],
  },
  {
    role: "Machine Learning Developer Intern",
    company: "CodeVeda Technologies",
    location: "Remote / Jaipur, Rajasthan",
    period: "Feb 2026 – Mar 2026",
    type: "Internship",
    contributions: [
      "Created features and tuned model parameters in Python, then checked accuracy on validation data.",
      "Built a reusable pipeline to load and clean data, train and validate models, and save them for reuse.",
    ],
    skills: [
      "Python",
      "Scikit-Learn",
      "Feature Engineering",
      "Data Cleaning",
      "Hyperparameter Tuning",
    ],
  },
  {
    role: "Data Science & Machine Learning Intern",
    company: "Jainson Corp.",
    location: "Jaipur, Rajasthan",
    period: "Jun 2025 – Aug 2025",
    type: "Internship",
    contributions: [
      "Explored patterns in operational data and built predictive models in Python.",
      "Automated repeated data preparation and reporting tasks.",
      "Built dashboards and statistical summaries for product reviews.",
    ],
    skills: [
      "Python",
      "Pandas",
      "NumPy",
      "EDA",
      "Data Visualization",
      "Predictive Analytics",
    ],
  },
];

export const technicalSkills = [
  {
    category: "Programming Languages",
    icon: "code",
    skills: [
      { name: "Python", desc: "FastAPI, LangChain, ML, data pipelines" },
      { name: "C++", desc: "Data Structures, Algorithms, Systems" },
      {
        name: "JavaScript / TypeScript",
        desc: "Next.js, React, Node.js, Modern ES6+",
      },
      { name: "SQL", desc: "Complex Queries, Joins, Indexing, Schema Design" },
    ],
  },
  {
    category: "AI & Machine Learning",
    icon: "brain",
    skills: [
      {
        name: "Retrieval-Augmented Gen (RAG)",
        desc: "End-to-End Ingestion, Chunking, Querying",
      },
      {
        name: "LangChain & Vector DBs",
        desc: "FAISS, Chroma, Orchestration & Chains",
      },
      {
        name: "Sentence Transformers & LLMs",
        desc: "all-MiniLM, Hugging Face, Gemini API",
      },
      {
        name: "Scikit-Learn & Predictive ML",
        desc: "Random Forest, Gradient Boosting, EDA",
      },
    ],
  },
  {
    category: "Full-Stack & Backend",
    icon: "layers",
    skills: [
      {
        name: "Next.js & React 19",
        desc: "App Router, SSR, Tailwind CSS, GSAP",
      },
      {
        name: "FastAPI & Python Web",
        desc: "Asynchronous Endpoints, Pydantic, REST",
      },
      { name: "Node.js & Express", desc: "Microservices, Middleware, Routing" },
      {
        name: "MongoDB & PostgreSQL",
        desc: "Document Stores, Relational, Indexing",
      },
    ],
  },
  {
    category: "Core Computer Science",
    icon: "cpu",
    skills: [
      {
        name: "Data Structures & Algorithms",
        desc: "Arrays, Trees, Graphs, DP, Hash Maps",
      },
      {
        name: "Object-Oriented Programming (OOP)",
        desc: "Encapsulation, Polymorphism, SOLID",
      },
      {
        name: "Operating Systems & Concurrency",
        desc: "Threads, Locks, Memory Management",
      },
      {
        name: "System Design & Architecture",
        desc: "Scalability, Caching, Conflict Prevention",
      },
    ],
  },
  {
    category: "Tools & Deployment",
    icon: "tool",
    skills: [
      {
        name: "Git & GitHub",
        desc: "Branching, PRs, Version Control, Actions",
      },
      {
        name: "Docker & Cloud (AWS)",
        desc: "Containerization, Cloud Deployment",
      },
      {
        name: "VS Code & Terminal",
        desc: "Bash, PowerShell, Linux Environments",
      },
      {
        name: "Postman & API Testing",
        desc: "Endpoint Verification, Mocking, Collections",
      },
    ],
  },
];
