import {
  getAllInterviewReports,
  generateInterviewReport,
  getInterviewReportById,
  generateResumePdf
} from "../services/interview.api.js"

import { useContext } from "react"
import { InterviewContext } from "../interview.context"

export const useInterview = () => {
  const context = useContext(InterviewContext)

  if (!context) {
    throw new Error(
      "useInterview must be used within an InterviewProvider"
    )
  }

  const {
    loading,
    setLoading,
    report,
    setReport,
    reports,
    setReports
  } = context

  const generateReport = async ({
    jobDescription,
    selfDescription,
    resumeFile
  }) => {
    try {
      setLoading(true)

      const response = await generateInterviewReport({
        jobDescription,
        selfDescription,
        resumeFile
      })

      const generatedReport = response?.interviewReport

      if (!generatedReport) {
        throw new Error(
          "Interview report was not returned by the server"
        )
      }

      setReport(generatedReport)

      return generatedReport
    } catch (error) {
      console.error(
        "Generate interview report error:",
        error
      )

      throw error
    } finally {
      setLoading(false)
    }
  }

  const getReportById = async interviewId => {
    try {
      setLoading(true)

      const response =
        await getInterviewReportById(interviewId)

      const selectedReport = response?.interviewReport

      if (!selectedReport) {
        throw new Error("Interview report not found")
      }

      setReport(selectedReport)

      return selectedReport
    } catch (error) {
      console.error(
        "Get interview report error:",
        error
      )

      throw error
    } finally {
      setLoading(false)
    }
  }

  const getReports = async () => {
    try {
      setLoading(true)

      const response =
        await getAllInterviewReports()

      const reportList =
        response?.interviewReports || []

      setReports(reportList)

      return reportList
    } catch (error) {
      console.error(
        "Get interview reports error:",
        error
      )

      setReports([])

      throw error
    } finally {
      setLoading(false)
    }}
    const getResumePdf = async (interviewReportId) => {
            setLoading(true)
            let response = null
            try {
                response = await generateResumePdf({ interviewReportId })
                const url = window.URL.createObjectURL(new Blob([ response ], { type: "application/pdf" }))
                const link = document.createElement("a")
                link.href = url
                link.setAttribute("download", `resume_${interviewReportId}.pdf`)
                document.body.appendChild(link)
                link.click()
            }
            catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }
  

  return {
    loading,
    report,
    reports,
    generateReport,
    getReportById,
    getReports,
    getResumePdf
  }
}