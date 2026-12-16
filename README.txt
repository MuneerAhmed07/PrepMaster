PREPMASTER - STATIC HTML/CSS/JAVASCRIPT APP

1. Extract this folder.
2. Change ADMIN_PASSWORD in js/app.js before publishing.
   Default demo password: ChangeMe123!
3. Open index.html through a local web server (recommended), not by double-clicking.
   JSON files are loaded with fetch(), which browsers generally block on file:// URLs.
   In VS Code, use the Live Server extension.
4. Upload the entire project to your GitHub repository, keeping the data/ and js/ folders.
5. Admin login: click Admin Panel and enter your password.
6. Add/edit/delete categories, subcategories and MCQs. On each save, the app stores
   the latest data in this browser and downloads categories.json, subcategories.json,
   and questions.json.
7. Replace the matching files in the project's data/ folder with the downloaded files.
   Commit and push to GitHub Pages to publish changes to all visitors.
8. If your browser asks permission for multiple downloads, allow downloads for this site.

IMPORTANT:
- This is a frontend-only demonstration password gate, not secure authentication.
  The password is visible in JavaScript source and can be bypassed by a determined user.
- GitHub Pages cannot write directly into your repository. JSON files must be uploaded
  manually through GitHub/GitHub Desktop.
- Browser localStorage is specific to that browser/device. Published JSON files are
  the shared data source for visitors.
