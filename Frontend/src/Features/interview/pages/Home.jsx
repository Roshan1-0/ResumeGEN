import { useRef, useState ,useEffect} from "react"
import { useNavigate } from "react-router"

import "../style/home.scss"

import { useInterview } from "../hooks/useInterview.js"
import Loader from "../../../util/loader"







const Home = () => {



  const navigate = useNavigate()
  const resumeInputRef = useRef(null)

  const { loading, generateReport, getReports ,reports} = useInterview()

  const [jobDescription, setJobDescription] =
    useState("")

  const [selfDescription, setSelfDescription] =
    useState("")

  const [resumeName, setResumeName] =
    useState("")

  const [error, setError] =
    useState("")
useEffect(() => {
  const loadReports = async () => {
    try {
      await getReports()
    } catch (error) {
      console.error("Failed to load reports:", error)
    }
  }

  loadReports()
}, [])
  const handleResumeChange = event => {
    const file = event.target.files?.[0]

    if (!file) {
      setResumeName("")
      return
    }

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.")
      setResumeName("")
      event.target.value = ""
      return
    }

    setError("")
    setResumeName(file.name)
  }

  const handleGenerateReport = async event => {
    event.preventDefault()
    setError("")

    const resumeFile =
      resumeInputRef.current?.files?.[0]

    if (!jobDescription.trim()) {
      setError("Please enter the job description.")
      return
    }

    if (!resumeFile) {
      setError("Please upload your resume.")
      return
    }

    try {
      const data = await generateReport({
        jobDescription,
        selfDescription,
        resumeFile
      })

      if (!data?._id) {
        throw new Error(
          "Generated report ID was not returned"
        )
      }

      navigate(`/interview/${data._id}`)
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to generate the interview report."
      )
    }
  }

  if (loading) {
    return (
      <Loader
        text="Generating your interview report..."
        subtext="Analyzing your resume and job description"
      />
    )
  }

  return (
    <main className="home">
      <form
        className="interview-input-group"
        onSubmit={handleGenerateReport}
      >
        <div className="left">
          <textarea
            value={jobDescription}
            onChange={event =>
              setJobDescription(event.target.value)
            }
            name="jobDescription"
            id="jobDescription"
            placeholder="Enter the job description"
            required
          />
        </div>

        <div className="right">
          <div className="input-group">
            <label
              className="file-lable"
              htmlFor="resume"
            >
              {resumeName || "Upload Resume"}
            </label>

            <input
              ref={resumeInputRef}
              onChange={handleResumeChange}
              hidden
              type="file"
              name="resume"
              id="resume"
              accept="application/pdf,.pdf"
            />
          </div>

          <div className="input-group">
            <label htmlFor="selfDescription">
              Self Description
            </label>

            <textarea
              value={selfDescription}
              onChange={event =>
                setSelfDescription(event.target.value)
              }
              name="selfDescription"
              id="selfDescription"
              placeholder="Describe your skills and experience"
            />
          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="generate-btn"
          >
            Generate Interview Report
          </button>
        </div>
      </form>
    
             {/* Recent Reports List */}
            {Array.isArray(reports) && reports.length > 0 && (
                <section className="recent-reports">
  <div className="recent-reports__header">
    <div>
      <span>Previous activity</span>
      <h2>My Recent Interview Plans</h2>
    </div>

    <span className="recent-reports__count">
      {reports.length} reports
    </span>
  </div>

  <ul className="reports-list">
    {reports.map(report => (
      <li key={report._id}>
        <button
          type="button"
          className="report-item"
          onClick={() =>
            navigate(`/interview/${report._id}`)
          }
        >
          <div className="report-item__content">
            <span className="report-item__label">
              Interview plan
            </span>

            <h3>
              {report.title || "Untitled Position"}
            </h3>

            <p className="report-meta">
              Generated on{" "}
              {new Date(
                report.createdAt
              ).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
              })}
            </p>
          </div>

          <div
            className={`report-score ${
              report.matchScore >= 80
                ? "report-score--high"
                : report.matchScore >= 60
                  ? "report-score--mid"
                  : "report-score--low"
            }`}
          >
            <strong>{report.matchScore}%</strong>
            <span>Match</span>
          </div>
        </button>
      </li>
    ))}
  </ul>
</section>
            )}

    </main>
    
  )
}

export default Home