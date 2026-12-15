# Development workflow and deployment

## Git workflow
Development progressed from initial backend setup to atomic lifecycle rules, validation, REST controllers, tests, frontend foundation, dashboard, inventory, forms, details, activity and route splitting. The backend and frontend development branches were preserved and the frontend branch was fast-forwarded into main. The initial GitHub upload contained 13 commits and three branches. The repository was initially private pending review.

## Code0 development activities

### Activity 1 - Backend architecture analysis

**Objective:** Review the initial backend architecture and identify improvements before expanding the application.

**Code0 assistance:** Architecture analysis and review of the backend structure.

**Independent verification:** Dependency versions, source files and architectural recommendations were checked separately.

**Outcome:** Architecture findings informed subsequent backend development decisions.

**Evidence:**
- [Architecture review prompt](../screenshots/02_Code0_Evidence/12A_Code0_Architecture_Review_Prompt.png)
- [Architecture review results](../screenshots/02_Code0_Evidence/12C_Code0_Architecture_Review_Results.png)

### Activity 2 - CRUD implementation planning and refinement

**Objective:** Plan asset CRUD operations, lifecycle transitions, validation, error handling and automated testing.

**Code0 assistance:** Generated and refined a structured backend implementation plan with technical safeguards and human approval checkpoints.

**Independent verification:** Lifecycle rules, concurrency protection, database isolation and Git changes were checked during implementation.

**Outcome:** The reviewed plan guided backend development. Planning evidence does not establish that Code0 independently implemented every feature.

**Evidence:**
- [CRUD development prompt](../screenshots/02_Code0_Evidence/13A_Code0_CRUD_Development_Prompt.png)
- [Final safeguards and approval readiness](../screenshots/02_Code0_Evidence/13H_Code0_Final_Safeguards_and_Approval_Ready.png)

### Activity 3 - Backend quality and readiness review

**Objective:** Assess backend correctness, architectural quality and readiness for frontend integration.

**Code0 assistance:** Backend architectural findings and readiness assessment.

**Independent verification:** Source inspection, API checks, automated regression testing and Git verification.

**Outcome:** Backend quality findings were reviewed independently. The final application recorded 123 passing backend tests after subsequent development.

**Evidence:**
- [Backend architectural findings](../screenshots/02_Code0_Evidence/AssetVault_Code0_Backend_Architectural_Review_Findings.png)
- [Backend readiness assessment](../screenshots/02_Code0_Evidence/AssetVault_Code0_Final_Backend_Readiness_Assessment.png)

### Responsible AI usage

Code0 was used as a development assistant rather than an unchecked implementation authority. Terminal permissions and Git changes were reviewed. An unintended implementation attempt during a review session was stopped, followed by Git verification.

Subsequent manual development and other AI assistance are not attributed to Code0. Canceled tasks are not represented as completed implementations.


## Debugging record
- Windows PowerShell npm script restriction: used npm.cmd; resolved Node PATH in terminal.
- MongoDB connection timeout: checked Atlas network access and restarted backend; connectivity recovered.
- Production preview CORS: configured comma-separated allowed origins and verified both local origins.
- Large frontend bundle: introduced route-based splitting; production build completed without the earlier chunk warning.
- Credential exposure in local evidence: rotated database password, updated local environment and verified existing data. Exclude all earlier credential-bearing screenshots from public material.

## Deployment and submission
Local development and local production-build preview were verified. A hosted deployment has not been verified and is not explicitly mandatory in the assessment email. A public GitHub source repository is mandatory. Before making it public, review all tracked files, branches, history and selected screenshots for secrets or personal data. The existing checks are not an exhaustive secret scan. Keep real environment files ignored and use placeholders in examples.

Do not expose the writable API publicly without appropriate authentication, authorization and deployment safeguards. CORS is not access control. For future hosting, configure environment variables through the host, restrict database user privileges and network access, configure HTTPS, set the frontend API base URL and backend allowed origins, and configure SPA routing fallback. Use a dedicated test database for integration testing.

## Final checklist
- [x] Add safe demonstration screenshots and link them from README.
- [x] Complete 3–5 actual Code0 activity records and summarize them in README.
- [ ] Review all tracked content and history for secrets and private data.
- [ ] Make GitHub repository public and verify access while signed out.
- [ ] Submit public repository URL before the assessment deadline.


