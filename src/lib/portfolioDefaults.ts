export interface BioBullet {
  id: string;
  lead: string;
  highlight: string;
  tail: string;
}

export interface JobRoleData {
  id: string;
  role: string;
  startDate: string; // "YYYY-MM"
  endDate?: string | null; // "YYYY-MM" or null/"" for Present
  icon?: "code" | "founder";
  tech: string[];
  responsibilities: string[];
}

export interface ExperienceCompanyData {
  id: string;
  company: string;
  companyLink: string;
  location: string;
  logo?: string;
  status: "Working" | "Completed";
  roles: JobRoleData[];
}

export interface EducationItemData {
  id: string;
  institution: string;
  degree: string;
  timeline: string;
  location: string;
  logo: string;
  bullets: string[];
}

export interface SkillItemData {
  id: string;
  name: string;
  slug?: string;
  customLogoUrl?: string;
  description: string;
  proficiency: "Expert" | "Advanced" | "Proficient";
  iconKey?: "layers" | "boxes" | "cpu" | "database" | "globe";
}

export interface ProfileContent {
  name: string;
  verified: boolean;
  avatarUrl: string;
  titles: string[];
  roleLabel: string;
  companyName: string;
  companyUrl: string;
  location: string;
  mapQuery: string;
  email: string;
  phone: string;
  educationSummary: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  availabilityLabel: string;
  bioParagraph: string;
  bioBullets: string[];
  experiences: ExperienceCompanyData[];
  educations: EducationItemData[];
  skills: SkillItemData[];
}

