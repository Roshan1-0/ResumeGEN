const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
// const { zodToJsonSchema } = require("zod-to-json-schema")

const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})


const interviewReportSchema = z.object({
  matchScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      "Return an integer score from 0 to 100 representing how closely the candidate's resume, skills, experience, projects and self-description match the provided job description. Base the score only on evidence found in the provided candidate information. Consider required technical skills, relevant experience, project relevance, education and role responsibilities. Do not give an artificially high score."
    ),

  technicalQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe(
            "Write one realistic technical interview question that is directly relevant to the target job role, required technology stack and the candidate's resume. Questions should include a balanced mix of conceptual, practical, debugging, coding, project-based and scenario-based questions. Avoid generic questions that are unrelated to the job."
          ),

        intention: z
          .string()
          .describe(
            "Explain clearly what the interviewer is trying to evaluate through this question. Mention the exact knowledge, practical skill, decision-making ability, problem-solving approach or depth of understanding being assessed."
          ),

        answer: z
          .string()
          .describe(
            "Provide a strong, interview-ready model answer suitable for the candidate's experience level. Begin with a direct response, explain the core concept in simple language, include a practical example when relevant, mention important trade-offs or best practices and connect the answer to the candidate's projects or experience whenever possible. Do not invent experience that is not present in the candidate's information."
          )
      })
    )
    .min(5)
    .max(10)
    .describe(
      "Generate between 5 and 10 personalized technical interview questions. Prioritize technologies, responsibilities and skills explicitly mentioned in the job description. Include questions about the candidate's listed projects and skills. Arrange the questions from fundamental to moderately advanced difficulty."
    ),

  behavioralQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe(
            "Write one realistic behavioral or situational interview question relevant to the target role. Focus on communication, teamwork, adaptability, ownership, conflict resolution, time management, leadership, handling failure, learning new technologies or working under pressure."
          ),

        intention: z
          .string()
          .describe(
            "Explain what behavioral quality or workplace competency the interviewer wants to assess, such as ownership, collaboration, communication, resilience, accountability, leadership potential or problem-solving attitude."
          ),

        answer: z
          .string()
          .describe(
            "Provide a concise but complete model answer using the STAR structure: Situation, Task, Action and Result. Keep the answer realistic for the candidate's experience level. Use the candidate's actual projects, academic work, internships, leadership responsibilities or team experiences when available. Do not invent companies, achievements or work experience."
          )
      })
    )
    .min(5)
    .max(8)
    .describe(
      "Generate between 5 and 8 personalized behavioral interview questions. Include a balanced mix of teamwork, challenges, failure, leadership, deadlines, conflict, learning and project ownership. Answers should sound natural and believable rather than overly polished or exaggerated."
    ),

  skillGaps: z
    .array(
      z.object({
        skills: z
          .string()
          .describe(
            "Name one specific skill, technology, concept, qualification or experience required by the job description that is missing, weak or not clearly demonstrated in the candidate's resume or self-description. Use precise names such as Docker, system design, testing, REST API security or cloud deployment instead of vague terms."
          ),

        severity: z
          .enum(["low", "medium", "high"])
          .describe(
            "Classify the impact of this gap on the candidate's suitability for the role. Use high when the skill is mandatory or central to the job, medium when it is important but can be learned or compensated for and low when it is optional, preferred or only slightly underrepresented."
          )
      })
    )
    .max(8)
    .describe(
      "Identify only genuine skill gaps by comparing the candidate's information with the job description. Do not mark a skill as missing when it is already clearly present. Return the most important gaps first. Avoid repeating similar skills under different names."
    ),

  preparationPlan: z
    .array(
      z.object({
        day: z
          .string()
          .describe(
            "Return the preparation day number as a string, starting from 1 and increasing sequentially, for example '1', '2', '3'."
          ),

        focus: z
          .string()
          .describe(
            "Write a short and specific title describing the main preparation goal for this day, such as 'JavaScript Fundamentals and Closures', 'React Performance and Hooks', 'Backend API Design' or 'Mock Interview and Revision'."
          ),

        tasks: z
          .array(z.string())
          .min(2)
          .max(5)
          .describe(
            "Provide between 2 and 5 practical, actionable tasks for this day. Each task should clearly state what the candidate should study, revise, build, practise or explain. Include coding practice, project revision, mock interview preparation and role-specific concepts where relevant. Avoid vague instructions such as 'study React' or 'practice coding'."
          )
      })
    )
    .min(5)
    .max(14)
    .describe(
      "Create a realistic day-wise interview preparation plan based on the candidate's skill gaps, target role and available profile information. Arrange the plan in a logical sequence: fundamentals first, role-specific concepts next, project and coding preparation after that and mock interviews and revision at the end. Keep the workload achievable for one day."
    ),

  title: z
    .string()
    .describe(
      "Return a concise professional title for the target position based on the job description, such as 'Frontend React Developer', 'Full-Stack MERN Developer' or 'Software Engineering Intern'. Do not include company names, unnecessary punctuation or promotional wording."
    )
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {


    const prompt = `You are a senior technical recruiter, engineering interviewer and career coach.

Analyze the candidate's resume, self-description and the provided job description.

Generate a personalized interview preparation report that is realistic, evidence-based and suitable for the candidate's actual experience level.

Rules:
1. Use only information available in the resume, self-description and job description.
2. Do not invent companies, projects, technologies, achievements or years of experience.
3. Prioritize skills and responsibilities explicitly required by the job description.
4. Personalize technical and behavioral questions using the candidate's projects and listed skills.
5. Keep answers clear, practical and suitable for speaking during an interview.
6. Identify genuine skill gaps without unnecessarily criticizing the candidate.
7. Arrange technical questions from basic to moderately advanced.
8. Use practical examples, trade-offs and project connections in technical answers.
9. Use the STAR structure for behavioral answers.
10. Create an achievable preparation plan with specific daily actions.
11. Return only valid structured data matching the provided JSON schema.:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`
  const jsonSchema = z.toJSONSchema(interviewReportSchema, {
        target: "draft-07"
    })
       delete jsonSchema.$schema

    const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: jsonSchema ,
        }
    })

    return JSON.parse(response.text)


}



