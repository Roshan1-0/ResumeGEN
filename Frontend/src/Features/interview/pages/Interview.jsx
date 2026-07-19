import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router"

import "../style/interview.scss"

import { useInterview } from "../hooks/useInterview.js"
import { generateResumePdf } from "../services/interview.api.js"
import Loader from "../../../util/loader"

// ─── Icon Components ───────────────────────────────────────────────────────────
const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />
  </svg>
)

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M6 6l12 12" /><path d="M18 6L6 18" />
  </svg>
)

const CodeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 9l-3 3 3 3" /><path d="M16 9l3 3-3 3" /><path d="M14 5l-4 14" />
  </svg>
)

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
  </svg>
)

const GapIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l9 16H3z" /><path d="M12 9v4" /><path d="M12 17h.01" />
  </svg>
)

const RoadmapIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19V5" /><path d="M4 5h10l-2 4 2 4H4" /><path d="M12 19h8" />
  </svg>
)

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M5 21h14" />
  </svg>
)

const ArrowLeft = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
  </svg>
)

const ArrowRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
  </svg>
)

// ─── Nav Config ────────────────────────────────────────────────────────────────
const navItems = [
  {
    id: "technical",
    label: "Technical Questions",
    description: "Role-specific interview preparation",
    icon: <CodeIcon />
  },
  {
    id: "behavioral",
    label: "Behavioral Questions",
    description: "Communication and situational answers",
    icon: <ChatIcon />
  },
  {
    id: "skill-gaps",
    label: "Skill Gaps",
    description: "Areas that need improvement",
    icon: <GapIcon />
  },
  {
    id: "preparation",
    label: "Preparation Plan",
    description: "Your day-wise learning roadmap",
    icon: <RoadmapIcon />
  }
]

// ─── Score Helper ──────────────────────────────────────────────────────────────
const getScoreDetails = score => {
  if (score >= 80) return { label: "Excellent match", className: "score-high" }
  if (score >= 60) return { label: "Good match", className: "score-medium" }
  return { label: "Needs preparation", className: "score-low" }
}

// ─── Question Carousel ─────────────────────────────────────────────────────────
const QuestionCarousel = ({ questions = [], title, description, type }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState("next")

  useEffect(() => { setCurrentIndex(0) }, [questions])

  if (!questions.length) {
    return (
      <section className="section-card">
        <div className="section-card__header">
          <div>
            <span className="section-card__eyebrow">Interview Preparation</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
        </div>
        <div className="section-card__body">
          <div className="empty-state">
            <span>No questions available</span>
            <p>The generated report did not contain questions for this section.</p>
          </div>
        </div>
      </section>
    )
  }

  const currentQuestion = questions[currentIndex]

  const showPrevious = () => {
    setDirection("previous")
    setCurrentIndex(prev => prev === 0 ? questions.length - 1 : prev - 1)
  }

  const showNext = () => {
    setDirection("next")
    setCurrentIndex(prev => prev === questions.length - 1 ? 0 : prev + 1)
  }

  const selectQuestion = index => {
    setDirection(index > currentIndex ? "next" : "previous")
    setCurrentIndex(index)
  }

  return (
    <section className="section-card question-section">
      {/* Header */}
      <div className="section-card__header">
        <div>
          <span className="section-card__eyebrow">Interview Preparation</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>

        <div className="question-total">
          <strong>{questions.length}</strong>
          <span>Questions</span>
        </div>
      </div>

      {/* Carousel */}
      <div className="section-card__body">
        <div className="question-carousel">
          <button
            type="button"
            className="carousel-arrow carousel-arrow--left"
            onClick={showPrevious}
            aria-label="Show previous question"
          >
            <ArrowLeft />
          </button>

          <div className="question-carousel__viewport">
            <article
              key={`${type}-${currentIndex}`}
              className={`question-slide question-slide--${direction}`}
            >
              <div className="question-slide__top">
                <span className="question-number">Question {currentIndex + 1}</span>
                <span className="question-category">{type}</span>
              </div>

              <h3>{currentQuestion.question}</h3>

              <div className="question-content">
                <div className="answer-block answer-block--intention">
                  <div className="answer-block__heading">
                    <span className="answer-block__icon">?</span>
                    <div>
                      <strong>Interviewer&apos;s intention</strong>
                      <small>Why this question may be asked</small>
                    </div>
                  </div>
                  <p>{currentQuestion.intention}</p>
                </div>

                <div className="answer-block answer-block--answer">
                  <div className="answer-block__heading">
                    <span className="answer-block__icon">✓</span>
                    <div>
                      <strong>Recommended answer</strong>
                      <small>Important points you should cover</small>
                    </div>
                  </div>
                  <p>{currentQuestion.answer}</p>
                </div>
              </div>
            </article>
          </div>

          <button
            type="button"
            className="carousel-arrow carousel-arrow--right"
            onClick={showNext}
            aria-label="Show next question"
          >
            <ArrowRight />
          </button>
        </div>

        {/* Footer */}
        <div className="carousel-footer">
          <div className="carousel-progress">
            <span style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
          </div>

          <div className="carousel-dots">
            {questions.map((q, i) => (
              <button
                key={`${q.question}-${i}`}
                type="button"
                className={i === currentIndex ? "carousel-dot carousel-dot--active" : "carousel-dot"}
                onClick={() => selectQuestion(i)}
                aria-label={`Open question ${i + 1}`}
              />
            ))}
          </div>

          <span className="carousel-counter">{currentIndex + 1} / {questions.length}</span>
        </div>
      </div>
    </section>
  )
}