export const DEFAULT_PROFILE_CONTENT: ProfileContent = {
  name: "Prateek Singh",
  verified: true,
  avatarUrl:
    "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png",
  titles: [
    "AI & System Engineer",
    "Competitive Programmer",
    "LangGraph & RAG Builder",
    "LeetCode Knight (1860)",
  ],
  roleLabel: "Founder & AI Engineer",
  companyName: "@AlgoLib",
  companyUrl: "https://algolib.netlify.app/",
  location: "Gwalior, India",
  mapQuery: "Gwalior, India",
  email: "prateeksinghrajawat2006@gmail.com",
  phone: "+91 9669677324",
  educationSummary: "B.Tech AI · MITS Gwalior",
  githubUrl: "https://github.com/PrateekSingh2",
  linkedinUrl: "https://www.linkedin.com/in/rajawatprateeksingh/",
  resumeUrl:
    "https://drive.google.com/file/d/1agSy6MjDGamW8K1qbfSUb80sTH_OMreM/view",
  availabilityLabel: "Open to SDE & AI Internships",
  bioParagraph:
    "I'm `Prateek Singh` — a `B.Tech AI` student at `MITS Gwalior` designing `AI-native products` and `resilient backends`, grounded in `clean schemas`, `trade-off analysis`, and `deliberate system design`.",
  bioBullets: [
    "Scaled `AlgoLib` for **2,500+ learners** with `Next.js`, `TypeScript`, `Node.js`, `PostgreSQL` & `Docker` — running a `sandboxed code judge`, `edge rate limiting`, and a **5-person engineering team**.",
    "Engineered `Schema AI` using `Python`, `FastAPI`, `LangGraph` & `Vector RAG` for **98% accurate** `NL-to-SQL/GraphQL` generation with `strict mutation guardrails`.",
    "**1st Place at Stellar Hackathon** (**100+ teams**) and **LeetCode Knight (1860)** with **1,000+ problems solved** in `C++` & `Java`, shipping cloud systems on `AWS` & `Firebase`.",
  ],
  experiences: [
    {
      id: "algolib",
      company: "AlgoLib",
      companyLink: "https://algolib.netlify.app/",
      location: "Gwalior, India",
      logo: "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756215/portfolio/experience/b4vu3lyz0mxwhduimjrw.png",
      status: "Working",
      roles: [
        {
          id: "algolib-founder",
          role: "Founder & CEO",
          startDate: "2026-03",
          endDate: null,
          icon: "founder",
          tech: [
            "Next.js",
            "React",
            "TypeScript",
            "Node.js",
            "Express",
            "PostgreSQL",
            "Docker",
          ],
          responsibilities: [
            "Designed and implemented automatic new ML research paper pulling, summarization, and categorization pipelines using Python, FastAPI, and PostgreSQL.",
            "Engineered an online judge and code execution environment for multiple programming languages with handling capacity for 500+ events per minute with 99.9% uptime using dockerized containers and a robust queue system with round-robin scheduling.",
            "Leading the Team: Managing a 5-person team (including UI/UX, testing, and marketing) to turn a personal project into a real, usable product.",
          ],
        },
        {
          id: "algolib-lead",
          role: "Lead Developer",
          startDate: "2026-01",
          endDate: "2026-03",
          icon: "code",
          tech: [
            "React",
            "TypeScript",
            "Tailwind CSS",
            "Node.js",
            "PostgreSQL",
          ],
          responsibilities: [
            "Building AlgoLib, an interactive website that makes learning Data Structures and Algorithms (DSA) visual and easy to understand.",
            "Writing the Code: Developing the core front-end using React.js, TypeScript, Tailwind CSS.",
          ],
        },
      ],
    },
    {
      id: "decodelabs",
      company: "DecodeLabs",
      companyLink: "https://www.decodelabs.tech/",
      location: "Remote",
      logo: "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756215/portfolio/experience/jjxbtznquldecas3chr2.png",
      status: "Completed",
      roles: [
        {
          id: "decodelabs-python",
          role: "Python Developer Intern",
          startDate: "2026-06",
          endDate: "2026-07",
          icon: "code",
          tech: [
            "Python",
            "FastAPI",
            "SQLite",
            "Git",
            "Linux",
            "Matplotlib",
            "Pandas",
          ],
          responsibilities: [
            "Developed a Python-based expense calculation and reporting system with an intuitive UI and automated ledger processing.",
            "Implemented data visualization pipelines using Matplotlib and Pandas, reducing manual financial reporting effort by 30%.",
            "Collaborated cross-functionally with backend mentors to write modular, well-structured code with comprehensive test coverage.",
          ],
        },
      ],
    },
  ],
  educations: [
    {
      id: "mits",
      institution: "Madhav Institute of Technology & Science",
      degree: "B.Tech in Artificial Intelligence",
      timeline: "Aug 2025 - May 2029",
      location: "Gwalior, India",
      logo: "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756212/portfolio/education/bpi0aj7omb7nd75v9vc5.webp",
      bullets: [
        "CPI: 8.76 CGPA",
        "Relevant Coursework: Data Structures & Algorithms, Operating Systems, DBMS, Computer Networks, Machine Learning & Deep Learning",
      ],
    },
    {
      id: "vpcs",
      institution: "Vidyavati Public Central School",
      degree:
        "Senior Secondary Education – PCM (Physics, Chemistry, Mathematics)",
      timeline: "April 2023 – May 2024",
      location: "Bhind, India",
      logo: "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756214/portfolio/education/pw3smgfp6omt8ycq6hpv.webp",
      bullets: [
        "Completed 12th grade with Physics, Chemistry, and Mathematics as core subjects",
        "Academic focus on Mathematics and Python Problem Solving",
      ],
    },
  ],
  skills: [
    {
      id: "cpp",
      name: "C++",
      slug: "cplusplus",
      proficiency: "Expert",
      description:
        "STL containers, pointers & memory management, low-level algorithm optimization, competitive programming.",
    },
    {
      id: "java",
      name: "Java",
      customLogoUrl:
        "https://raw.githubusercontent.com/devicons/devicon/master/icons/java/java-original.svg",
      proficiency: "Advanced",
      description:
        "OOP design patterns, JVM memory model, multi-threading & concurrency, collections framework.",
    },
    {
      id: "python",
      name: "Python",
      slug: "python",
      proficiency: "Expert",
      description:
        "Data structures, asynchronous programming, backend APIs, automation, AI/ML scripting.",
    },
    {
      id: "ts",
      name: "TypeScript",
      slug: "typescript",
      proficiency: "Expert",
      description:
        "Strict typing, generics, utility types, AST transformations, enterprise fullstack development.",
    },
    {
      id: "js",
      name: "JavaScript",
      customLogoUrl: "/icons/javascript.svg",
      proficiency: "Expert",
      description:
        "V8 engine, event loop execution model, closures, async/await, DOM & web APIs.",
    },
    {
      id: "react",
      name: "React",
      customLogoUrl: "/icons/react.svg",
      proficiency: "Expert",
      description:
        "Fiber reconciler, custom hooks, component lifecycle, virtual DOM tuning, state management.",
    },
    {
      id: "nextjs",
      name: "Next.js",
      slug: "nextdotjs",
      proficiency: "Expert",
      description:
        "App Router, Server Components (RSC), SSR & SSG pipelines, edge runtime optimization.",
    },
    {
      id: "nodejs",
      name: "Node.js",
      customLogoUrl: "/icons/nodejs.svg",
      proficiency: "Advanced",
      description:
        "Event-driven asynchronous I/O, streams & buffers, cluster module, REST microservices.",
    },
    {
      id: "express",
      name: "Express",
      slug: "express",
      proficiency: "Advanced",
      description:
        "RESTful architecture, middleware pipelines, route handling, JWT auth security.",
    },
    {
      id: "postgres",
      name: "PostgreSQL",
      slug: "postgresql",
      proficiency: "Advanced",
      description:
        "ACID transactions, relational schema design, indexing (B-Tree/GIN), query planning & optimization.",
    },
    {
      id: "mongodb",
      name: "MongoDB",
      slug: "mongodb",
      proficiency: "Advanced",
      description:
        "NoSQL document modeling, aggregation pipelines, replica sets, indexing strategies.",
    },
    {
      id: "sysdesign",
      name: "System Design",
      iconKey: "layers",
      proficiency: "Advanced",
      description:
        "Distributed systems, horizontal scaling, caching strategies (Redis), load balancing, CAP theorem, microservices.",
    },
    {
      id: "oops",
      name: "OOPs",
      iconKey: "boxes",
      proficiency: "Expert",
      description:
        "Abstraction, encapsulation, inheritance, polymorphism, SOLID principles, design patterns.",
    },
    {
      id: "os",
      name: "OS & Kernel",
      iconKey: "cpu",
      proficiency: "Advanced",
      description:
        "Process scheduling, IPC, virtual memory & paging, multi-threading, synchronization & deadlocks.",
    },
    {
      id: "dbms",
      name: "DBMS Core",
      iconKey: "database",
      proficiency: "Advanced",
      description:
        "B+ trees, concurrency control (2PL, MVCC), Write-Ahead Logging (WAL), relational normalization.",
    },
    {
      id: "cn",
      name: "Networks",
      iconKey: "globe",
      proficiency: "Advanced",
      description:
        "OSI & TCP/IP models, HTTP/1.1 vs HTTP/2/3, WebSockets, TLS/SSL handshake, DNS resolution.",
    },
    {
      id: "langchain",
      name: "LangChain",
      customLogoUrl: "/icons/langchain.svg",
      proficiency: "Advanced",
      description:
        "LLM chains, prompt templates, LCEL composition, retrieval pipelines, tool calling.",
    },
    {
      id: "langgraph",
      name: "LangGraph",
      customLogoUrl: "/icons/langgraph.svg",
      proficiency: "Advanced",
      description:
        "Cyclic agentic workflows, multi-agent coordination, human-in-the-loop, stateful graph execution.",
    },
    {
      id: "rag-vector",
      name: "RAG / Vector DB",
      customLogoUrl: "/icons/rag-vector.svg",
      proficiency: "Advanced",
      description:
        "Vector embeddings, cosine similarity, semantic search, hybrid re-ranking, chunking strategies.",
    },
    {
      id: "docker",
      name: "Docker",
      slug: "docker",
      proficiency: "Advanced",
      description:
        "Container virtualization, multi-stage Dockerfiles, network isolation, compose orchestrations.",
    },
    {
      id: "kubernetes",
      name: "Kubernetes",
      slug: "kubernetes",
      proficiency: "Proficient",
      description:
        "Pod lifecycle, deployments, Services & Ingress, horizontal pod autoscaling (HPA), cluster architecture.",
    },
    {
      id: "aws-ec2",
      name: "AWS EC2",
      customLogoUrl: "/icons/aws-ec2.svg",
      proficiency: "Advanced",
      description:
        "Virtual compute instances, VPC networking, security groups, auto-scaling, cloud architecture.",
    },
    {
      id: "aws-s3",
      name: "AWS S3",
      customLogoUrl: "/icons/aws-s3.svg",
      proficiency: "Advanced",
      description:
        "Object storage architecture, bucket policies, CORS, lifecycle management, static asset hosting.",
    },
    {
      id: "linux",
      name: "Linux",
      customLogoUrl: "/icons/linux.svg",
      proficiency: "Advanced",
      description:
        "Shell scripting (Bash), systemctl service management, permissions & ACLs, process debugging (top/htop/strace).",
    },
    {
      id: "git",
      name: "Git",
      slug: "git",
      proficiency: "Expert",
      description:
        "Internal DAG architecture, branch & rebase strategies, merge conflict resolution, submodules.",
    },
    {
      id: "github",
      name: "GitHub",
      slug: "github",
      proficiency: "Expert",
      description:
        "CI/CD pipelines with GitHub Actions, PR review workflows, release management, security scanning.",
    },
  ],
};