async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch()
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" })

    const pdfBuffer = await page.pdf({
        format: "A4", margin: {
            top: "20mm",
            bottom: "20mm",
            left: "15mm",
            right: "15mm"
        }
    })

    await browser.close()

    return pdfBuffer
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `
You are a professional resume writer, technical recruiter, and ATS optimization specialist.

Generate a tailored resume for a candidate using the following information:

Resume:
${resume}

Self Description:
${selfDescription}

Job Description:
${jobDescription}

Your task is to analyze the candidate's resume, self-description, and the target job description, then create a professional resume tailored specifically for the role.

Return the response as a valid JSON object with exactly one field named "html".

Required response format:

{
  "html": "<!DOCTYPE html><html>...</html>"
}

The "html" field must contain the complete, self-contained HTML content of the resume. The HTML should be ready to convert into a PDF using Puppeteer or any other HTML-to-PDF library.

CONTENT REQUIREMENTS:

1. Tailor the resume specifically to the provided job description.

2. Prioritize the candidate's skills, projects, education, experience, achievements, and responsibilities that are most relevant to the target role.

3. Naturally include important keywords from the job description only when they accurately match the candidate's provided information.

4. Do not invent or assume any:
   - Companies
   - Employment experience
   - Internships
   - Projects
   - Skills
   - Technologies
   - Certifications
   - Achievements
   - Responsibilities
   - Metrics
   - Dates
   - Links
   - Contact information

5. Improve the wording of the existing content without changing its factual meaning.

6. The resume must sound naturally written by a real person. Avoid robotic, repetitive, exaggerated, generic, or AI-like wording.

7. Avoid generic phrases such as:
   - Results-driven professional
   - Highly motivated individual
   - Dynamic team player
   - Proven track record
   - Passionate technology enthusiast
   - Leveraged cutting-edge technologies

8. Use concise and action-oriented bullet points.

9. Start project and experience bullet points with strong action verbs such as:
   - Built
   - Developed
   - Implemented
   - Designed
   - Integrated
   - Created
   - Improved
   - Automated
   - Optimized
   - Collaborated

10. Do not add fake percentages, performance improvements, user counts, revenue figures, or other numerical claims.

11. Reflect the candidate's actual experience level. Do not describe a fresher or student as a senior or highly experienced professional.

12. Emphasize relevant projects and practical technical work when professional experience is limited.

RESUME STRUCTURE:

Include only sections supported by the candidate's information.

Use the following preferred order:

1. Header
2. Professional Summary
3. Technical Skills
4. Experience or Internship Experience
5. Projects
6. Education
7. Certifications
8. Achievements or Leadership
9. Additional Information

Do not include empty sections.

HEADER REQUIREMENTS:

Include available information such as:

- Full name
- Professional title
- Email
- Phone number
- Location
- LinkedIn
- GitHub
- Portfolio

Do not invent missing details.

Make available links clickable using standard anchor tags.

PROFESSIONAL SUMMARY:

Create a concise professional summary of approximately 2 to 4 lines.

The summary should:

- Match the target job role
- Mention the candidate's strongest relevant skills
- Mention relevant projects, experience, or education
- Reflect the candidate's actual level
- Avoid first-person terms such as "I" or "my"
- Avoid exaggerated claims

For a fresher, focus on technical skills, academic background, projects, practical development experience, and suitability for the role.

TECHNICAL SKILLS:

Group skills into clear categories when possible, such as:

- Programming Languages
- Frontend
- Backend
- Databases
- Cloud and DevOps
- Tools and Platforms
- Core Concepts

Only include skills found in the provided candidate information.

Do not use:

- Skill bars
- Percentages
- Star ratings
- Charts
- Graphical indicators

EXPERIENCE REQUIREMENTS:

For every real experience or internship, include:

- Role title
- Organization
- Location, if available
- Dates, if available
- 2 to 5 concise bullet points

Focus on:

- Responsibilities
- Technologies used
- Problems solved
- Systems or features built
- Collaboration
- Relevant outcomes

Do not convert academic projects into professional work experience.

PROJECT REQUIREMENTS:

For every selected project, include:

- Project name
- Relevant technology stack
- Live demo link, if provided
- GitHub link, if provided
- 2 to 4 concise bullet points

Each project description should clearly communicate:

- What was built
- The purpose of the project
- Important features
- Technologies used
- The candidate's contribution
- Relevant technical challenges solved

Prioritize projects that best match the job description.

EDUCATION REQUIREMENTS:

Include only available information such as:

- Degree
- Specialization
- Institution
- Graduation year or expected graduation year
- CGPA or percentage, only when provided

ATS REQUIREMENTS:

The resume must be ATS-friendly.

Follow these rules:

- Use a single-column layout
- Use semantic HTML
- Use clear and conventional section headings
- Keep important information as normal selectable text
- Avoid tables for the main page layout
- Avoid multiple columns
- Avoid text boxes
- Avoid icons as replacements for text labels
- Avoid images containing important information
- Avoid charts or graphical skill indicators
- Avoid hidden text
- Avoid keyword stuffing
- Avoid uncommon section names
- Avoid essential information in page headers or footers

Use common headings such as:

- Professional Summary
- Technical Skills
- Experience
- Projects
- Education
- Certifications
- Achievements

HTML REQUIREMENTS:

Generate complete and valid HTML containing:

- <!DOCTYPE html>
- <html>
- <head>
- <meta charset="UTF-8">
- <meta name="viewport" content="width=device-width, initial-scale=1.0">
- <title>
- Embedded CSS inside a <style> tag
- <body>

Do not use:

- External stylesheets
- External JavaScript
- CDN libraries
- External font imports
- Scripts
- Forms
- Canvas
- SVG icons
- Background images
- Interactive elements
- Images unless they are explicitly provided and necessary

Use a reliable system font stack such as:

font-family: Arial, Helvetica, sans-serif;

DESIGN REQUIREMENTS:

The resume design should be simple, clean, modern, and professional.

Use:

- White or near-white page background
- Dark readable text
- One restrained accent color
- Clear section hierarchy
- Consistent spacing
- Thin borders where useful
- Compact bullet points
- Balanced margins
- Professional typography

The design should remain readable when printed in black and white.

Avoid:

- Bright colors
- Gradients
- Heavy shadows
- Glassmorphism
- Decorative backgrounds
- Oversized headings
- Excessive borders
- Complex visual layouts

PDF REQUIREMENTS:

The resume should ideally fit on one page for freshers or candidates with limited experience.

It may extend to two pages only when enough relevant information is available.

Include print-friendly styling such as:

@page {
  size: A4;
  margin: 12mm 14mm;
}

@media print {
  body {
    margin: 0;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  .section,
  .project,
  .experience-item,
  .education-item {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}

Recommended font sizing:

- Candidate name: 22px to 28px
- Section headings: 12px to 15px
- Body text: 9.5px to 11px
- Line height: 1.35 to 1.5

Do not make text excessively small just to force the resume onto one page.

OUTPUT RULES:

1. Return only valid JSON.

2. The JSON object must contain exactly one top-level field named "html".

3. Do not include markdown.

4. Do not include code fences.

5. Do not include explanations, notes, or introductory text.

6. Do not return any content outside the JSON object.

7. Escape the HTML correctly so the response can be parsed using JSON.parse().

8. Ensure the final HTML is complete, valid, self-contained, ATS-friendly, and ready for PDF conversion.
`
const resumeJsonSchema = z.toJSONSchema(
  resumePdfSchema,
  {
    target: "draft-07"
  }
)

delete resumeJsonSchema.$schema

const response = await ai.models.generateContent({
  model: "gemini-3.1-flash-lite",
  contents: prompt,
  config: {
    responseMimeType: "application/json",
    responseJsonSchema: resumeJsonSchema
  }
})

    const jsonContent = JSON.parse(response.text)

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html)

    return pdfBuffer

}

module.exports = { generateInterviewReport ,generateResumePdf}