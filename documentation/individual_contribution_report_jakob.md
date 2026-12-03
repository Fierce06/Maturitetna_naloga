
# Individual Technical Contribution Report

A detailed record of an individual's technical contributions to the project.

## 1. Contributor Information

| Field | Details |
|---|---|
| Contributor Name | Jakob Bornšek |
| Project Name | Maturitetna naloga |
| Role | Backend Developer, part Frontend |
| Contribution Period | [Start Date – End Date] |
| Technologies Used | Node.js, Javascript, HTML, SQL |

---

## 2. Contribution Overview

[Describe the contributor's overall responsibilities and contributions.]

### Summary

- **Files Created:** 28
- **Files Modified:** 47
- **Features Implemented:** 9

---

## 3. Scripts and Files Created

| File Name | File Path | Description |
|---|---|---|
| .gitignore | .gitignore | Defines files and folders Git should ignore. |
| requireAuth.js | middleware/requireAuth.js | Middleware that protects routes requiring an authenticated user. |
| db.js | model/db.js | Creates and exports a MySQL connection pool using environment configuration. |
| dbAiUsage.js | model/dbAiUsage.js | Tracks AI token usage and monthly usage limits. |
| dbExams.js | model/dbExams.js | Database operations for creating and retrieving exams. |
| dbFriends.js | model/dbFriends.js | Database operations for friend relationships and friend requests. |
| dbSubjects.js | model/dbSubjects.js | Database operations for subjects. |
| dbUsers.js | model/dbUsers.js | Database operations for user accounts and authentication. |
| package.json | package.json | Defines project metadata, scripts, and Node.js dependencies. |
| package-lock.json | package-lock.json | Locks the installed Node.js dependency versions. |
| friends.html | public/friends.html | Friends page interface. |
| calendar.js | public/js/calendar.js | Renders and navigates the calendar and upcoming exams. |
| errorHandler.js | public/js/errorHandler.js | Displays reusable error messages in a modal. |
| exam.js | public/js/exam.js | Handles exam creation and page interactions. |
| friends.js | public/js/friends.js | Handles friend search and friend-management interactions. |
| main.js | public/js/main.js | Handles dashboard page interactions and data display. |
| subjects.js | public/js/subjects.js | Handles subject listing and subject-management interactions. |
| reset_password.html | public/reset_password.html | Password reset page. |
| subscription.html | public/subscription.html | Subscription information and management page. |
| verification.html | public/verification.html | Email verification page. |
| exams.js | routes/exams.js | API routes for exam operations. |
| friends.js | routes/friends.js | API routes for friend operations. |
| subjects.js | routes/subjects.js | API routes for subject operations. |
| midnight.js | server/midnight.js | Scheduled cleanup and maintenance processes. |
| emailServices.js | services/emailServices.js | Email delivery helpers for verification and account-related messages. |
| uploadFiles.js | middleware/uploadFiles.js | Middleware for handling file uploads. |
| dbFiles.js | model/dbFiles.js | Database operations for file management. |
| files.js | routes/files.js | API routes for file operations. |

### Detailed File Descriptions

#### `.gitignore`

- **Location:** `.gitignore`
- **Purpose:** Prevents local, sensitive, or generated files from being included in Git commits.
- **Implementation:** Lists ignored paths such as `node_modules/`, `.env`, and `uploads/`.
- **Dependencies:** Git; applies to the whole repository.
- **Status:** In use.

#### `middleware/requireAuth.js`

- **Location:** `middleware/requireAuth.js`
- **Purpose:** Restricts protected Express routes to authenticated users.
- **Implementation:** Checks `req.session.userId`; redirects to `/login` when absent and calls `next()` when present.
- **Dependencies:** Express request/response middleware and the session configuration in `app.js`.
- **Status:** In use by authenticated routes.

#### `model/db.js`

- **Location:** `model/db.js`
- **Purpose:** Provides a shared connection pool for application database operations.
- **Implementation:** Creates a `mysql2/promise` pool using `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`; tests a connection during startup and exports the pool.
- **Dependencies:** `mysql2/promise` and environment configuration.
- **Status:** In use by database model modules.

#### `model/dbAiUsage.js`

- **Location:** `model/dbAiUsage.js`
- **Purpose:** Stores and retrieves subscription-plan and AI token-usage information.
- **Implementation:** Exposes `getUserPlan()`, `updateUserPlan()`, `monthlyTokensLeft()`, and `resetMonthlyUsage()` for plan lookup/update, remaining monthly tokens, and usage reset.
- **Dependencies:** `model/db.js`; `subscription` and `token_use` database tables; AI routes and scheduled maintenance.
- **Status:** In use by usage-limit and maintenance flows.

#### `model/dbExams.js`

- **Location:** `model/dbExams.js`
- **Purpose:** Encapsulates SQL persistence for exam records.
- **Implementation:** Provides parameterized queries to list, insert, update, and delete exams; returns created or updated records after database writes.
- **Dependencies:** `model/db.js`, the exams table, and `routes/exams.js`.
- **Status:** In use by the exams API.

#### `model/dbFriends.js`

- **Location:** `model/dbFriends.js`
- **Purpose:** Encapsulates persistence for user-to-user friend/follow relationships.
- **Implementation:** Exposes `addFriend()`, `getAllFriends()`, `searchByUsername()`, `removeFriend()`, `getFollowers()`, and `removeFollower()` using parameterized SQL queries.
- **Dependencies:** `model/db.js`, `users` and `friends` tables, and `routes/friends.js`.
- **Status:** In use by the friends API.

#### `model/dbSubjects.js`

- **Location:** `model/dbSubjects.js`
- **Purpose:** Encapsulates database operations for user subjects.
- **Implementation:** Supports listing subjects (including note counts), creating and editing subjects, fetching a subject by ID, and retrieving subject IDs; user-scoped reads/edits use the user's ID.
- **Dependencies:** `model/db.js`, subject/note database tables, and `routes/subjects.js`.
- **Status:** In use by subject and exam features.

#### `model/dbUsers.js`

- **Location:** `model/dbUsers.js`
- **Purpose:** Provides database operations for user accounts and authentication-related records.
- **Implementation:** Handles account creation/lookups, failed-login tracking, password and username changes, token usage, email verification, and password-reset tokens. `verifyUser()` uses a transaction to create the verified account and initialize related usage/subscription data; cleanup methods remove expired verification/reset tokens.
- **Dependencies:** `model/db.js`, user/authentication tables, and `routes/auth.js`.
- **Status:** In use by authentication and account-management flows.

#### `package.json`

- **Location:** `package.json`
- **Purpose:** Defines Node.js project metadata, dependencies, and npm scripts.
- **Implementation:** Declares the CommonJS project and runtime packages, including Express, MySQL, bcrypt, dotenv, session/rate-limit support, `node-cron`, and Resend. Its current `test` script is a placeholder rather than a configured test suite.
- **Dependencies:** npm and Node.js; dependency versions are resolved in `package-lock.json`.
- **Status:** In use for project setup and dependency installation.

#### `package-lock.json`

- **Location:** `package-lock.json`
- **Purpose:** Makes npm dependency installation reproducible.
- **Implementation:** Records resolved package versions, dependency relationships, registry locations, and integrity hashes (lockfile version 3). It is generated and normally maintained by npm, not edited manually.
- **Dependencies:** `package.json` and npm.
- **Status:** In use; regenerate/update through npm when dependencies change.

#### `public/friends.html`

- **Location:** `public/friends.html`
- **Purpose:** Provides the friends and quiz-battle page interface.
- **Implementation:** Defines friend/follower lists, search and management dialogs, online indicators, battle history/challenge dialogs, calendar, and upcoming exams. Loads the required page scripts and shared navigation/error UI.
- **Dependencies:** `public/js/friends.js`, `public/js/calendar.js`, `public/js/errorHandler.js`, `public/js/user.js`, `public/js/mobile-nav.js`, jQuery, Bootstrap Icons, and Tailwind browser CDN.
- **Status:** In use as the friends page.

#### `public/js/calendar.js`

- **Location:** `public/js/calendar.js`
- **Purpose:** Renders the monthly calendar and exam indicators on pages that include the calendar markup.
- **Implementation:** Builds the month grid, supports previous/next month navigation and date selection, fetches exams from `/api/exams/`, and displays upcoming exams and marked dates.
- **Dependencies:** jQuery, `/api/exams/`, expected calendar DOM elements, and `showErrorModal()` from `errorHandler.js`.
- **Status:** Shared by pages that display the calendar.

#### `public/js/errorHandler.js`

- **Location:** `public/js/errorHandler.js`
- **Purpose:** Provides reusable modal-based error feedback.
- **Implementation:** Defines `showErrorModal()` and `hideErrorModal()`, handles close/OK buttons, backdrop clicks, Escape key, and global jQuery AJAX errors.
- **Dependencies:** jQuery and the expected error-modal elements in each page that uses it.
- **Status:** Shared by pages with API interactions.

#### `public/js/exam.js`

- **Location:** `public/js/exam.js`
- **Purpose:** Implements client-side exam management for the exams page.
- **Implementation:** Loads subjects and exams, submits exam creation/edit requests, deletes exams with confirmation, and updates the page display based on API responses.
- **Dependencies:** jQuery, `/api/subjects/subjectIds`, `/api/exams/`, exam-page DOM elements, and the shared error handler.
- **Status:** In use by the exams page.

#### `public/js/friends.js`

- **Location:** `public/js/friends.js`
- **Purpose:** Implements friend/follower management, presence indicators, and quiz-battle interactions in the browser.
- **Implementation:** Searches/adds/removes friends, loads followers and battle history, polls for incoming battle requests, and supports challenge/accept/decline flows.
- **Dependencies:** jQuery, `/api/friends/*`, `/api/quiz/`, `/api/battles/*`, friends-page DOM elements, and `errorHandler.js`.
- **Status:** In use by the friends page.

#### `public/js/main.js`

- **Location:** `public/js/main.js`
- **Purpose:** Populates dashboard sections with personalized project data.
- **Implementation:** Fetches and renders subjects, quizzes, and friends; limits the displayed collections and builds links to relevant pages. Includes `escapeHtml()` for safely inserting text into generated cards.
- **Dependencies:** jQuery, subject/quiz/friend APIs, and dashboard DOM elements such as `studySubjectsList`.
- **Status:** In use by the dashboard.

#### `public/js/subjects.js`

- **Location:** `public/js/subjects.js`
- **Purpose:** Implements subject listing and subject creation/editing interactions.
- **Implementation:** Loads and renders subjects, controls the subject modal and color/icon selection, and submits subject data to `/api/subjects/`.
- **Dependencies:** jQuery, `/api/subjects/`, subject-page DOM elements, and the shared error modal.
- **Status:** In use by the subjects page.

#### `public/reset_password.html`

- **Location:** `public/reset_password.html`
- **Purpose:** Allows a user with a valid reset token to set a new password.
- **Implementation:** Reads the token from the URL, checks that password entries match, posts JSON to `/api/auth/reset-password`, and redirects to login on success.
- **Dependencies:** Browser `fetch()`, jQuery, `/api/auth/reset-password`, and the password-reset route in `routes/auth.js`.
- **Status:** In use for password recovery. The page's title/description metadata still refers to email verification and could be corrected separately.

#### `public/subscription.html`

- **Location:** `public/subscription.html`
- **Purpose:** Presents the available Free, Pro, Max, and Ultra subscription tiers and their stated token allowances.
- **Implementation:** Renders plan cards and shared application navigation. The plan buttons are presentation-only in this file; this page does not itself implement checkout or plan changes.
- **Dependencies:** Shared page styling/navigation and subscription information maintained by the application.
- **Status:** Subscription information page; purchase interaction is not implemented here.

#### `public/verification.html`

- **Location:** `public/verification.html`
- **Purpose:** Communicates the status of an email-verification attempt.
- **Implementation:** Reads a token from the query string, calls `/api/auth/verify-email`, and updates the status text and navigation actions according to the response.
- **Dependencies:** Browser `fetch()`, `/api/auth/verify-email`, and the verification handler in `routes/auth.js`.
- **Status:** In use for email verification.

#### `routes/exams.js`

- **Location:** `routes/exams.js`
- **Purpose:** Exposes the HTTP API for exam operations.
- **Implementation:** Defines authenticated endpoints for listing, creating, updating, and deleting exam records; delegates SQL work to `model/dbExams.js` and returns JSON responses.
- **Dependencies:** Express, `middleware/requireAuth.js`, `model/dbExams.js`, and `app.js` route registration.
- **Status:** In use by exam pages. Update/delete handlers identify records by exam ID; verify ownership enforcement if these endpoints are extended.

#### `routes/friends.js`

- **Location:** `routes/friends.js`
- **Purpose:** Exposes authenticated API endpoints for friend relationships and online presence.
- **Implementation:** Handles friend/follower listing, username search, relationship changes, and presence heartbeat/leave actions. Presence is kept in the in-memory `global.onlineUsers` set.
- **Dependencies:** Express, `middleware/requireAuth.js`, `model/dbFriends.js`, `global.onlineUsers` initialized by `app.js`, and `public/js/friends.js`.
- **Status:** In use by the friends feature; in-memory presence resets when the server restarts.

#### `routes/subjects.js`

- **Location:** `routes/subjects.js`
- **Purpose:** Exposes authenticated API endpoints for subject data.
- **Implementation:** Provides endpoints to list subjects/IDs, fetch a subject, create one, and patch one; delegates persistence to `model/dbSubjects.js` and returns JSON results.
- **Dependencies:** Express, `middleware/requireAuth.js`, `model/dbSubjects.js`, and `app.js` route registration.
- **Status:** In use by subject, notebook, and exam features.

#### `server/midnight.js`

- **Location:** `server/midnight.js`
- **Purpose:** Groups scheduled database maintenance operations and handles their failures.
- **Implementation:** Runs monthly AI-usage reset, expired unverified-user cleanup, and expired password-reset-token cleanup. The usage reset is limited to the first day of the month; `app.js` schedules the task daily at midnight in `Europe/Ljubljana`.
- **Dependencies:** `model/dbAiUsage.js`, `model/dbUsers.js`, `node-cron` scheduling configured in `app.js`, and the corresponding database tables.
- **Status:** In use as a scheduled server maintenance task.

#### `services/emailServices.js`

- **Location:** `services/emailServices.js`
- **Purpose:** Sends account verification and password-reset emails.
- **Implementation:** Exports `sendVerificationEmail()` and `resetPasswordEmail()`; supports `EMAIL_MODE` values `disabled`, `console`, and `resend`. Resend mode uses `RESEND_API_KEY` and `EMAIL_FROM`; links use `APP_BASE_URL` or a localhost default and contain time-limited tokens.
- **Dependencies:** Resend integration, environment configuration, and `routes/auth.js` verification/reset flows.
- **Status:** In use by authentication flows; delivery depends on the selected email mode and its configuration.

### `middleware/uploadFiles.js`

- **Location:** `middleware/uploadFiles.js`
- **Purpose:** Handles file uploads for the application.
- **Implementation:** Uses `multer` to process multipart/form-data requests, storing files in the `uploads/` directory with unique filenames. Validates file types and sizes.
- **Dependencies:** `multer`, Express, and the file upload routes in `routes/files.js`.
- **Status:** In use by the file upload feature.

---

## 4. Existing Files Modified

| File Name | File Path | Modification Type | Description |
|---|---|---|---|
| .env.example | .env.example | Extended | Documented configuration for database/session settings, AI integration, and email delivery. |
| openrouter.js | ai/openrouter.js | Extended | Added AI quiz generation and later note-connection generation with usage tracking. |
| app.js | app.js | Modified | Integrated routes, session/authentication middleware, protected pages, rate limits, online presence, and scheduled maintenance. |
| database.sql | database.sql | Extended | Added schema changes for quizzes, friends/battles, note connections, subscriptions/token usage, verification, and password resets. |
| dbFriends.js | model/dbFriends.js | Extended (also listed above as created) | Added and extended persistence operations for friend relationships, username search, and follower management. |
| dbNotebook.js | model/dbNotebook.js | Modified | Added user-scoped note operations and persistence/retrieval for note connections. |
| dbQuizzes.js | model/dbQuizzes.js | Modified | Extended quiz/question persistence with editing, attempts/results, and battle-related data. |
| dbSubjects.js | model/dbSubjects.js | Extended (also listed above as created) | Extended subject queries, including user-scoped retrieval and subject/note data used by other features. |
| dbUsers.js | model/dbUsers.js | Extended (also listed above as created) | Added account security, failed-login tracking, verification/reset tokens, usage and subscription setup, and cleanup operations. |
| package.json | package.json | Extended (also listed above as created) | Added dependencies needed for rate limiting, scheduled jobs, and email delivery. |
| package-lock.json | package-lock.json | Extended (also listed above as created) | Updated the generated dependency lock data to match package changes. |
| calendar.html | public/calendar.html | Modified (historical; later removed) | Updated the standalone calendar page during calendar and subject-management work; this historical file is no longer in the current tree. |
| exam.html | public/exam.html | Modified | Updated exam creation/list markup and integrated the calendar and upcoming-exam UI. |
| friends.html | public/friends.html | Extended (also listed above as created) | Expanded the page for friend/follower management, online status, battle challenges/history, and calendar content. |
| index.html | public/index.html | Modified | Added and refined dashboard sections for subjects, quizzes, friends, and upcoming exams. |
| auth.js | public/js/auth.js | Modified | Implemented browser-side login/registration requests and later added terms and password-reset request handling. |
| calendar.js | public/js/calendar.js | Extended (also listed above as created) | Added exam fetching, upcoming-exam rendering, and calendar date indicators alongside month navigation. |
| exam.js | public/js/exam.js | Extended (also listed above as created) | Added client-side loading and create/edit/delete flows for exams. |
| friends.js | public/js/friends.js | Extended (also listed above as created) | Added friend/follower actions, presence updates, battle requests, responses, and history interactions. |
| knowledge.js | public/js/knowledge.js | Modified | Loaded note-connection data and rendered an interactive knowledge graph with node/link and navigation behavior. |
| main.js | public/js/main.js | Extended (also listed above as created) | Added/refined dashboard rendering for subjects, quizzes, and friends, with links to related pages. |
| notebook.js | public/js/notebook.js | Modified | Extended note editing/saving with AI quiz generation and note-connection generation. |
| practiceExams.js | public/js/practiceExams.js | Modified | Updated practice-quiz creation to select notes and submit generation options; dispatches a success event after creation. |
| settings.js | public/js/settings.js | Modified | Added token-usage/username display and account controls for password changes and account deletion. |
| study.js | public/js/study.js | Modified | Refined quiz loading/study flows and added history, edit/delete, and battle/result interactions. |
| subjectInfo.js | public/js/subjectInfo.js | Modified | Added/refined subject-detail data loading, related content, and editing interactions. |
| subjects.js | public/js/subjects.js | Extended (also listed above as created) | Added/refined subject rendering and create/edit dialogs, then linked subject cards to detail pages. |
| knowledge.html | public/knowledge.html | Modified | Added/refined the knowledge-graph page, graph canvas, status display, and shared navigation. |
| login.html | public/login.html | Modified | Updated login markup and later added password-reset and shared navigation/UI changes. |
| notebook.html | public/notebook.html | Modified | Updated the notebook editor interface and added controls for quiz and note-connection generation. |
| settings.html | public/settings.html | Extended (also listed above as created) | Added subscription/usage information and account/password controls, including deletion confirmation UI. |
| signup.html | public/signup.html | Modified | Updated registration markup for email verification and added the terms-agreement input. |
| study.html | public/study.html | Modified | Expanded study markup for subject-based quiz selection, quiz history/management, and battle participation/results. |
| subject-info.html | public/subject-info.html | Extended (also listed above as created) | Added/refined subject details, related notes/exams, editing, and study/battle integration. |
| subjects.html | public/subjects.html | Extended (also listed above as created) | Added/refined subject cards and create/edit controls, with navigation to subject detail pages. |
| verification.html | public/verification.html | Extended (also listed above as created) | Added token verification flow and status messaging for the email-verification API response. |
| auth.js | routes/auth.js | Modified | Added authentication/account endpoints and extended registration verification, password reset/change, account deletion, and usage-related flows. |
| battles.js | routes/battles.js | Modified | Added authenticated API handling for quiz-battle requests, responses, questions, results, and history. |
| notebook.js | routes/notebook.js | Modified | Added authenticated note-connection generation, with note ownership and usage-limit checks. |
| profilePhoto.js | routes/profilePhoto.js | Modified | Added an authenticated endpoint to retrieve a user's profile image for social-page display. |
| quizzes.js | routes/quizzes.js | Modified | Added/refined quiz retrieval and AI generation, note-based quiz creation, history/results, and owner-checked editing/deletion. |
| subjects.js | routes/subjects.js | Extended (also listed above as created) | Added/refined authenticated subject list, ID, detail, create, and edit API operations. |
| midnight.js | server/midnight.js | Extended (also listed above as created) | Added scheduled monthly usage reset and cleanup for expired verification/reset records. |
| emailServices.js | services/emailServices.js | Extended (also listed above as created) | Added verification/reset email delivery options, including disabled, console, and Resend modes. |
| uploadFiles.js | middleware/uploadFiles.js | Extended (also listed above as created) | Added file-upload handling for multipart/form-data requests, including validation and storage. |
| dbFiles.js | model/dbFiles.js | Extended (also listed above as created) | Added database operations for file management, including storage and retrieval. |
| files.js | routes/files.js | Extended (also listed above as created) | Added authenticated API endpoints for file upload and retrieval, using `uploadFiles.js` middleware. |

### Detailed Modification Descriptions

#### Authentication and account management

Authentication work connected the browser forms to the account API and extended user persistence for safer account lifecycle handling. Registration and email verification were integrated with verification email delivery; password reset uses expiring tokens; account settings gained password and deletion controls. Related schema/configuration changes support verification, reset tokens, failed-login tracking, subscriptions, and monthly AI usage. Files involved include `routes/auth.js`, `model/dbUsers.js`, `public/js/auth.js`, `public/login.html`, `public/signup.html`, `public/verification.html`, `public/settings.html`, `public/js/settings.js`, `services/emailServices.js`, `database.sql`, and `.env.example`.

#### AI study tools and notebook

AI integration was extended from quiz generation to note-connection generation. The routes check access/usage before requesting generation, models store and retrieve the associated data, and the notebook/knowledge pages expose and visualize those features. Practice and study flows were also updated to create quizzes from selected notes and show quiz history/results. Files involved include `ai/openrouter.js`, `routes/notebook.js`, `routes/quizzes.js`, `model/dbNotebook.js`, `model/dbQuizzes.js`, `public/notebook.html`, `public/js/notebook.js`, `public/knowledge.html`, `public/js/knowledge.js`, `public/js/practiceExams.js`, `public/study.html`, `public/js/study.js`, and `database.sql`.

#### Friends and quiz battles

The social feature was integrated across database operations, authenticated APIs, page UI, and client-side requests. Work included friend/follower search and management, online presence, battle request/response flows, quiz participation, and battle history/results. Files involved include `model/dbFriends.js`, `model/dbQuizzes.js`, `routes/friends.js`, `routes/battles.js`, `public/friends.html`, `public/js/friends.js`, `public/study.html`, `public/js/study.js`, `public/subject-info.html`, `public/js/subjectInfo.js`, `app.js`, and `database.sql`.

#### Subjects, exams, and dashboard

Subject and exam work connected user-scoped database operations to authenticated APIs and browser forms. Calendar and dashboard changes display upcoming exams and link users to subjects, quizzes, and friends. Files involved include `model/dbSubjects.js`, `routes/subjects.js`, `routes/exams.js`, `public/subjects.html`, `public/js/subjects.js`, `public/subject-info.html`, `public/js/subjectInfo.js`, `public/exam.html`, `public/js/exam.js`, `public/js/calendar.js`, `public/index.html`, `public/js/main.js`, and `database.sql`.

#### Application infrastructure and shared UI

Server integration added route registration, session-based access control, authentication rate limiting, in-memory online-user tracking, and scheduled maintenance. Shared UI changes updated page navigation, error handling, and profile-image retrieval. Dependency manifests and environment examples were maintained alongside these integrations. Files involved include `app.js`, `server/midnight.js`, `routes/profilePhoto.js`, `public/js/errorHandler.js`, `package.json`, `package-lock.json`, `.env.example`, and the affected HTML pages listed above.

#### Historical calendar page

`public/calendar.html` was updated during calendar work but was later removed from the current working tree. Its historical modification is included because it appears in MrJaki's authored Git history; it is not a current project file.

### File upload and management

The file upload and management feature was implemented to allow users to upload and manage their files within the application. This involved creating a new middleware `uploadFiles.js` to handle the file upload process, a new model `dbFiles.js` to manage file data in the database, and new routes `files.js` to expose the file upload and retrieval endpoints. The feature also included updates to the user interface to provide a way for users to interact with their uploaded files. Files involved include `middleware/uploadFiles.js`, `model/dbFiles.js`, `routes/files.js`, `public/js/files.js`, and `database.sql`.

---

## 5. Features Implemented

### Feature 1: Authentication and Account Security

- **Description:** Supports account registration, login/logout, email verification, password reset, and account security controls.
- **Implementation:** Added session-protected routes and authentication rate limits; user persistence includes verification/reset tokens and failed-login tracking. Email delivery supports disabled, console, and Resend modes. Password handling uses bcrypt, including migration support for older hashes.
- **Files Involved:**
  - `app.js`, `middleware/requireAuth.js`, `routes/auth.js`, `model/dbUsers.js`
  - `public/js/auth.js`, `public/login.html`, `public/signup.html`, `public/verification.html`, `public/reset_password.html`
  - `services/emailServices.js`, `database.sql`, `.env.example`
- **Dependencies:** Express sessions, MySQL, bcrypt, rate-limit middleware, and configured email delivery.
- **Status:** Implemented in the application; production email delivery requires valid configuration.

### Feature 2: Subject Management

- **Description:** Lets users create, view, edit, and organize their subjects.
- **Implementation:** Added user-scoped subject database operations and authenticated API routes. The browser UI supports subject cards, color/icon selection, and links to subject detail pages with related study information.
- **Files Involved:** `model/dbSubjects.js`, `routes/subjects.js`, `public/subjects.html`, `public/js/subjects.js`, `public/subject-info.html`, `public/js/subjectInfo.js`.
- **Dependencies:** Express authentication middleware, MySQL, and the subject-page browser scripts.
- **Status:** Implemented.

### Feature 3: Exam Management and Calendar

- **Description:** Allows users to manage exams and see upcoming exam dates across the application.
- **Implementation:** Added exam persistence and API operations for listing, creating, updating, and deleting exams. Calendar code fetches exam data, marks dates, supports month navigation, and renders upcoming exams on dashboard and related pages.
- **Files Involved:** `model/dbExams.js`, `routes/exams.js`, `public/exam.html`, `public/js/exam.js`, `public/js/calendar.js`, `public/index.html`, `public/subjects.html`, `database.sql`.
- **Dependencies:** MySQL, authenticated Express routes, and shared calendar markup/scripts.
- **Status:** Implemented.

### Feature 4: AI Quiz Generation and Study History

- **Description:** Generates quizzes from study material and supports practice, review, and quiz-history workflows.
- **Implementation:** Integrated OpenRouter-based question generation with quiz persistence, question retrieval, attempts/results, and quiz-management operations. Browser flows support practice setup, studying, reviewing history, and editing or deleting eligible quizzes.
- **Files Involved:** `ai/openrouter.js`, `routes/quizzes.js`, `model/dbQuizzes.js`, `public/js/notebook.js`, `public/js/practiceExams.js`, `public/js/study.js`, `public/study.html`, `database.sql`.
- **Dependencies:** OpenRouter configuration, MySQL, quiz APIs, and AI usage limits.
- **Status:** Implemented; AI generation requires valid provider configuration and available usage quota.

### Feature 5: AI Notebook Connections and Knowledge Graph

- **Description:** Connects notes through AI-generated relationships and displays them as an interactive knowledge graph.
- **Implementation:** Added a protected generation endpoint, saves and retrieves note connections, and visualizes connected notes with graph nodes/links and navigation to related study content. The notebook exposes the generation action alongside note editing and saving.
- **Files Involved:** `routes/notebook.js`, `model/dbNotebook.js`, `ai/openrouter.js`, `public/notebook.html`, `public/js/notebook.js`, `public/knowledge.html`, `public/js/knowledge.js`, `database.sql`.
- **Dependencies:** OpenRouter, MySQL, authenticated notebook APIs, and AI usage tracking.
- **Status:** Implemented; generation depends on provider configuration and available quota.

### Feature 6: Friends and Online Presence

- **Description:** Enables users to find and manage friend/follower relationships and view online status.
- **Implementation:** Added authenticated search and relationship APIs with database persistence. The client supports adding/removing users, follower actions, and heartbeat-based presence display.
- **Files Involved:** `model/dbFriends.js`, `routes/friends.js`, `public/friends.html`, `public/js/friends.js`, `app.js`, `database.sql`.
- **Dependencies:** Express sessions, MySQL, and the in-memory online-user set initialized by the server.
- **Status:** Implemented. Online-presence state is in memory and resets when the server restarts.

### Feature 7: Quiz Battles

- **Description:** Allows users to challenge friends to quiz battles and view results/history.
- **Implementation:** Added endpoints and data operations for battle requests, acceptance/decline, question retrieval, result submission, and history. The friend and study interfaces provide the corresponding challenge and participation flows.
- **Files Involved:** `routes/battles.js`, `model/dbQuizzes.js`, `public/js/friends.js`, `public/friends.html`, `public/js/study.js`, `public/study.html`, `database.sql`.
- **Dependencies:** Authenticated battle/quiz APIs, MySQL, and the friends feature.
- **Status:** Implemented.

### Feature 8: Subscription Plans and AI Usage Limits

- **Description:** Presents subscription tiers and tracks monthly AI-token allowances for user accounts.
- **Implementation:** Added subscription/usage records, plan and remaining-token queries, usage checks for AI operations, subscription information in settings, and subscription creation during registration. Scheduled maintenance resets monthly usage and removes expired verification/reset records. The subscription page presents plans; it does not itself implement checkout/payment processing.
- **Files Involved:** `model/dbAiUsage.js`, `model/dbUsers.js`, `routes/auth.js`, `routes/quizzes.js`, `routes/notebook.js`, `public/subscription.html`, `public/settings.html`, `public/js/settings.js`, `server/midnight.js`, `app.js`, `database.sql`.
- **Dependencies:** MySQL, AI provider integrations, user authentication, and `node-cron` scheduling.
- **Status:** Usage tracking and plan UI implemented; payment processing is not implemented in the subscription page.

### Feature 9: File Upload and Management

- **Description:** Allows users to upload and manage files within the application.
- **Implementation:** Implemented file upload handling with `multer`, database persistence for file metadata, and authenticated API endpoints for uploading and retrieving files. The browser interface provides a way for users to interact with their uploaded files.
- **Files Involved:** `middleware/uploadFiles.js`, `model/dbFiles.js`, `routes/files.js`, `public/js/files.js`, `database.sql`.
- **Dependencies:** `multer`, Express, MySQL, and authenticated routes.
- **Status:** Implemented; users can upload and manage files through the provided interface.

---

## 6. Integration and Collaboration

- Connected browser pages to Express API routes using `fetch()` and jQuery AJAX, with JSON request/response handling and shared error feedback.
- Integrated session-based authentication middleware with protected API routes and page access; registered feature routers through the main Express application.
- Connected MySQL schema, model modules, and API routes for users, subjects, exams, notes, quizzes, friends, and battles so browser features use persisted data.
- Integrated OpenRouter quiz and note-connection generation with notebook/study pages, database persistence, and monthly AI-usage checks.
- Connected registration and account-recovery flows to verification/reset-token persistence, email delivery configuration, and scheduled cleanup of expired tokens.
- Reused shared calendar, error-modal, navigation, and profile-image functionality across relevant pages rather than implementing isolated page-specific alternatives.
- **Collaboration evidence:** Git history attributes the listed commits to MrJaki. The available repository history does not document task assignments, meetings, or code-review activity, so no specific collaboration process is claimed here.

---

## 7. Final Contribution Summary

[Provide a comprehensive summary of the contributor's work and technical impact.]

### Final Statistics

| Category | Total |
|---|---:|
| Files Created | 28 |
| Files Modified | 47 |
| Features Implemented | 9 |

---

## 8. Supporting Evidence

- **Git Commits:** [Commit hashes / links]
- **Pull Requests:** [Links]
- **Issues / Tasks:** [Links]
- **Code References:** [File paths and line numbers]
- **Screenshots:** [Links]
- **Other Evidence:** [References]

---

## Document Information

| Field | Details |
|---|---|
| Prepared By | Jakob Bornšek |
| Creation Date | 1.12.2026 |
| Last Updated | 3.12.2026 |
| Document Version | v2 |