// ─── Skill Gap Section ─────────────────────────────────────────────────────────
const SkillGapSection = ({ gaps = [] }) => {
  if (!gaps.length) {
    return (
      <section className="section-card">
        <div className="section-card__header">
          <div>
            <span className="section-card__eyebrow">Candidate Analysis</span>
            <h2>Skill Gaps</h2>
          </div>
        </div>
        <div className="section-card__body">
          <div className="empty-state">
            <span>No skill gaps identified</span>
            <p>The generated report did not identify any major gaps.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section-card">
      <div className="section-card__header">
        <div>
          <span className="section-card__eyebrow">Candidate Analysis</span>
          <h2>Skill Gaps</h2>
          <p>Prioritize these areas before attending the interview.</p>
        </div>

        <div className="question-total">
          <strong>{gaps.length}</strong>
          <span>Identified</span>
        </div>
      </div>

      <div className="section-card__body">
        <div className="skill-grid">
          {gaps.map((gap, index) => {
            const skillName = gap.skills || gap.skill || "Unnamed skill"
            return (
              <article
                className={`skill-card skill-card--${gap.severity}`}
                key={`${skillName}-${index}`}
              >
                <div className="skill-card__number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="skill-card__content">
                  <div className="skill-card__heading">
                    <h3>{skillName}</h3>
                    <span className={`severity-badge severity-badge--${gap.severity}`}>
                      {gap.severity}
                    </span>
                  </div>

                  <p>
                    {gap.severity === "high"
                      ? "Highly relevant to this role — address immediately."
                      : gap.severity === "medium"
                        ? "Can noticeably improve your interview performance."
                        : "Review the fundamentals to strengthen your overall profile."}
                  </p>

                  <div className="skill-card__bar">
                    <span />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── Preparation Plan Section ──────────────────────────────────────────────────
const PreparationSection = ({ plan = [] }) => {
  if (!plan.length) {
    return (
      <section className="section-card">
        <div className="section-card__header">
          <div>
            <span className="section-card__eyebrow">Action Plan</span>
            <h2>Preparation Roadmap</h2>
          </div>
        </div>
        <div className="section-card__body">
          <div className="empty-state">
            <span>No preparation plan available</span>
            <p>A day-wise preparation plan was not included in this report.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section-card preparation-section">
      <div className="section-card__header">
        <div>
          <span className="section-card__eyebrow">Action Plan</span>
          <h2>Preparation Roadmap</h2>
          <p>Complete each stage in sequence for structured interview preparation.</p>
        </div>

        <div className="question-total">
          <strong>{plan.length}</strong>
          <span>Days</span>
        </div>
      </div>

      <div className="section-card__body">
        <div className="roadmap-stack">
          {plan.map((item, index) => {
            const tasks = Array.isArray(item.tasks)
              ? item.tasks
              : item.tasks
                ? [item.tasks]
                : []

            return (
              <article
                className="roadmap-card"
                key={`${item.day}-${index}`}
                style={{ "--card-index": index }}
              >
                <div className="roadmap-card__marker">
                  <span>{item.day}</span>
                </div>

                <div className="roadmap-card__body">
                  <div className="roadmap-card__heading">
                    <div>
                      <span>Day {item.day}</span>
                      <h3>{item.focus}</h3>
                    </div>
                    <span className="roadmap-card__status">Planned</span>
                  </div>

                  {tasks.length > 0 && (
                    <ul>
                      {tasks.map((task, taskIndex) => (
                        <li key={`${task}-${taskIndex}`}>
                          <span />
                          {task}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── Main Interview Page ───────────────────────────────────────────────────────
const Interview = () => {
  // Route is defined as /interview/:interviewID — must match exactly (capital D)
  const { interviewID } = useParams()
  const navigate = useNavigate()

  const { report, loading, getReportById } = useInterview()

  const [activeSection, setActiveSection] = useState("technical")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [downloadLoading, setDownloadLoading] = useState(false)
  const [fetchError, setFetchError] = useState(null)

  useEffect(() => {
    if (!interviewID) return

    setFetchError(null)
    getReportById(interviewID).catch(err => {
      console.error("Failed to load report:", err)
      setFetchError(err?.message || "Failed to load the interview report.")
    })
  }, [interviewID])

  useEffect(() => {
    setSidebarOpen(false)
  }, [activeSection])

  const handleDownload = async () => {
    if (!interviewID) return
    try {
      setDownloadLoading(true)
      const blob = await generateResumePdf({ interviewReportId: interviewID })
      // Trigger browser download
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `resume-${interviewID}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error("Download failed:", err)
    } finally {
      setDownloadLoading(false)
    }
  }

  // Still fetching from API
  if (loading) {
    return (
      <Loader
        text="Loading your interview report..."
        subtext="Preparing your personalized questions and roadmap"
      />
    )
  }

  // Fetch failed — show error instead of spinning forever
  if (fetchError) {
    return (
      <div className="interview-page">
        <div className="interview-background" aria-hidden="true">
          <span className="interview-blob interview-blob--one" />
          <span className="interview-blob interview-blob--two" />
        </div>
        <div className="interview-error">
          <div className="interview-error__box">
            <span className="interview-error__icon">⚠</span>
            <h2>Could not load report</h2>
            <p>{fetchError}</p>
            <button type="button" onClick={() => navigate("/")} className="interview-error__btn">
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  // No report yet and no ID in URL
  if (!report) {
    return (
      <Loader
        text="Loading your interview report..."
        subtext="Preparing your personalized questions and roadmap"
      />
    )
  }

  const technicalQuestions  = report.technicalQuestions  || []
  const behavioralQuestions = report.behavioralQuestions || []
  const skillGaps           = report.skillGaps           || []
  const preparationPlan     = report.preparationPlan     || []

  const score        = Number(report.matchScore) || 0
  const scoreDetails = getScoreDetails(score)

  return (
    <div className="interview-page">
      {/* Ambient background (fixed, z-index: 0) */}
      <div className="interview-background" aria-hidden="true">
        <span className="interview-blob interview-blob--one" />
        <span className="interview-blob interview-blob--two" />
      </div>

      {/* ── Top Bar ─────────────────────────────────────────────────── */}
      <header className="interview-topbar">
        <div className="topbar-left">
          {/* Hamburger — only visible on mobile */}
          <button
            type="button"
            className="menu-button"
            onClick={() => setSidebarOpen(prev => !prev)}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
          >
            {sidebarOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <div className="brand-mark">AI</div>

          <div className="brand-copy">
            <strong>{report.title || "Interview Report"}</strong>
            <span>Personalized preparation workspace</span>
          </div>
        </div>

        <div className="topbar-right">
          <div className={`score-pill ${scoreDetails.className}`}>
            <span className="score-pill__value">{score}%</span>
            <span className="score-pill__label">{scoreDetails.label}</span>
          </div>

          <button
            type="button"
            className="download-button"
            onClick={handleDownload}
            disabled={downloadLoading}
          >
            <DownloadIcon />
            <span>{downloadLoading ? "Generating..." : "Download Resume"}</span>
          </button>
        </div>
      </header>

      {/* ── Shell: sidebar + main ────────────────────────────────────── */}
      <div className="interview-shell">

        {/* Mobile scrim overlay */}
        <button
          type="button"
          aria-label="Close menu"
          className={sidebarOpen
            ? "sidebar-overlay sidebar-overlay--visible"
            : "sidebar-overlay"}
          onClick={() => setSidebarOpen(false)}
        />

        {/* ── Sidebar ─────────────────────────────────────────────── */}
        <aside className={sidebarOpen
          ? "interview-sidebar interview-sidebar--open"
          : "interview-sidebar"}
        >
          <div className="sidebar-heading">
            <span>Report Menu</span>
            <strong>Explore your analysis</strong>
          </div>

          <nav className="sidebar-navigation">
            {navItems.map(item => (
              <button
                type="button"
                key={item.id}
                className={activeSection === item.id
                  ? "sidebar-item sidebar-item--active"
                  : "sidebar-item"}
                onClick={() => setActiveSection(item.id)}
              >
                <span className="sidebar-item__icon">{item.icon}</span>

                <span className="sidebar-item__content">
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                </span>

                <span className="sidebar-item__arrow">›</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-summary">
            <span>Profile Match</span>
            <div className="sidebar-summary__score">
              <strong>{score}</strong>
              <small>%</small>
            </div>
            <div className="sidebar-summary__bar">
              <span style={{ width: `${Math.min(score, 100)}%` }} />
            </div>
            <p>{scoreDetails.label}</p>
          </div>
        </aside>

        {/* ── Main Content ─────────────────────────────────────────── */}
        <main className="interview-main">
          <div key={activeSection} className="section-transition">

            {activeSection === "technical" && (
              <QuestionCarousel
                questions={technicalQuestions}
                title="Technical Questions"
                description="Practice role-focused questions selected from your resume and the job description."
                type="Technical"
              />
            )}

            {activeSection === "behavioral" && (
              <QuestionCarousel
                questions={behavioralQuestions}
                title="Behavioral Questions"
                description="Prepare clear examples that demonstrate communication, leadership and problem solving."
                type="Behavioral"
              />
            )}

            {activeSection === "skill-gaps" && (
              <SkillGapSection gaps={skillGaps} />
            )}

            {activeSection === "preparation" && (
              <PreparationSection plan={preparationPlan} />
            )}

          </div>
        </main>

      </div>
    </div>
  )
}

export default Interview