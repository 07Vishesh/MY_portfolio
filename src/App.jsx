import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";

const navItems = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" }
];

const experiences = [
  {
    role: "Machine Learning Developer Intern",
    org: "CodeVeda Technologies",
    date: "1 Month Internship",
    place: "Remote",
    points: [
      "Worked with practical ML toolchains for experimentation, training, and model evaluation.",
      "Learned and implemented multiple machine learning models for prediction and classification tasks.",
      "Explored neural network fundamentals and applied basic deep learning workflows."
    ]
  },
  {
    role: "Data Science and Machine Learning Intern",
    org: "Jainson Corp.",
    date: "June 2025 - August 2025",
    place: "Jaipur, Rajasthan",
    points: [
      "Performed data preprocessing and exploratory analysis using Python and Pandas.",
      "Built and evaluated machine learning models for prediction-driven problems."
    ]
  },
  {
    role: "Front-End Development Intern",
    org: "Mission Minded Foundation",
    date: "July 2024 - August 2024",
    place: "Jaipur, India",
    points: [
      "Developed responsive interfaces with HTML, CSS, and Bootstrap.",
      "Improved usability and collaborated in team workflows with Git."
    ]
  }
];

const projects = [
  {
    date: "Aug 2025 - Nov 2025",
    title: "Multiple Disease Prediction System",
    summary:
      "Built an end-to-end ML web app with Streamlit to predict diabetes, heart disease, and Parkinson's conditions.",
    points: [
      "Used Logistic Regression, Random Forest, and SVM for model experimentation.",
      "Implemented preprocessing, scaling, and evaluation pipelines in scikit-learn.",
      "Created an interactive real-time prediction workflow for users."
    ]
  },
  {
    date: "May 2025 - Jul 2025",
    title: "Loan Prediction System",
    summary:
      "Developed a machine learning system to estimate loan approval from applicant features.",
    points: [
      "Applied data cleaning and feature encoding on raw application data.",
      "Compared Logistic Regression and Random Forest baselines."
    ]
  },
  {
    date: "Jul 2024 - Aug 2024",
    title: "Event Registration System",
    summary:
      "Designed a responsive web application for managing event entries and participant records.",
    points: [
      "Created validated forms with HTML, CSS, Bootstrap, and JavaScript.",
      "Implemented efficient data handling and confirmation flow."
    ]
  }
];

