const CATALOG = {
  industries: ['Financial Services', 'Manufacturing', 'Healthcare', 'Logistics'],
  departments: ['Risk and Compliance', 'Operations', 'Product', 'Quality', 'Supply Chain', 'Clinical Operations', 'Analytics', 'Customer Experience', 'Retail Liabilities', 'Retail Lending', 'Commercial Banking', 'Branch Banking'],
  employmentTypes: ['Full-time', 'Contract'],
  locations: ['Mumbai', 'Mira Bhayandar', 'Bengaluru', 'Pune', 'Delhi', 'Chennai', 'Hyderabad', 'Remote'],
  skills: ['KYC', 'credit risk', 'loan origination', 'financial analysis', 'stakeholder management', 'quality systems', 'lean manufacturing', 'supply planning', 'SAP', 'clinical operations', 'data analysis', 'SQL', 'patient experience', 'process design', 'regulatory writing', 'vendor management', 'forecasting', 'root cause analysis', 'Python', 'complaint handling']
};

function person(id, username, name, email, phone, designation, years, industry, department, skills, education, organisations, location) {
  return {
    id, role: 'candidate', username, password: 'candidate123', name, email, phone,
    designation, experienceYears: years, industry, department, skills, education,
    organisations, location, status: 'active', onboarded: true, termsAccepted: true,
    cvFileName: `${username}-cv.txt`, createdAt: '2026-11-18T04:30:00.000Z'
  };
}

function cvText(candidate) {
  return [
    candidate.name,
    `${candidate.designation} with ${candidate.experienceYears} years in ${candidate.industry}.`,
    `Department: ${candidate.department}.`,
    `Skills: ${candidate.skills.join(', ')}.`,
    `Education: ${candidate.education}.`,
    `Previous organisations: ${candidate.organisations.join(', ')}.`,
    `Led work on ${candidate.skills.slice(0, 3).join(', ')}. Based in ${candidate.location}.`
  ].join('\n');
}

function solutionFor(job, quality) {
  const problem = job.problem;
  if (quality === 3) {
    return {
      scope: `The business problem for ${job.title} is concrete. ${problem.description} The scope sits in ${job.department} within ${job.industry}, and the underlying causes are these: ${problem.challenges} Background that sets the boundary: ${problem.background} Out of scope: unrelated hiring, payroll, and work outside ${job.location}. The expected outcome is ${problem.outcome}`,
      systems: `I would use ${job.systems.join(', ')} as the system of record, not a side spreadsheet. Data sources are the operational case log, the last 90 days of exceptions, and the owner report from ${job.systems[0]}. Each system has a named owner. A weekly exception count and a 30 day closure target make the analysis measurable.`,
      recommended: `Recommended solution: put the control inside the workflow so ${problem.description} The rationale is the background already on the brief: ${problem.background} This addresses ${problem.challenges} Benefits: ${problem.outcome} I would pilot with one team for 30 days, keep a single owner, and only then extend it. The solution stays inside ${job.department} and does not depend on a new vendor in the first month.`,
      workflow: `Step 1. Confirm the problem with the ${job.department} lead: ${problem.description} Step 2. Extract 90 days of cases from ${job.systems[0]}. Step 3. Configure the control in ${job.systems[1] || job.systems[0]} and name an owner. Step 4. Review exceptions every week against a 30 day closure. Step 5. Measure the outcome — ${problem.outcome} — and report it to the hiring manager.`
    };
  }
  if (quality === 2) {
    return {
      scope: `The ${job.title} role needs a cleaner process in ${job.department}. ${problem.description} Some of the delay comes from unclear ownership.`,
      systems: `I would start with the current team tools and a shared tracker, then connect the work to ${job.systems[0]} once the steps are stable.`,
      recommended: `I recommend a simpler process with a named owner and a monthly review. That should reduce delays in ${job.department} and make the outcome easier to see.`,
      workflow: `Meet the team, list the open issues, agree the first actions, and review them each month with the ${job.department} lead.`
    };
  }
  return {
    scope: 'I will try to help the team and improve the day to day work.',
    systems: 'We can use email and meetings.',
    recommended: 'Work more closely as a team and communicate more often.',
    workflow: 'Talk to people and follow up when needed.'
  };
}

