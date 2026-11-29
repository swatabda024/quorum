# Quorum

Quorum is a merit-based hiring marketplace. Employers post a job description and a real business problem. Candidates answer with a CV and three parts: Overview, System used, and Workflow. Each job is ranked on its own: 70% solution, 30% CV match. The rank is not a hiring decision.

Tagline: Where Talent Meets Merit.

It is not a staffing agency, and it does not pull listings from other job sites.

## Open the website

Double-click this file, or open it in a browser:

`D:\Swata\Cursor projects\HR\index.html`

React runs inside the page from `public/vendor`. There is no install step and no server. Demo records live in this browser. Use **Reset demo data** in the footer to restore them.

An earlier local server is still in the folder. It is a separate, older workspace:

```
node server.js
```

Then open http://127.0.0.1:3000. That needs Node.js 18 or newer. It is not this marketplace.

## Demo logins

Sign in with an email or a username. Passwords are on the sign-in screen as well.

| Role | Username | Password |
| --- | --- | --- |
| Admin | admin | admin123 |
| Employer, Axis Bank | meera.iyer | manager123 |
| Employer, Northwind Credit | nalini.deshpande | manager123 |
| Employer | kabir.shah | manager123 |
| Employer | anika.rao | manager123 |
| Employer, waiting for approval | dev.patel | manager123 |
| Candidate | arjun.mehta | candidate123 |

Every seeded candidate uses `candidate123`. Others include neha.kulkarni, rohan.desai, and fatima.qureshi. There are 20 candidates, 8 published jobs, and more than 40 applications.

Meera Iyer's phone and email stay off the job a candidate sees. She is the Axis Bank employer for the Mira Bhayandar desk. Nalini Deshpande holds the three Northwind Credit roles. The company name on a job is public.

## How a score is produced

The score is preliminary and runs on this computer. It is not a live AI service.

Final score = solution (0–100) × 70% + CV match (0–100) × 30%.

Solution quality looks at Overview, System used, and Workflow. CV match looks at experience, skills, industry or department, and education. Weights live in `public/score.js`. Ties keep the stronger solution, then the earlier submission.

Only evaluated applications receive a rank. Others stay on Evaluation Pending. Shortlist, reject, and select are stored separately from the score.

On the seeded Digital Lending Compliance Manager role the order is Arjun Mehta, Neha Kulkarni, then Rohan Desai. Fatima Qureshi is outside the top 3.

## Main files

- `index.html` — the page to open
- `public/app.js` — the three portals
- `public/portal.css` — the visual system
- `public/score.js` — the 70/30 preliminary score
- `public/seed.js` — companies, jobs, people, and applications
- `public/files.js` — CV and document text reading
- `public/vendor/` — React, ReactDOM, and htm
- `server.js` — the optional older workspace
