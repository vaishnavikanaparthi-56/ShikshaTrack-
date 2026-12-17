# ShikshaTrack – NGO Education Management Dashboard

ShikshaTrack is a responsive, front-end-only dashboard concept for an educational NGO. It brings student records, learning programs, attendance and simple impact reporting into one approachable workspace. The included data is fictional and stored in the browser, making the project easy to try without a server or account.

## Features

- Dashboard with enrollment and attendance visualizations, program progress, activity and upcoming events.
- Student directory with add, edit, delete, search and status filtering.
- Program management with editable descriptions, student counts, progress and completion status.
- Attendance records that can be marked in bulk for today or updated individually.
- Reports with live summary metrics, charts and downloadable CSV export.
- Profile settings, compact layout and optional dark theme.
- LocalStorage persistence, JSON data backup, empty states and success/error notifications.
- Responsive sidebar navigation and layouts for desktop, tablet and mobile.

## Technologies

- HTML5, CSS3 and vanilla JavaScript (ES modules).
- Browser LocalStorage for demo persistence.
- Inline SVG for lightweight, dependency-free charts and interface icons.
- Google Fonts (DM Sans and Manrope); system fonts are used if the font service is unavailable.

## Project structure

```text
ShikshaTrack/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── dashboard.js
│   ├── students.js
│   ├── programs.js
│   ├── attendance.js
│   └── storage.js
└── assets/
    └── images/
```

## Run locally

1. Download or clone this repository.
2. Open the `ShikshaTrack` folder in Visual Studio Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.

The app is static; no package installation or build step is required. Opening the page through Live Server is recommended because JavaScript modules may not load when the HTML file is opened directly with `file://`.

## Try the features

1. Navigate using the left sidebar (on mobile, open it with the menu button).
2. Add, edit, search, filter and delete students or programs.
3. Use **Take attendance** to mark all currently unrecorded students present today; change individual status in the attendance table.
4. Refresh the browser to confirm that changes persist.
5. In Settings, change the profile, toggle the theme/layout, download a JSON backup, or restore the original fictional data.
6. In Reports, export the summary and program details to CSV.

All demo data remains on the current browser/device. The reset action replaces it with the original fictional records.

## Screenshots

Add your screenshots to the repository and replace these placeholders before publishing:

| Dashboard | Student management |
| --- | --- |
| `![Dashboard](screenshots/dashboard.png)` | `![Students](screenshots/students.png)` |

| Programs and reports |
| --- |
| `![Programs and reports](screenshots/programs-reports.png)` |

## Publish on GitHub Pages

This is a static website: there is no server-side runtime, build command, package install, API key or secret required. `index.html` is the entry point; its CSS, JavaScript modules and imports all use relative paths. The `.nojekyll` file tells GitHub Pages to serve the folder directly without Jekyll processing.

### Prepare a repository safely

GitHub Pages publishes the selected repository folder. For the simplest setup, use a dedicated repository for this project and put the **contents** of `ShikshaTrack/` (including `index.html` and `.nojekyll`) at the repository root.

If you intend to use an existing repository, clone it and inspect its contents first. Do not initialize a new Git repository over it, force-push, or replace an existing `index.html`. If the repository already has a site or conflicting files, use a new dedicated repository or resolve the file conflicts intentionally before publishing.

Install Git for Windows if `git` is not recognized in PowerShell. Then clone the repository and inspect it:

```powershell
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
Set-Location YOUR-REPOSITORY
git status
Get-ChildItem -Force
```

Copy the project files into this repository root using File Explorer, carefully checking for existing-file conflicts. From the repository root, review the exact changes before committing:

```powershell
git status
git diff -- .
git add index.html .nojekyll README.md css js assets
git diff --cached --stat
git diff --cached
git commit -m "Prepare ShikshaTrack for GitHub Pages"
git push origin main
```

Only push to `main` if that is the correct deployment branch and the reviewed changes are intended for it. If the repository uses another default branch or requires pull requests, push a feature branch and merge it according to that repository's workflow. Never use `git push --force` to publish this project.

### Enable GitHub Pages

1. Open the intended repository on GitHub and select **Settings**.
2. Select **Pages** in the sidebar.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose `main` (or your approved deployment branch) and `/ (root)` as the folder, then select **Save**.
5. In **Settings → Pages**, wait for the deployment status to report success. The published URL appears there.

Because `index.html` must be at the published folder's root, do not select a parent folder that contains only the `ShikshaTrack/` subfolder. If this project remains in a subfolder, GitHub Pages will not use it as the site entry point for a root deployment.

### Update the published site

Make and test your edits locally, then review and push them to the Pages deployment branch:

```powershell
git status
git diff
git add index.html .nojekyll README.md css js assets
git diff --cached
git commit -m "Update ShikshaTrack website"
git push origin main
```

Wait for the GitHub Pages deployment to complete, then refresh the public URL. Browser caching can delay the appearance of updated CSS or JavaScript; try a hard refresh if needed.

## Portfolio notes

**Suggested repository description:** Responsive vanilla JavaScript dashboard for NGO student, program and attendance management, with LocalStorage persistence and impact reports.

**Resume bullet points**

- Built ShikshaTrack, a responsive NGO education dashboard using semantic HTML, modular vanilla JavaScript and custom CSS.
- Implemented reusable student/program CRUD flows, live search and filtering, attendance updates, and LocalStorage persistence.
- Created accessible, responsive dashboard visualizations and impact reports with CSV/JSON export and light/dark preferences.

**Skills demonstrated**

- Responsive layout and CSS design systems.
- Semantic HTML, accessibility labels and keyboard-friendly controls.
- Vanilla JavaScript modules, event delegation, validation and browser APIs.
- CRUD workflows, filtering, state management and LocalStorage.
- SVG data visualization, CSV/JSON export and error/success feedback.
- Git, GitHub repository setup and static-site deployment.

## Future improvements

- Connect a secure API and database for shared team access.
- Add authentication, user roles and audit history.
- Add date-range and program filters to reports.
- Support attendance rosters and event scheduling.
- Add automated accessibility and browser tests.