const skillGroups = [
  {
    title: "Programming",
    items: ["Python", "C++", "C", "Java", "SQL", "HTML5", "CSS3", "JavaScript"]
  },
  {
    title: "AI/ML and Data",
    items: [
      "NumPy",
      "Pandas",
      "Matplotlib",
      "Scikit-learn",
      "Seaborn",
      "Model Evaluation",
      "Feature Engineering",
      "Neural Networks"
    ]
  },
  {
    title: "Tools and Cloud",
    items: ["Git", "GitHub", "Jupyter", "VS Code", "Google Cloud", "OOP", "DSA"]
  }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("about");

  useEffect(() => {
    const revealTargets = document.querySelectorAll(".reveal");
    const sectionTargets = document.querySelectorAll("section[data-section]");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );

    revealTargets.forEach((item) => revealObserver.observe(item));

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.45 }
    );

    sectionTargets.forEach((item) => sectionObserver.observe(item));

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, []);

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true">
        <span className="orb orb-one" />
        <span className="orb orb-two" />
        <span className="orb orb-three" />
        <span className="tech-grid" />
      </div>

      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#top">
            VS
          </a>

          <button
            className="menu-btn"
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            Menu
          </button>

          <nav className={`nav ${menuOpen ? "open" : ""}`}>
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? "active" : ""}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a className="btn btn-outline desktop-btn" href="mailto:vishshh.singh2005@gmail.com">
            Hire Me
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero container reveal">
          <div className="hero-left">
            <p className="tag">AI | ML | Data Science | Software Engineering</p>
            <h1>
              Vishesh Singh
              <span>Building intelligent products with code and data.</span>
            </h1>
            <p className="intro">
              I am a Computer Engineering student focused on practical AI/ML and software development. I enjoy
              converting raw data and research ideas into useful systems that solve real problems.
            </p>
            <div className="hero-actions">
              <a className="btn btn-solid" href="https://github.com/07Vishesh" target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a
                className="btn btn-outline"
                href="https://www.linkedin.com/in/vishesh-singh-a59a532a3"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
            </div>
            <ul className="quick-info">
              <li>
                <span>Email</span>
                <a href="mailto:vishshh.singh2005@gmail.com">vishshh.singh2005@gmail.com</a>
              </li>
              <li>
                <span>Phone</span>
                <a href="tel:+916398893595">+91 63988 93595</a>
              </li>
              <li>
                <span>Location</span>
                <strong>Jaipur, Rajasthan, India</strong>
              </li>
            </ul>
          </div>

          <aside className="hero-right">
            <div className="photo-card">
              <img src="/resume-image-1.jpg" alt="Vishesh Singh profile" />
              <div className="photo-badge photo-badge-top">AI/ML Builder</div>
              <div className="photo-badge photo-badge-bottom">CGPA 9.01</div>
            </div>
            <div className="stat-grid">
              <article>
                <p>Internships</p>
                <h3>3</h3>
              </article>
              <article>
                <p>Core Focus</p>
                <h3>Data + AI</h3>
              </article>
              <article>
                <p>Primary Stack</p>
                <h3>Python</h3>
              </article>
            </div>
          </aside>
        </section>

        <section id="about" data-section className="section container reveal">
          <div className="section-head">
            <p className="eyebrow">About</p>
            <h2>Engineer mindset with a strong machine learning foundation.</h2>
          </div>
          <div className="card-grid card-grid-3">
            <article className="glass">
              <h3>Profile</h3>
              <p>
                Ambitious and research-driven developer with hands-on experience in machine learning, data
                analysis, and frontend engineering. I am committed to continuous learning and building impactful
                products in collaborative teams.
              </p>
            </article>
            <article className="glass">
              <h3>Education</h3>
              <ul>
                <li>B.Tech, Poornima Institute of Engineering and Technology (CGPA: 9.01)</li>
                <li>Senior Secondary (XII), Prem Public School - 85%</li>
                <li>Secondary (X), Prem Public School - 75%</li>
              </ul>
            </article>
            <article className="glass">
              <h3>Certifications</h3>
              <ul>
                <li>Basics of Data Science - UniAthena</li>
                <li>AWS Solutions Architecture Virtual Experience Program - Forage and AWS</li>
                <li>Artificial Intelligence in Practice - IBM SkillBuild</li>
                <li>Google Cloud Career Launchpad Generative AI Leader</li>
              </ul>
            </article>
          </div>
        </section>

        <section id="experience" data-section className="section container reveal">
          <div className="section-head">
            <p className="eyebrow">Experience</p>
            <h2>Internship timeline across machine learning and software development.</h2>
          </div>
          <div className="timeline">
            {experiences.map((job) => (
              <article key={`${job.org}-${job.role}`} className="timeline-item">
                <div className="line-dot" />
                <div className="timeline-card">
                  <p className="date">{job.date}</p>
                  <h3>{job.role}</h3>
                  <h4>
                    {job.org} | {job.place}
                  </h4>
                  <ul>
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="projects" data-section className="section container reveal">
          <div className="section-head">
            <p className="eyebrow">Projects</p>
            <h2>Real projects built for predictive insights and user experience.</h2>
          </div>
          <div className="card-grid card-grid-3">
            {projects.map((project) => (
              <article className="project-card" key={project.title}>
                <p className="date">{project.date}</p>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <ul>
                  {project.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" data-section className="section container reveal">
          <div className="section-head">
            <p className="eyebrow">Skills</p>
            <h2>Tools and concepts I use for data products and software systems.</h2>
          </div>
          <div className="card-grid card-grid-3">
            {skillGroups.map((group) => (
              <article className="glass" key={group.title}>
                <h3>{group.title}</h3>
                <div className="chips">
                  {group.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="extra-row">
            <article className="glass">
              <h3>Achievements</h3>
              <ul>
                <li>SIH Internal 2024</li>
                <li>LMNIIT InsightX 2026</li>
                <li>RIET Enigma Hackathon 2026</li>
                <li>Debate Competition (Mathan) - Team Member 2023</li>
              </ul>
            </article>
            <article className="glass">
              <h3>Interests</h3>
              <ul>
                <li>Data Science and Machine Learning</li>
                <li>Blockchain and AI Development</li>
                <li>Listening to music and exploring nature</li>
              </ul>
            </article>
          </div>
        </section>

        <section id="contact" data-section className="section container reveal">
          <div className="contact-box">
            <p className="eyebrow">Contact</p>
            <h2>Open to AI/ML, Data Science, and Software Engineering opportunities.</h2>
            <p>
              If you are hiring for internships or collaborative projects, I would love to connect and contribute.
            </p>
            <div className="hero-actions">
              <a className="btn btn-solid" href="mailto:vishshh.singh2005@gmail.com">
                Email Me
              </a>
              <a className="btn btn-outline" href="tel:+916398893595">
                Call Me
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer container">
        <p>Vishesh Singh - AI/ML and Software Portfolio</p>
        <div>
          <a href="https://github.com/07Vishesh" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/vishesh-singh-a59a532a3" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </div>
      </footer>
      <Analytics />
    </div>
  );
}

export default App;
