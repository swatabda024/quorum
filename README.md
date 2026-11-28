# Talent Desk

Local hiring workspace. Candidates submit a CV and a BRD. Hiring managers see the top 3 scored people for each opening. One admin sees every record, including hiring manager details that candidates never see.

## Open the website

Double-click this file, or open it in your browser:

`D:\Swata\Cursor projects\HR\index.html`

That file is the whole site. It does not need a server. Sign-in details are on the login screens and in the table below.

The same folder also has a small server, if you prefer that:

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
- `public/desk.js` — sign-in, applications, and scoring for that page
- `public/styles.css` — the three role layouts
- `server.js` — the optional local server