function buildSeed() {
  const companies = [
    { id: 'co-northwind', name: 'Northwind Credit', industry: 'Financial Services', website: 'https://northwind.example', status: 'approved', createdAt: '2026-11-12T04:30:00.000Z' },
    { id: 'co-axis', name: 'Axis Bank', industry: 'Financial Services', website: 'https://www.axisbank.com', status: 'approved', createdAt: '2026-11-12T04:30:00.000Z' },
    { id: 'co-helios', name: 'Helios Manufacturing', industry: 'Manufacturing', website: 'https://helios.example', status: 'approved', createdAt: '2026-11-12T05:30:00.000Z' },
    { id: 'co-lumen', name: 'Lumen Health', industry: 'Healthcare', website: 'https://lumen.example', status: 'approved', createdAt: '2026-11-12T06:30:00.000Z' },
    { id: 'co-sable', name: 'Sable Logistics', industry: 'Logistics', website: 'https://sable.example', status: 'pending', createdAt: '2026-11-26T06:30:00.000Z' }
  ];
  const managers = [
    { id: 'u-meera', role: 'manager', username: 'meera.iyer', password: 'manager123', name: 'Meera Iyer', email: 'meera.iyer@example.com', phone: '9845011122', designation: 'Head of People and Credit Risk', companyId: 'co-northwind', status: 'active', termsAccepted: true, createdAt: '2026-11-12T04:30:00.000Z' },
    { id: 'u-kabir', role: 'manager', username: 'kabir.shah', password: 'manager123', name: 'Kabir Shah', email: 'kabir.shah@example.com', phone: '9845022233', designation: 'Plant HR Lead', companyId: 'co-helios', status: 'active', termsAccepted: true, createdAt: '2026-11-12T05:30:00.000Z' },
    { id: 'u-anika', role: 'manager', username: 'anika.rao', password: 'manager123', name: 'Anika Rao', email: 'anika.rao@example.com', phone: '9845033344', designation: 'Talent Lead', companyId: 'co-lumen', status: 'active', termsAccepted: true, createdAt: '2026-11-12T06:30:00.000Z' },
    { id: 'u-dev', role: 'manager', username: 'dev.patel', password: 'manager123', name: 'Dev Patel', email: 'dev.patel@example.com', phone: '9845044455', designation: 'People Manager', companyId: 'co-sable', status: 'active', termsAccepted: true, createdAt: '2026-11-26T06:30:00.000Z' }
  ];
  const profiles = [
    ['u-arjun', 'arjun.mehta', 'Arjun Mehta', 'arjun.mehta@example.com', '9811111111', 'Compliance Manager', 11, 'Financial Services', 'Risk and Compliance', ['KYC', 'regulatory writing', 'loan origination', 'credit risk', 'complaint handling'], 'MBA, University of Mumbai', ['Harbour Bank', 'Fieldnote Finance'], 'Mumbai'],
    ['u-neha', 'neha.kulkarni', 'Neha Kulkarni', 'neha.kulkarni@example.com', '9822222222', 'Business Analyst', 6, 'Financial Services', 'Product', ['process design', 'stakeholder management', 'loan origination', 'financial analysis'], 'MBA, Symbiosis Pune', ['Brightpath Retail', 'Northline Cards'], 'Bengaluru'],
    ['u-rohan', 'rohan.desai', 'Rohan Desai', 'rohan.desai@example.com', '9833333333', 'Compliance Officer', 8, 'Financial Services', 'Risk and Compliance', ['KYC', 'regulatory writing', 'complaint handling', 'credit risk'], 'B.Com, Delhi University', ['Aster Savings', 'Harbour Bank'], 'Mumbai'],
    ['u-fatima', 'fatima.qureshi', 'Fatima Qureshi', 'fatima.qureshi@example.com', '9844444444', 'Branch Sales Executive', 5, 'Financial Services', 'Customer Experience', ['complaint handling', 'stakeholder management'], 'B.Com, Mumbai University', ['Corner Branch Co'], 'Mumbai'],
    ['u-vikram', 'vikram.shah', 'Vikram Shah', 'vikram.shah@example.com', '9855555555', 'Credit Operations Lead', 9, 'Financial Services', 'Operations', ['loan origination', 'process design', 'vendor management', 'financial analysis'], 'MBA, IIM Indore', ['Fieldnote Finance', 'Aster Savings'], 'Hyderabad'],
    ['u-aisha', 'aisha.rahman', 'Aisha Rahman', 'aisha.rahman@example.com', '9866666666', 'Product Analyst', 7, 'Financial Services', 'Product', ['financial analysis', 'SQL', 'process design', 'stakeholder management'], 'B.Tech, NIT Trichy', ['Northline Cards'], 'Bengaluru'],
    ['u-sanjay', 'sanjay.patel', 'Sanjay Patel', 'sanjay.patel@example.com', '9877777777', 'Quality Manager', 12, 'Manufacturing', 'Quality', ['quality systems', 'lean manufacturing', 'root cause analysis', 'SAP'], 'B.Tech, COEP Pune', ['Helios Plant', 'Redforge Metals'], 'Pune'],
    ['u-meenakshi', 'meenakshi.iyer', 'Meenakshi Iyer', 'meenakshi.iyer@example.com', '9888888888', 'Supply Planning Lead', 10, 'Manufacturing', 'Supply Chain', ['supply planning', 'forecasting', 'SAP', 'vendor management'], 'MBA, Great Lakes', ['Redforge Metals', 'Orbit Parts'], 'Chennai'],
    ['u-omar', 'omar.farooq', 'Omar Farooq', 'omar.farooq@example.com', '9899999999', 'Clinical Operations Manager', 11, 'Healthcare', 'Clinical Operations', ['clinical operations', 'process design', 'vendor management', 'stakeholder management'], 'MBA, ISB', ['Lumen Clinics', 'Cedar Care'], 'Delhi'],
    ['u-priya', 'priya.nambiar', 'Priya Nambiar', 'priya.nambiar@example.com', '9810101010', 'Healthcare Data Analyst', 6, 'Healthcare', 'Analytics', ['data analysis', 'SQL', 'Python', 'process design'], 'M.Sc. Statistics, Chennai', ['Cedar Care'], 'Remote'],
    ['u-rahul', 'rahul.verma', 'Rahul Verma', 'rahul.verma@example.com', '9810202020', 'Patient Experience Lead', 8, 'Healthcare', 'Customer Experience', ['patient experience', 'complaint handling', 'process design', 'stakeholder management'], 'MBA, TISS', ['Cedar Care', 'Lumen Clinics'], 'Mumbai'],
    ['u-divya', 'divya.krishnan', 'Divya Krishnan', 'divya.krishnan@example.com', '9810303030', 'Risk Manager', 9, 'Financial Services', 'Risk and Compliance', ['credit risk', 'KYC', 'regulatory writing', 'financial analysis'], 'MBA, XLRI', ['Harbour Bank'], 'Mumbai'],
    ['u-harsh', 'harsh.gupta', 'Harsh Gupta', 'harsh.gupta@example.com', '9810404040', 'Quality Engineer', 4, 'Manufacturing', 'Quality', ['quality systems', 'root cause analysis'], 'B.Tech, VIT', ['Orbit Parts'], 'Pune'],
    ['u-lakshmi', 'lakshmi.rao', 'Lakshmi Rao', 'lakshmi.rao@example.com', '9810505050', 'Finance Analyst', 7, 'Financial Services', 'Operations', ['financial analysis', 'forecasting', 'SQL', 'stakeholder management'], 'CA Inter, ICAI', ['Aster Savings'], 'Hyderabad'],
    ['u-imran', 'imran.qureshi', 'Imran Qureshi', 'imran.qureshi@example.com', '9810606060', 'Operations Manager', 14, 'Manufacturing', 'Operations', ['process design', 'vendor management', 'SAP', 'lean manufacturing'], 'MBA, NMIMS', ['Redforge Metals'], 'Pune'],
    ['u-sneha', 'sneha.reddy', 'Sneha Reddy', 'sneha.reddy@example.com', '9810707070', 'Analytics Associate', 5, 'Healthcare', 'Analytics', ['data analysis', 'SQL', 'Python'], 'B.Tech, CBIT', ['Lumen Clinics'], 'Hyderabad'],
    ['u-karan', 'karan.malhotra', 'Karan Malhotra', 'karan.malhotra@example.com', '9810808080', 'Lending Product Manager', 8, 'Financial Services', 'Product', ['loan origination', 'process design', 'stakeholder management', 'financial analysis'], 'MBA, FMS Delhi', ['Northline Cards', 'Fieldnote Finance'], 'Delhi'],
    ['u-nandini', 'nandini.joshi', 'Nandini Joshi', 'nandini.joshi@example.com', '9810909090', 'Clinical Data Lead', 6, 'Healthcare', 'Clinical Operations', ['clinical operations', 'data analysis', 'SQL', 'process design'], 'M.Sc. Statistics, Pune', ['Cedar Care'], 'Delhi'],
    ['u-aditya', 'aditya.bose', 'Aditya Bose', 'aditya.bose@example.com', '9811010101', 'Supply Planner', 9, 'Manufacturing', 'Supply Chain', ['supply planning', 'forecasting', 'SAP', 'root cause analysis'], 'B.Tech, Jadavpur', ['Orbit Parts', 'Helios Plant'], 'Chennai'],
    ['u-tara', 'tara.menon', 'Tara Menon', 'tara.menon@example.com', '9811112121', 'Experience Manager', 7, 'Healthcare', 'Customer Experience', ['patient experience', 'complaint handling', 'process design'], 'MBA, TISS', ['Lumen Clinics'], 'Mumbai']
  ];
  const candidates = profiles.map((row) => person(...row));
  const firstNames = ['Aarav', 'Ananya', 'Ishaan', 'Diya', 'Reyansh', 'Myra', 'Vivaan', 'Kiara', 'Arnav', 'Sara', 'Shaurya', 'Navya', 'Advait', 'Anvi', 'Kabir', 'Aanya', 'Krish', 'Pari', 'Dev', 'Meher'];
  const lastNames = ['Bose', 'Nair', 'Ghosh', 'Shetty'];
  const tracks = [
    ['Financial Services', 'Risk and Compliance', ['KYC', 'regulatory writing', 'complaint handling', 'credit risk'], 'Compliance Analyst', 'B.Com, Mumbai University'],
    ['Financial Services', 'Operations', ['loan origination', 'process design', 'vendor management', 'financial analysis'], 'Credit Analyst', 'MBA, NMIMS'],
    ['Financial Services', 'Product', ['financial analysis', 'SQL', 'process design', 'stakeholder management'], 'Product Analyst', 'B.Tech, VIT'],
    ['Manufacturing', 'Quality', ['quality systems', 'lean manufacturing', 'root cause analysis', 'SAP'], 'Quality Engineer', 'B.Tech, COEP Pune'],
    ['Manufacturing', 'Supply Chain', ['supply planning', 'forecasting', 'SAP', 'vendor management'], 'Supply Planner', 'MBA, Great Lakes'],
    ['Healthcare', 'Clinical Operations', ['clinical operations', 'process design', 'vendor management', 'stakeholder management'], 'Clinical Coordinator', 'MBA, TISS'],
    ['Healthcare', 'Analytics', ['data analysis', 'SQL', 'Python', 'process design'], 'Data Analyst', 'M.Sc. Statistics, Chennai'],
    ['Healthcare', 'Customer Experience', ['patient experience', 'complaint handling', 'process design', 'stakeholder management'], 'Experience Associate', 'MBA, TISS']
  ];
  for (let i = 0; i < 80; i += 1) {
    const first = firstNames[i % firstNames.length];
    const last = lastNames[Math.floor(i / firstNames.length)];
    const track = tracks[i % tracks.length];
    const username = `${first}.${last}.${i + 1}`.toLowerCase();
    const years = 3 + (i % 12);
    candidates.push(person(
      `u-sample-${i + 1}`,
      username,
      `${first} ${last}`,
      `${username}@example.com`,
      `97${String(10000000 + i)}`,
      track[3],
      years,
      track[0],
      track[1],
      track[2],
      track[4],
      ['Sample Works', 'Field Office'],
      CATALOG.locations[i % CATALOG.locations.length]
    ));
  }
  candidates.forEach((candidate) => { candidate.cvText = cvText(candidate); });

  const jobs = [
    job('job-lending', 'co-northwind', 'u-meera', 'Digital Lending Compliance Manager', 'Financial Services', 'Risk and Compliance', 8, 14, 'Mumbai', 'Full-time', 1,
      ['loan origination', 'KYC', 'regulatory writing', 'complaint handling', 'credit risk'],
      ['LOS', 'CKYC'],
      'Own the control framework for digital lending partners.',
      'Interpret digital lending expectations, design disclosure and consent controls, and work with credit, legal, operations, and technology.',
      '8 to 14 years in regulated lending, including time as a compliance manager.',
      'KYC, loan origination, regulatory writing, complaint handling, and credit risk.',
      'MBA or a degree in finance, law, or a related field.',
      'Comfort with supervisory reviews and internal audit.',
      'Digital lending partners are drawing complaints about fees and consent at sanction.',
      'Key Fact Statements are inconsistent, cooling-off is manual, and complaints are not tracked to closure.',
      'No single owner, a loan origination flow that does not block an incomplete sanction, and partner onboarding that sits in email.',
      'A control framework the team can run before the next supervisory review, with disclosure, consent, and complaint closure measured.',
      'Submit a four-part solution. Be specific about the workflow and the systems you would use.',
      '2026-11-16T05:30:00.000Z'),
    job('job-credit-ops', 'co-northwind', 'u-meera', 'Credit Operations Lead', 'Financial Services', 'Operations', 7, 12, 'Hyderabad', 'Full-time', 2,
      ['loan origination', 'process design', 'vendor management', 'financial analysis'],
      ['LOS', 'CRM'],
      'Lead the team that clears credit exceptions before disbursement.',
      'Set the daily queue, the owner for aged exceptions, and the handoff to the loan origination system.',
      '7 to 12 years in credit operations or lending operations.',
      'Loan origination, process design, vendor management, and financial analysis.',
      'MBA preferred. A degree with operations experience will be considered.',
      'You will manage a team of twelve.',
      'Aged credit exceptions are missing the daily disbursement cut-off.',
      'Cases wait on email, so the same file is picked up twice and some are missed.',
      'No queue owner after 6 pm, and the loan origination system does not show age.',
      'Exceptions older than two days fall below 5 percent within 60 days.',
      'Describe the queue, the systems, and the daily workflow.',
      '2026-11-18T05:30:00.000Z'),
    job('job-product', 'co-northwind', 'u-meera', 'Product Analyst, Retail Lending', 'Financial Services', 'Product', 4, 8, 'Bengaluru', 'Full-time', 1,
      ['financial analysis', 'SQL', 'process design', 'stakeholder management'],
      ['SQL', 'CRM'],
      'Analyse drop-off in the retail lending journey and recommend one change.',
      'Write the question, pull the data, and sit with product and operations on the decision.',
      '4 to 8 years as a product or business analyst.',
      'Financial analysis, SQL, process design, and stakeholder management.',
      'B.Tech or MBA.',
      'The first brief is a 30 day drop-off study.',
      'Applicants abandon the lending journey after the income step.',
      'Product cannot see whether the drop-off is the form, the document ask, or a slow decision.',
      'Events are split across two tools and nobody owns the weekly read.',
      'One recommended change, with the measure that will show it worked.',
      'Show how you would use the data, not only the opinion.',
      '2026-11-19T05:30:00.000Z'),
    job('job-quality', 'co-helios', 'u-kabir', 'Plant Quality Manager', 'Manufacturing', 'Quality', 8, 15, 'Pune', 'Full-time', 1,
      ['quality systems', 'lean manufacturing', 'root cause analysis', 'SAP'],
      ['SAP', 'QMS'],
      'Hold the plant quality system and the escape rate.',
      'Run root cause on repeat defects, set containment, and report the weekly escape rate.',
      '8 to 15 years in plant quality, with time leading a team.',
      'Quality systems, lean manufacturing, root cause analysis, and SAP.',
      'B.Tech in mechanical or production engineering.',
      'The plant runs two shifts.',
      'The same defect family is escaping final inspection twice a month.',
      'Containment is a verbal instruction, so the next shift does not see it.',
      'Root cause stops at the operator, and SAP holds no defect code the team trusts.',
      'Repeat escapes of that family fall to zero for 8 weeks.',
      'Describe the quality system you would actually run on the two shifts.',
      '2026-11-17T05:30:00.000Z'),
    job('job-supply', 'co-helios', 'u-kabir', 'Supply Planning Lead', 'Manufacturing', 'Supply Chain', 7, 12, 'Chennai', 'Full-time', 1,
      ['supply planning', 'forecasting', 'SAP', 'vendor management'],
      ['SAP', 'APS'],
      'Own the weekly supply plan for three component families.',
      'Reconcile the forecast, the vendor promise, and the plant requirement.',
      '7 to 12 years in supply planning.',
      'Supply planning, forecasting, SAP, and vendor management.',
      'A degree plus planning experience. MBA is useful, not required.',
      'You work with one planner and four buyers.',
      'The plant stops for a component the plan said was covered.',
      'The forecast and the vendor promise live in different files, and nobody reconciles them before the weekly freeze.',
      'Safety stock is a habit, not a calculation, and SAP dates are overwritten by email.',
      'No unplanned stop for those three families over the next quarter.',
      'Show the planning workflow and the system that holds the number.',
      '2026-11-20T05:30:00.000Z'),
    job('job-clinical', 'co-lumen', 'u-anika', 'Clinical Operations Manager', 'Healthcare', 'Clinical Operations', 8, 14, 'Delhi', 'Full-time', 1,
      ['clinical operations', 'process design', 'vendor management', 'stakeholder management'],
      ['CTMS', 'EMR'],
      'Run site operations for two outpatient programmes.',
      'Set the visit flow, the vendor handoff, and the weekly operations review.',
      '8 to 14 years in clinical operations.',
      'Clinical operations, process design, vendor management, and stakeholder management.',
      'MBA or a clinical degree with operations experience.',
      'Sites are in Delhi and one partner hospital.',
      'Visit windows are being missed and the reason shows up only at month end.',
      'The site tracker and the clinical system disagree, and the vendor report arrives too late to recover the window.',
      'No daily owner for overdue visits.',
      'Missed windows cut by half in one quarter, with a reason code the same week.',
      'Describe the operating rhythm and the systems you would trust.',
      '2026-11-21T05:30:00.000Z'),
    job('job-data', 'co-lumen', 'u-anika', 'Healthcare Data Analyst', 'Healthcare', 'Analytics', 3, 7, 'Remote', 'Contract', 2,
      ['data analysis', 'SQL', 'Python', 'process design'],
      ['SQL', 'warehouse'],
      'Build the weekly operations pack for clinical sites.',
      'Define the measures, write the queries, and sit with operations on what changed.',
      '3 to 7 years in healthcare or operations analysis.',
      'Data analysis, SQL, Python, and process design.',
      'A degree in statistics, engineering, or a related field.',
      'Contract for 12 months, remote within India.',
      'Leaders are making site decisions from a slide that nobody can rebuild.',
      'The pack is copied by hand from three exports, so two versions circulate.',
      'Definitions of a missed visit differ by author.',
      'One definition, one query, and a pack that operations can refresh.',
      'Show the data sources and the workflow from extract to the weekly read.',
      '2026-11-22T05:30:00.000Z'),
    job('job-experience', 'co-lumen', 'u-anika', 'Patient Experience Lead', 'Healthcare', 'Customer Experience', 6, 11, 'Mumbai', 'Full-time', 1,
      ['patient experience', 'complaint handling', 'process design', 'stakeholder management'],
      ['CRM', 'EMR'],
      'Own the path from a patient complaint to a closed action.',
      'Set categories, owners, and the time to close, and report the themes each month.',
      '6 to 11 years in patient experience or service operations.',
      'Patient experience, complaint handling, process design, and stakeholder management.',
      'MBA or a degree in a related field.',
      'You partner with clinical operations, not a call centre alone.',
      'Patients repeat the same complaint because the first one was closed in the inbox.',
      'There is no owner after the acknowledgement, and clinical operations never sees the theme.',
      'Categories change every month, so the trend is not real.',
      'A stable set of categories and a median close inside 15 days.',
      'Describe the complaint workflow across the inbox and the clinical team.',
      '2026-11-23T05:30:00.000Z'),
    job('job-mira-bda', 'co-axis', 'u-meera', 'Business Development Associate', 'Financial Services', 'Retail Liabilities', 1, 3, 'Mira Bhayandar', 'Full-time', 12,
      ['stakeholder management', 'KYC', 'financial analysis'],
      ['CRM'],
      'Officer Sales are the front-line sales force at Mira Bhayandar. The public Axis Bank listing asks them to bring new customers, sell banking and investment products against the customer’s need, and handle queries. The work is daily outreach and travel.',
      'Find sales opportunities for bank and third-party products. Deepen existing relationships. Meet the monthly target for the grade. Record every engagement in the CRM. Follow KYC and SEBI rules before a product is offered.',
      'Graduate. The 1–3 year band on this listing is Officer Sales with more than one year of experience. Twelve public requisitions at Mira Bhayandar share this brief.',
      'Communication in English and the local language, lead conversion, and the habit of writing the conversation into the CRM.',
      'Source title: RB-LS: Business Development Associate. Location: Mira Bhayandar.',
      'This covers 12 public Axis Bank requisitions for the same Mira Bhayandar role. The grade-wise eligibility is on the careers listing.',
      'Mira Bhayandar officer sales own new-customer outreach and the first product conversation, including investment products that sit under KYC and SEBI rules.',
      'Leads live in personal notes, so the same Mira Bhayandar customer is called twice and some KYC files never reach the CRM.',
      'The monthly target, the existing-relationship follow-up, and the KYC check are tracked apart from each other. The CRM is updated after the visit, when it is updated at all.',
      'Every outreach is in the CRM the same day, with one owner, a KYC status, and a weekly conversion count for Mira Bhayandar.',
      'Submit a four-part solution. Name the workflow and the CRM steps. Use only this public brief.',
      '2026-11-20T05:30:00.000Z'),
    job('job-mira-bda-new', 'co-axis', 'u-meera', 'Business Development Associate, first year', 'Financial Services', 'Retail Liabilities', 0, 1, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'KYC'],
      ['CRM'],
      'This is the same Mira Bhayandar officer-sales brief for someone with under a year of experience. The public listing still expects daily customer reach-outs, product conversations matched to need, and a written trail.',
      'Identify new customers and third-party product opportunities. Keep existing relationships warm. Hit the monthly grade target. Log every activity in the CRM. Apply KYC and SEBI rules.',
      'Graduate with less than one year of experience, matching Officer Sales-1 on the Axis Bank listing.',
      'Spoken and written English, the local language, and a willingness to log the work rather than carry it in a notebook.',
      'Source title: RB-LS: Business Development Associate. One public requisition at Mira Bhayandar in the 0–1 year band.',
      'The careers page separates this grade from the 1–3 year officer band.',
      'A first-year officer at Mira Bhayandar is expected to open new relationships and record them, without a long book of existing customers to lean on.',
      'New leads are not in the CRM before the second visit, so coaching has nothing to read and the same door is knocked twice.',
      'The monthly target is a number with no list behind it. KYC is checked only when a product is already promised.',
      'A week of Mira Bhayandar outreach that a manager can open in the CRM: who was met, what was offered, and whether KYC is still open.',
      'Submit a four-part solution for a first-year officer. Name the CRM steps.',
      '2026-11-20T06:30:00.000Z'),
    job('job-mira-asha-58', 'co-axis', 'u-meera', 'ASHA Home Loan Sales Manager', 'Financial Services', 'Retail Lending', 5, 8, 'Mira Bhayandar', 'Full-time', 1,
      ['loan origination', 'stakeholder management', 'process design', 'regulatory writing'],
      ['SFDC', 'LOS'],
      'The public listing asks this manager to hit ASHA home-loan goals inside compliance norms, with the branch as the source of leads. The brief names Siddhi, MLP, Omega, and SFDC for lead tracking.',
      'Meet disbursement targets by sourcing ASHA loans through the branch. Follow up daily with branch staff. Turn prospects into cross-sell. Coach the branch on the product, the pitch, and the application. Check documents and eligibility against the process. Use the named lead tools.',
      '5 to 8 years. The same brief is also posted for a 2–4 year band as a separate requisition.',
      'Branch engagement, home-loan documentation, and use of the lead tools named in the listing.',
      'Source title: RL - Mortgages: Sales Manager - ASHA Home Loan - Branch. Location: Mira Bhayandar.',
      'Compliance and eligibility checks are part of the role, not a later handoff.',
      'ASHA home loans at the Mira Bhayandar branch depend on branch staff for leads and on this manager for conversion, documents, and eligibility.',
      'A lead leaves the branch huddle with no owner, so eligibility and documents stall between the branch and the sales manager.',
      'Follow-up is a conversation, not a queue. The tools named in the brief are not one trail, so nobody can see which Mira Bhayandar file is waiting on a document.',
      'Each ASHA lead has an owner, an eligibility result, and a next step that the branch and the manager can both see.',
      'Submit a four-part solution. Use the lead tools named in the brief. Do not invent customer files.',
      '2026-11-20T07:30:00.000Z'),
    job('job-mira-asha-24', 'co-axis', 'u-meera', 'ASHA Home Loan Sales Manager', 'Financial Services', 'Retail Lending', 2, 4, 'Mira Bhayandar', 'Full-time', 1,
      ['loan origination', 'stakeholder management', 'process design'],
      ['SFDC', 'LOS'],
      'Same ASHA home-loan branch brief as the senior band, posted for 2–4 years at Mira Bhayandar. The work is disbursement through the branch, daily follow-up, and eligibility that matches the process.',
      'Source ASHA loans from the branch. Run the daily follow-up. Help branch staff with the pitch and the application. Check documents and eligibility. Track leads in Siddhi, MLP, Omega, and SFDC as the listing requires.',
      '2 to 4 years on the public requisition.',
      'Home-loan sourcing, branch huddles, and a written lead trail.',
      'Source title: RL - Mortgages: Sales Manager - ASHA Home Loan - Branch.',
      'This is a separate Mira Bhayandar requisition from the 5–8 year posting.',
      'A manager earlier in the band still owns the Mira Bhayandar branch lead from the huddle to a complete application.',
      'Branch leads are repeated in chat, and the application starts before anyone has checked eligibility.',
      'Product knowledge sits with one person. The next shift cannot see which leads were visited.',
      'A shared lead list for the Mira Bhayandar branch, with eligibility marked before the application moves.',
      'Submit a four-part solution for this experience band.',
      '2026-11-20T08:30:00.000Z'),
    job('job-mira-cbrm-24', 'co-axis', 'u-meera', 'Corporate Banking Relationship Manager', 'Financial Services', 'Commercial Banking', 2, 4, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'credit risk', 'financial analysis', 'KYC'],
      ['CRM'],
      'The public listing asks the relationship manager to nurture corporate and SME clients through ongoing engagement and a risk profile, and to grow assets with solutions matched to the client. Trade, forex, CMS, tax payment, and SME loans are the products named.',
      'Acquire new-to-bank SME customers. Keep a complete profile: risk, demographics, and assets. Grow wallet share with trade, CMS, internet banking, and loans. Deepen existing relationships. Convert referrals. Keep service standards visible.',
      '2 to 4 years. A graduate or post-graduate. A separate Mira Bhayandar requisition asks for 7–9 years on the same brief.',
      'Client conversations, reading a financial statement, and keeping the risk profile next to the product offer.',
      'Source title: CBG: CB RM. Location: Mira Bhayandar.',
      'The listing centres every meeting on a complete client picture, not a product pitch alone.',
      'The Mira Bhayandar relationship manager is accountable for SME acquisition and for the risk profile that should sit beside every product conversation.',
      'Risk, assets, and the next product live in different notes, so the meeting starts without one client record.',
      'Acquisition, wallet share, and referrals are three targets. None of them shows whether the profile is complete.',
      'One profile per Mira Bhayandar relationship, with the risk view and the open product on it, read every week.',
      'Submit a four-part solution. Say how the profile stays current.',
      '2026-11-21T04:30:00.000Z'),
    job('job-mira-cbrm-79', 'co-axis', 'u-meera', 'Corporate Banking Relationship Manager', 'Financial Services', 'Commercial Banking', 7, 9, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'credit risk', 'financial analysis', 'loan origination'],
      ['CRM'],
      'The 7–9 year Mira Bhayandar posting uses the same corporate RM brief: client engagement, risk profiling, and a wider book across trade, CMS, and SME loans.',
      'Bring new SME clients. Maintain the risk and asset profile. Increase wallet share. Deepen trade, forex, CMS, and loan relationships. Turn referrals into clients without dropping service.',
      '7 to 9 years on the public requisition.',
      'A book that can be reviewed by someone else: risk, products held, and the next conversation.',
      'Source title: CBG: CB RM.',
      'This band is expected to carry a deeper existing book than the 2–4 year posting.',
      'A senior relationship manager at Mira Bhayandar already has clients, and the gap is that the book cannot be read as one profile.',
      'Wallet-share conversations happen from memory. The risk profile is updated after the product is sold.',
      'Referrals, existing clients, and new names are three lists. A colleague cannot see which Mira Bhayandar client is waiting.',
      'A weekly book review: each client has a risk note, an open product, and a dated next step.',
      'Submit a four-part solution for a manager who already holds a book.',
      '2026-11-21T05:30:00.000Z'),
    job('job-mira-bro-79', 'co-axis', 'u-meera', 'Branch Relationship Officer', 'Financial Services', 'Branch Banking', 7, 9, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'complaint handling', 'KYC', 'loan origination'],
      ['CRM'],
      'The public listing places the branch relationship officer in the branch team at Mira Bhayandar. They offer the bank’s products, serve existing and new customers at the branch, and add customers through referrals and visits.',
      'Cross-sell retail and third-party products against the monthly budget, including insurance, funds, and loans. Generate referrals. Join marketing visits. Ask existing customers for deposits and the next product. Process requests accurately. Close queries with a correct answer.',
      '7 to 9 years. Graduation or post-graduation. The listing also has 5–8 and 2–4 year requisitions.',
      'Banking products, regulation at a working level, and English plus the local language.',
      'Source title: Branch: Branch Relationship Officer. Location: Mira Bhayandar.',
      'Service at the counter and sales outside the branch are both in the brief.',
      'At Mira Bhayandar the officer is the person who both serves the counter and carries a product budget.',
      'A query at the counter and a lead from a visit are separate lists, so the customer is contacted twice or not at all.',
      'Referrals, in-branch requests, and the monthly budget do not share an owner after the customer leaves.',
      'Each Mira Bhayandar request ends with a recorded next step, and the branch can see which leads came from the counter and which from a visit.',
      'Submit a four-part solution for the counter and the visit. Do not mix them into one vague follow-up.',
      '2026-11-21T06:30:00.000Z'),
    job('job-mira-bro-58', 'co-axis', 'u-meera', 'Branch Relationship Officer', 'Financial Services', 'Branch Banking', 5, 8, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'complaint handling', 'KYC'],
      ['CRM'],
      'Same branch relationship officer brief, posted for 5–8 years at Mira Bhayandar: products and service for existing and new customers, plus referrals and visits.',
      'Offer retail and third-party products to the budget. Create referrals. Take part in visits. Bring deposits from existing customers. Process requests on time. Answer queries with a recorded outcome.',
      '5 to 8 years on the public requisition.',
      'Product knowledge and a habit of writing down the request before the customer leaves.',
      'Source title: Branch: Branch Relationship Officer.',
      'Separate requisition from the 7–9 and 2–4 year postings.',
      'The Mira Bhayandar branch expects this officer to keep service and the product budget in one day, not as two jobs.',
      'Requests taken at the counter are closed in the moment and never written down, so the product follow-up has no customer to return to.',
      'The monthly budget is a target without the list of counter conversations that were supposed to feed it.',
      'A single Mira Bhayandar list of open requests, each marked counter or visit, reviewed twice a week.',
      'Submit a four-part solution.',
      '2026-11-21T07:30:00.000Z'),
    job('job-mira-bro-24', 'co-axis', 'u-meera', 'Branch Relationship Officer', 'Financial Services', 'Branch Banking', 2, 4, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'KYC', 'complaint handling'],
      ['CRM'],
      'The 2–4 year Mira Bhayandar posting uses the branch relationship officer brief: financial solutions at the branch, new customers from referrals and visits, and accurate handling of requests.',
      'Cross-sell against the budget. Generate leads. Join customer visits. Process transactions and requests. Resolve queries and record the answer.',
      '2 to 4 years.',
      'Clear spoken English and the local language, plus the product list the branch actually sells.',
      'Source title: Branch: Branch Relationship Officer.',
      'This is the earlier experience band of the same public role.',
      'An officer in this band at Mira Bhayandar is still the person the customer meets, and the brief does not give them a separate queue owner.',
      'Queries are answered verbally. The next day nobody knows which product was offered.',
      'Visits and counter work are remembered differently by each officer, so leads are duplicated across the branch.',
      'Every Mira Bhayandar conversation the officer owns is visible the next morning, with the product and the open question.',
      'Submit a four-part solution a newer officer could run without a personal spreadsheet.',
      '2026-11-21T08:30:00.000Z'),
    job('job-mira-casa', 'co-axis', 'u-meera', 'CASA Sales Manager', 'Financial Services', 'Retail Liabilities', 7, 9, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'KYC', 'process design'],
      ['CRM'],
      'The public listing asks the sales manager to bring new customers and to lead business development executives who sell current and savings accounts around Mira Bhayandar. Mapping customers to need, and handling queries, are both in the brief.',
      'Hit the CASA target directly and through the team. Open new relationships. Deepen existing ones. Service leads and clear discrepancies during the application. Record activity in the CRM. Run a sourcing, activation, and coaching plan for the executives. Comply with KYC and SEBI rules.',
      '7 to 9 years on the requisition. The listing also describes 4–8 years in a relevant BFSI role as the proficiency behind the job.',
      'Lead conversion, coaching, and a CRM trail the team can share.',
      'Source title: RB-LS: Sales Manager - CASA. Location: Mira Bhayandar.',
      'The manager is accountable for the team’s activity, not only for their own calls.',
      'The CASA manager at Mira Bhayandar owns both personal production and a team of executives opening current and savings accounts.',
      'Leads and application discrepancies wait on the manager, and the coaching plan is not tied to which leads actually opened.',
      'Sourcing, activation, and discrepancy resolution sit outside the CRM activity the brief already requires.',
      'Every CASA lead has a same-day service status, and the weekly coaching note names the executive and the leads behind the number.',
      'Submit a four-part solution for the manager and the team. Keep the CRM as the record.',
      '2026-11-22T04:30:00.000Z')
  ];

  const applications = [];
  const statuses = ['submitted', 'in_progress', 'viewed', 'shortlisted', 'rejected'];
  const reserved = new Set(['job-credit-ops:u-divya', 'job-data:u-tara', 'job-supply:u-harsh']);
  let seq = 24001;
  function addApplication(job, candidate, quality, status, hold, created) {
    applications.push({
      id: `app-${job.id}-${candidate.id}`,
      publicId: `QR-${seq}`,
      jobId: job.id,
      candidateId: candidate.id,
      cvFileName: candidate.cvFileName,
      cvText: candidate.cvText,
      solution: solutionFor(job, quality),
      files: {},
      status,
      holdEvaluation: hold,
      notes: status === 'shortlisted' ? [{ at: created, by: job.managerId, text: 'Preliminary read is strong enough to discuss. Hiring decision is still open.' }] : [],
      history: hold ? [{ at: created, status: 'submitted', by: candidate.id }] : [{ at: created, status: 'submitted', by: candidate.id }, { at: created, status, by: job.managerId }],
      createdAt: created,
      submittedAt: created
    });
    seq += 1;
  }
  jobs.forEach((job) => {
    if (String(job.id).startsWith('job-mira-')) return;
    candidates.forEach((candidate, index) => {
      if (reserved.has(`${job.id}:${candidate.id}`)) return;
      if (job.id === 'job-experience' && candidate.id === 'u-arjun') return;
      let quality = 1;
      if (job.id === 'job-lending') {
        if (candidate.id === 'u-arjun' || candidate.id === 'u-neha') quality = 3;
        else if (candidate.id === 'u-rohan') quality = 2;
      } else if (index % 11 === 0) quality = 3;
      else if (index % 4 === 0) quality = 2;
      const status = job.id === 'job-quality' && candidate.id === 'u-sanjay' ? 'selected' : statuses[index % statuses.length];
      const created = new Date(Date.UTC(2026, 10, 1 + (index % 26), 4 + (index % 8), index % 60, 0)).toISOString();
      addApplication(job, candidate, quality, status, false, created);
    });
  });

  const pendingPairs = [
    ['job-credit-ops', 'u-divya'],
    ['job-data', 'u-tara']
  ];
  pendingPairs.forEach(([jobId, candidateId]) => {
    const job = jobs.find((item) => item.id === jobId);
    const candidate = candidates.find((item) => item.id === candidateId);
    const created = '2026-11-27T08:00:00.000Z';
    applications.push({
      id: `app-pending-${jobId}-${candidateId}`,
      publicId: `QR-${seq}`,
      jobId, candidateId,
      cvFileName: candidate.cvFileName,
      cvText: candidate.cvText,
      solution: solutionFor(job, 2),
      files: {},
      status: 'submitted',
      holdEvaluation: true,
      notes: [],
      history: [{ at: created, status: 'submitted', by: candidateId }],
      createdAt: created,
      submittedAt: created
    });
    seq += 1;
  });

  const draft = candidates.find((item) => item.id === 'u-harsh');
  applications.push({
    id: 'app-draft-harsh',
    publicId: `QR-${seq}`,
    jobId: 'job-supply',
    candidateId: draft.id,
    cvFileName: draft.cvFileName,
    cvText: draft.cvText,
    solution: { scope: 'Still thinking through the planning gap.', systems: '', recommended: '', workflow: '' },
    files: {},
    status: 'draft',
    holdEvaluation: true,
    notes: [],
    history: [],
    createdAt: '2026-11-27T09:00:00.000Z',
    submittedAt: ''
  });
  seq += 1;

  const admin = {
    id: 'u-admin', role: 'admin', username: 'admin', password: 'admin123', name: 'Platform Admin',
    email: 'admin@talentdesk.local', phone: '9800000001', designation: 'Platform Admin',
    status: 'active', termsAccepted: true, createdAt: '2026-11-01T04:30:00.000Z'
  };

  return {
    users: [admin, ...managers, ...candidates],
    companies,
    jobs,
    applications,
    nextNumber: seq
  };
}

function job(id, companyId, managerId, title, industry, department, minExp, maxExp, location, employmentType, vacancies, skillList, systems, overview, responsibilities, experience, skills, qualifications, additional, background, description, challenges, outcome, instructions, createdAt) {
  return {
    id, companyId, managerId, title, industry, department, minExp, maxExp, location, employmentType, vacancies,
    skillList, systems, status: 'published', createdAt, publishedAt: createdAt,
    jd: { overview, responsibilities, experience, skills, qualifications, additional },
    problem: { background, description, challenges, outcome, instructions },
    document: {
      name: `${id}-brief.txt`,
      text: `${title}\n\n${background}\n\n${description}\n\nWhat good looks like: ${outcome}`
    }
  };
}

const SEED = buildSeed();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SEED, CATALOG };
}
