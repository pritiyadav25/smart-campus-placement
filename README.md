# CampusOrbit

**AI-Based Smart Campus Placement & Career Readiness System** (college project)

A React front end for campus recruitment with three role-based workspaces: Student, Recruiter and Placement Officer.

> **Current scope:** front end only. All data is fictional and kept in the browser's `localStorage`. The "AI" features are transparent rule-based simulations, and sign-in is a demo shortcut, not real authentication.

## Run it

Needs Node.js 20.19 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the placement logic
npm run build    # production build in dist/
```

Register as a student, recruiter or placement officer, or open a demo account from the sign-in screen (no password needed).

Registered accounts live only in the browser. Passwords are stored as salted PBKDF2 hashes, but this is **not** real security without a server.

## Features

| Role | What you can do |
|---|---|
| Student | Profile and skills, resume analysis (PDF, DOCX, TXT), job matching with eligibility reasons, application tracking, skill gap report, weekly roadmap, adaptive mock tests, multi-turn mock interviews |
| Everyone | Editable profile with photo, registration and sign-in, password change, notifications, `Ctrl + K` quick search |
| Student extras | Resume builder with PDF printing, placement calendar, saved jobs, achievements |
| Recruiter | Publish jobs with eligibility rules, review applicants, shortlist, schedule interviews, record outcomes, edit the company profile |
| Placement officer | Placement analytics, student accounts, company approvals, drives and interview schedule, CSV export and print |

The interface includes light and dark themes, page transitions, animated counters and charts, a collapsible sidebar, responsive layouts and reduced-motion support.

## How the scores work

- **Eligibility:** CGPA, branch, backlog limit and required skills must all pass.
- **Match score:** required skills 70, preferred skills 20, academic fit 10.
- **Readiness:** self-rated level 40% and recent test average 60% (self-rating alone if there are no tests).
- **Interview rubric:** keyword coverage, length, reasoning phrases and sentence clarity. This is a placeholder for a real language model.

All scores are advisory and do not guarantee selection.

## Tech stack

React, React Router, Framer Motion, Recharts, Lucide icons, CSS3, Vite. `pdfjs-dist` and `mammoth` read resumes in the browser.

## Project structure

```
src/
  components/   reusable UI, animation, chart and layout components
  data/         demo data and question banks
  lib/          placement logic (eligibility, matching, scoring) and resume reading
  pages/        student, recruiter and admin screens
test/           unit tests
```

## Planned next phase

The project synopsis also describes a Java 17 / Spring Boot backend with Spring Security (JWT), Spring Data JPA, MySQL and a server-side LLM integration. None of that is implemented yet.
