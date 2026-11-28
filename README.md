# Quorum

A two-sided job portal. Hiring managers post the role and the problem. Candidates answer with a CV and a written solution. Both sides see a ranked fit. It is not a staffing or manpower agency, and it does not pull listings from other job sites.

## Open the website

Double-click this file, or open it in your browser:

`D:\Swata\Cursor projects\HR\index.html`

That file is the site. React runs inside the page from `public/vendor`, so there is no install and no server. Sign-in details are on the login screens and in the table below. Demo records live in this browser. The footer button “Reset demo data” restores the seeded brief.

The same folder also has a small server, if you prefer that. The server uses the earlier layout, not this page:

```
node server.js
```

Then open http://127.0.0.1:3000. That needs Node.js 18 or newer.

No install step and no API key. Scores are computed in the app. Records are stored in `data/db.json`. Delete that file and the files in `data/uploads`, then start again, to reset the demo.

## Demo logins

| Role | Username | Password |
| --- | --- | --- |
| Admin | admin | admin123 |
| Hiring manager | meera.iyer | manager123 |
| Candidate | arjun.mehta | candidate123 |
| Candidate | neha.kulkarni | candidate123 |
| Candidate | rohan.desai | candidate123 |
| Candidate | fatima.qureshi | candidate123 |

The admin login is also shown on the admin sign-in screen. Candidates and hiring managers can register more accounts. A second admin cannot be created.

Meera Iyer's seeded opening is Digital Lending Compliance Manager. Arjun, Neha, and Rohan are the top 3. Fatima is the fourth applicant.

## Scoring

Each submission is scored out of 100 on this computer.

- 70 points compare the BRD with the problem statement: complete sections, shared themes, objective and scope, named departments, the RBI reference, workflow and systems, and specific dates, measures, or owners. A BRD under 500 characters loses coverage points.
- 30 points compare the CV with the job description and title, including evidence of experience.

Related wording counts together, for example complaint and grievance redressal. The manager page shows the two scores and a short reason. Ties prefer the stronger solution, then the earlier submission.

## Main files

- `index.html` — the page to open
- `public/app.js` — the React portal: sign-in, briefs, and scoring
- `public/portal.css` — the portal layout
- `public/seed.js` — the demo brief, people, and submissions
- `public/vendor/` — React, ReactDOM, and htm, loaded by the page
- `server.js` — the optional local server (earlier layout)
