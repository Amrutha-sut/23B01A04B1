# Campus Notifications App (Frontend Assessment Submission)

This repository contains my solution for the assessment. Though my primary focus is the **Frontend Role**, I built a lightweight backend proxy helper layer to handle data streams, clean up CORS restrictions safely, and implement the Stage 1 algorithm requirements.

## Project Structure
* **`/frontend`**: The primary core of my submission. Built strictly using **React** and **Material UI (MUI)**. It includes dual-view tabs, query filtering controls, pagination state handlers, and local read/unread tracking badges.
* **`/backend`**: A supportive Node.js Express proxy layer. It safely isolates the Stage 1 sorting logic ($Placement > Result > Event$) in-memory and keeps frontend components protected against external network failures.
* **`Notification_System_Design.md`**: Architectural notes covering time complexity profiles.
