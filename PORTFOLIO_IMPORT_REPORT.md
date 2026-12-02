# Portfolio Data Import & Normalization Report

- **Generated At**: 2026-12-02T16:02:29.142Z
- **Source Workspace Folder**: `portfolio-main/` (39 original files preserved untouched)
- **Total Normalized Projects**: 24 (17 live Vercel URLs, deduplicated from 20 JSON rows + 6 resume/HTML projects)
- **Total Verified Certifications**: 24 (18 original digital badge PNGs + 6 resume-verified credentials)
- **Total Skills**: 35
- **Experience Entries**: 3
- **Education Entries**: 3
- **Achievements**: 5

## Conflicts, Duplicates & Review Flags

- **[WARNING] Resume Discrepancy**: Charan_Kumar_Reddy_Resume_updated.pdf lists CGPA 7.50, whereas Charan_Kumar_Reddy_Resume.pdf lists CGPA 7.49 with semester scores (Sem 1: 8.35, Sem 2: 7.95, Sem 3: 6.95, Sem 4: 6.70). Using 7.50 from the updated resume as primary and noting 7.49 semester history in details.
- **[INFO] LinkedIn URL Format**: Resume PDF prints linkedin.com/in/charan-kumar-reddy-kondavaripalli, while existing index.html links to https://www.linkedin.com/in/charan-kumar-reddy-kondavaripalli-a824a0336/. Using the full direct profile URL from index.html.
- **[INFO] Privacy Redaction**: Postal code (515001) and phone number (+91 94409 17281) present in the raw resume PDFs are redacted from default public display to protect personal privacy; only city/state (Anantapur, Andhra Pradesh, India) and professional email/social links are published by default.
- **[INFO] Duplicate Asset**: achivements (1).jpeg and achivements (2).jpeg are byte-identical (SHA-256 prefix 36f39ddd02d3). Deduplicated in public achievements gallery while preserving original files.
- **[WARNING] Duplicate Vercel Project**: Removed duplicate entry #6 "Capstone Model with Error Analysis (alternate)" (https://capstone-model-with-error-analysis-six.vercel.app) because it shares GitHub repository https://github.com/reddycharankumar513-dotcom/Capstone-model-with-error-analysis with #7 "Capstone Model with Error Analysis".
- **[WARNING] Duplicate / Conflicting Vercel Entry**: Excluded duplicate entry #9 "Aircraft Predictive Maintenance (38bt)" (aircraft-predictive-maintenance-using-machine-learning-38bt) whose github_url points to Aviation-Analytics-Dashboard rather than Aircraft-Predictive-Maintenance; kept canonical #10 "Aircraft Predictive Maintenance using ML".
- **[WARNING] Vercel Deployment Status**: Project "Hospital Management System" (frontend) has latest_production_status="ERROR" in vercel-projects.json. Marked as Deployment Error and suppressed live preview button while preserving GitHub link.

## Source File Inventory (`portfolio-main/`)

| Filename | Extension | Bytes | SHA-256 (12) |
| --- | --- | ---: | --- |
| `.gitignore` | `(none)` | 14 | `6fe16e5e5dad` |
| `81ff5e6a-d198-4f4d-b651-6603a79a177a.png` | `.png` | 1972021 | `9e4b389e2b6d` |
| `achivements (1).jpeg` | `.jpeg` | 190818 | `36f39ddd02d3` |
| `achivements (2).jpeg` | `.jpeg` | 190818 | `36f39ddd02d3` |
| `achivements (3).jpeg` | `.jpeg` | 184729 | `1a070b91e671` |
| `c-advanced.png` | `.png` | 39668 | `ea5a46bc09bb` |
| `c-essentials-1.1.png` | `.png` | 39635 | `a00d09a8d0f3` |
| `c-essentials-1.png` | `.png` | 41222 | `80807f2485c3` |
| `c-essentials-2.png` | `.png` | 40201 | `f82f2a0b9fc0` |
| `Charan_Kumar_Reddy_Portfolio_All_In_One.zip` | `.zip` | 441871 | `a2714dc2c73a` |
| `Charan_Kumar_Reddy_Resume_updated.pdf` | `.pdf` | 67268 | `9d373af39089` |
| `Charan_Kumar_Reddy_Resume.pdf` | `.pdf` | 67535 | `8d639726e38e` |
| `charan_portfolio_complete.html` | `.html` | 52193 | `2f88e1e39a61` |
| `charan-portfolio-all-in-one.html` | `.html` | 52193 | `2f88e1e39a61` |
| `create-your-first-gemini-enterprise-application.png` | `.png` | 37882 | `f637e5daab7a` |
| `crud-operations-in-mongodb.1.png` | `.png` | 52822 | `1db69eec365f` |
| `ethical-hacker.png` | `.png` | 38335 | `6b0c5c30bb3d` |
| `excel-essentials-for-data-analytics.png` | `.png` | 175353 | `eb27f0caaeb1` |
| `from-relational-model-sql-to-mongodbs-document-mode.1.png` | `.png` | 25725 | `139a9c812db3` |
| `getting-started-with-artificial-intelligence.png` | `.png` | 35312 | `225249ad9182` |
| `google-agile-essentials.1.png` | `.png` | 64028 | `d2550ee1d247` |
| `google-ai-essentials-v1.png` | `.png` | 44441 | `ef333eaf5e0f` |
| `google-ai-professional-certificate.png` | `.png` | 58293 | `60127c6e97c3` |
| `index.html` | `.html` | 52193 | `2f88e1e39a61` |
| `introduction-to-cybersecurity.png` | `.png` | 43316 | `423538e536f0` |
| `introduction-to-red-hat-openshift-applications-do10.1.png` | `.png` | 36111 | `2e8599cef3bf` |
| `microsoft-certified-power-platform-fundamentals.png` | `.png` | 38718 | `2ce198a0b3ae` |
| `profile.jpg` | `.jpg` | 94407 | `c6794b6b5bf5` |
| `project-bus-booking.png` | `.png` | 19402 | `53d984468e58` |
| `project-medical-chatboard.png` | `.png` | 19270 | `e0b7a06fe17f` |
| `project-online-quiz.png` | `.png` | 17458 | `b925f545be7d` |
| `project-performance-tracker.png` | `.png` | 19496 | `edc9e139cd35` |
| `project-portfolio.png` | `.png` | 18812 | `932f8a5dc2cc` |
| `project-thunder-thursday.png` | `.png` | 18197 | `f2015ae5812f` |
| `python-essentials-1.1.png` | `.png` | 37055 | `f27274368667` |
| `red-hat-system-administration-ii-rh134-rha-ver-9-3.png` | `.png` | 39906 | `a03901b013aa` |
| `script.js` | `.js` | 2870 | `36104485ec7a` |
| `styles.css` | `.css` | 12069 | `0be49920af44` |
| `vercel-projects.json` | `.json` | 8919 | `b2c4ba701257` |
