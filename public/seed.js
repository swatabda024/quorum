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

function problemBrief(job) {
  return ((job.problem && job.problem.parts) || []).map((part) => `${part.label}. ${part.text}`).join(' ');
}

function solutionFor(job, quality) {
  const brief = problemBrief(job);
  const system = (job.systems && job.systems[0]) || 'the system of record';
  const other = (job.systems && job.systems[1]) || system;
  if (quality === 3) {
    return {
      overview: `Overview for ${job.title}. ${brief} I would keep the work inside ${job.department} at ${job.location}, and leave hiring and payroll out of it.`,
      systems: `System used: ${job.systems.join(', ')} is the record, not a side spreadsheet. I would read the last 90 days from ${system}, name an owner on each open item, and count what closed each week.`,
      workflow: `Workflow. Step 1. Confirm the brief with the ${job.department} lead. Step 2. Pull 90 days from ${system}. Step 3. Put the control in ${other} and name one owner. Step 4. Review the open items every week for 30 days. Step 5. Report whether the brief's ask is met.`
    };
  }
  if (quality === 2) {
    return {
      overview: `The ${job.title} work in ${job.department} is slower than it should be, and ownership is unclear.`,
      systems: `I would start with a shared tracker, then connect the work to ${system} once the steps are stable.`,
      workflow: `Meet the ${job.department} lead, list the open items, agree the first actions, and review them each month.`
    };
  }
  return {
    overview: 'I will try to help the team and improve the day to day work.',
    systems: 'We can use email and meetings.',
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
    { id: 'u-meera', role: 'manager', username: 'meera.iyer', password: 'manager123', name: 'Meera Iyer', email: 'meera.iyer@example.com', phone: '9845011122', designation: 'Cluster Head, Mira Bhayandar', companyId: 'co-axis', status: 'active', termsAccepted: true, createdAt: '2026-11-12T04:30:00.000Z' },
    { id: 'u-nalini', role: 'manager', username: 'nalini.deshpande', password: 'manager123', name: 'Nalini Deshpande', email: 'nalini.deshpande@example.com', phone: '9845055566', designation: 'Head of People and Credit Risk', companyId: 'co-northwind', status: 'active', termsAccepted: true, createdAt: '2026-11-12T04:30:00.000Z' },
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
    job('job-lending', 'co-northwind', 'u-nalini', 'Digital Lending Compliance Manager', 'Financial Services', 'Risk and Compliance', 8, 14, 'Mumbai', 'Full-time', 1,
      ['loan origination', 'KYC', 'regulatory writing', 'complaint handling', 'credit risk'],
      ['LOS', 'CKYC'],
      'Own the control framework for digital lending partners.',
      'Interpret digital lending expectations, design disclosure and consent controls, and work with credit, legal, operations, and technology.',
      '8 to 14 years in regulated lending, including time as a compliance manager.',
      'KYC, loan origination, regulatory writing, complaint handling, and credit risk.',
      'MBA or a degree in finance, law, or a related field.',
      'Comfort with supervisory reviews and internal audit.',
      [
        { label: "The situation", text: "Northwind Credit gives small loans through four partner apps. The customer applies on the app and the loan is approved there. In the last three months, many customers complained that they were charged a fee they never saw before saying yes, about 140 complaints (an example). The RBI (the banking regulator) will review our digital loans in three months." },
        { label: "Your task", text: "Your task is to make sure no loan is paid out unless the customer has clearly seen every fee and agreed to it, and that every complaint has an owner and is closed within 15 days. How would you set this up across all four partners?" },
        { label: "What to include in your answer", text: "Overview: What is going wrong, and what you would fix first.\nSystem used: The records and tools you would use, like the loan system (LOS), the Key Fact Statement (the one-page summary of a loan's costs), and a complaint tracker.\nWorkflow: Your steps, from checking a new partner, to showing fees and taking consent, to paying out the loan, to closing a complaint, and who owns each step." }
      ],
      '2026-11-16T05:30:00.000Z'),
    job('job-credit-ops', 'co-northwind', 'u-nalini', 'Credit Operations Lead', 'Financial Services', 'Operations', 7, 12, 'Hyderabad', 'Full-time', 2,
      ['loan origination', 'process design', 'vendor management', 'financial analysis'],
      ['LOS', 'CRM'],
      'Lead the team that clears credit exceptions before disbursement.',
      'Set the daily queue, the owner for aged exceptions, and the handoff to the loan origination system.',
      '7 to 12 years in credit operations or lending operations.',
      'Loan origination, process design, vendor management, and financial analysis.',
      'MBA preferred. A degree with operations experience will be considered.',
      'You will manage a team of twelve.',
      [
        { label: "The situation", text: "You lead a team of 12 in Hyderabad. Before a loan is paid out, your team fixes problems in the file, like a missing document or a name that does not match. Work arrives by email, so some files are picked up by two people and some by nobody. No one can see how old a file is. About 1 in 5 files is still open after two days (an example), and customers are waiting for their money." },
        { label: "Your task", text: "Your task is to set up a daily way of working where every file has one owner and very few stay open more than two days. How would you run the queue and your team?" },
        { label: "What to include in your answer", text: "Overview: The main reasons files get stuck, and your goal.\nSystem used: The tools you would use, like the loan system (LOS), a shared work queue instead of email, and the CRM (the customer record system).\nWorkflow: Your steps, from a file arriving, to giving it an owner, to fixing and checking it, to sending it for payout, including what happens after 6 pm." }
      ],
      '2026-11-18T05:30:00.000Z'),
    job('job-product', 'co-northwind', 'u-nalini', 'Product Analyst, Retail Lending', 'Financial Services', 'Product', 4, 8, 'Bengaluru', 'Full-time', 1,
      ['financial analysis', 'SQL', 'process design', 'stakeholder management'],
      ['SQL', 'CRM'],
      'Analyse drop-off in the retail lending journey and recommend one change.',
      'Write the question, pull the data, and sit with product and operations on the decision.',
      '4 to 8 years as a product or business analyst.',
      'Financial analysis, SQL, process design, and stakeholder management.',
      'B.Tech or MBA.',
      'The first brief is a 30 day drop-off study.',
      [
        { label: "The situation", text: "Customers apply for a personal loan online with Northwind Credit. Many start the form but never finish it. Most of them stop right after the step where they enter their income. About 4 in 10 applications started last month never reached a decision (an example). Nobody knows yet if the cause is the form itself, the documents we ask for, or a slow decision." },
        { label: "Your task", text: "Your task is to find out why people stop at the income step and recommend one change to test in the next 30 days. How would you find the cause and show whether your change worked?" },
        { label: "What to include in your answer", text: "Overview: The question you will answer, and the one change you would suggest.\nSystem used: The data and tools you would use, like application data pulled with SQL, the CRM (the customer record system), and a funnel chart (how many people pass each step).\nWorkflow: Your steps, from pulling the data, to agreeing the change with the product and operations teams, to measuring the result after 30 days." }
      ],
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
      [
        { label: "The situation", text: "Our Pune plant runs two shifts. The same type of defect keeps slipping past final inspection and reaching customers, about twice a month. When one shift finds a problem, it is passed on by word of mouth, so the next shift often does not know. Investigations usually stop at 'operator error', and defects are not coded the same way in SAP (the plant's main software)." },
        { label: "Your task", text: "Your task is to stop this defect reaching customers for 8 weeks in a row, and make sure both shifts know about every problem. How would you find the real cause and keep it from coming back?" },
        { label: "What to include in your answer", text: "Overview: What is going wrong, and your plan to fix it.\nSystem used: The tools you would use, like SAP, the quality system (QMS), clear defect codes, and a written shift handover sheet.\nWorkflow: Your steps, from finding a defect, to holding back the bad parts (containment), to finding the root cause, to checking that the fix works." }
      ],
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
      [
        { label: "The situation", text: "You plan the supply of three families of parts for our Chennai plant, with one planner and four buyers. Last quarter the production line stopped twice because a part ran out, even though the weekly plan said it was covered. The sales forecast and the suppliers' promised dates are in different files, and nobody matches them before the plan is fixed each week. Buyers also change dates by email, so SAP (the plant's main software) shows old dates." },
        { label: "Your task", text: "Your task is to build a weekly planning routine so the line does not stop for these parts next quarter. How would you make sure everyone plans from one correct number?" },
        { label: "What to include in your answer", text: "Overview: Why the plan went wrong, and what you would change.\nSystem used: The tools you would use, like SAP, the planning tool (APS), and a supplier promise tracker.\nWorkflow: Your weekly steps, from the forecast, to checking supplier dates, to safety stock (extra stock kept for emergencies), to the final plan, and who does each step." }
      ],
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
      [
        { label: "The situation", text: "You run two outpatient programmes, one in Delhi and one at a partner hospital. Each patient must be seen within a set range of dates (a visit window). Many visits are missed, and we only find out at month end, when it is too late to fix. The site tracker and the clinical system do not match, and the vendor's report arrives late." },
        { label: "Your task", text: "Your task is to cut missed visits by half within three months, and make sure every missed visit is caught and explained in the same week. How would you organise this?" },
        { label: "What to include in your answer", text: "Overview: Why visits are missed, and your goal.\nSystem used: The tools you would use, like the trial management system (CTMS), patient records (EMR), the site tracker and the vendor report.\nWorkflow: Your weekly steps, from booking a visit, to reminders, to chasing a missed visit, to the weekly review, and who owns each step." }
      ],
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
      [
        { label: "The situation", text: "Every week, clinic site leaders get a report on how their sites are doing. Someone builds it by copying numbers by hand from three different data downloads. Two different versions are going around, and nobody can rebuild either one. Even 'missed visit' is counted one way on one page and another way on the next." },
        { label: "Your task", text: "Your task is to build one weekly report with one clear definition for each measure, which the operations lead can refresh without asking you. How would you build it?" },
        { label: "What to include in your answer", text: "Overview: What is wrong with the current report, and what the new one will give site leaders.\nSystem used: The tools you would use, like SQL, the data warehouse (the central database), Python, and a dashboard tool.\nWorkflow: Your steps, from agreeing definitions with operations, to writing the queries, to checking the numbers, to handing the report over." }
      ],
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
      [
        { label: "The situation", text: "Patients at our Mumbai clinics raise complaints by phone, email and in person. Many complaints are marked closed after the first reply, but the real problem is not fixed, so the same patients complain again. After that first reply, nobody owns the complaint. The complaint categories change every month, so we cannot see trends, and the clinical team never hears about the common issues." },
        { label: "Your task", text: "Your task is to make sure every complaint has an owner and is truly fixed within 15 days, and that the clinical team sees the top issues every month. How would you set this up?" },
        { label: "What to include in your answer", text: "Overview: Why complaints come back, and your plan.\nSystem used: The tools you would use, like the CRM (where complaints are logged), patient records (EMR), one fixed list of complaint categories, and a monthly report.\nWorkflow: Your steps, from a complaint coming in, to giving it an owner, to fixing it and checking with the patient, to the monthly review with the clinical team." }
      ],
      '2026-11-23T05:30:00.000Z'),
    job('job-mira-bda', 'co-axis', 'u-meera', 'Business Development Associate', 'Financial Services', 'Retail Liabilities', 1, 3, 'Mira Bhayandar', 'Full-time', 12,
      ['stakeholder management', 'KYC', 'financial analysis'],
      ['CRM'],
      "Officer Sales are a part of the Bank's front-line sales force whose primary responsibility is to get new\ncustomers for the bank and explore new business opportunities. Officer Sales are responsible for selling\nbanking and investment products and services to customers based on their needs. They are also responsible\nfor handling customer queries to ensure customer satisfaction. This is a pure sales job and involves daily\ncustomer reach-outs & travelling",
      "ø Identify sales opportunities for both the Bank and third-party products by acquiring new customers\nand building new relationships.\nø Manage business relations with existing customers to increase the depth of existing relationships.\nø Achieve sales targets as assigned by the organization monthly as per Grade Matrix (BDE, Officer and\nAM Sales)\nø Record and track all engagement activities through the CRM system.\nø Comply with KYC/SEBI rules, regulations, and legislation governing the financial services industry",
      "1 - 3 Years",
      "For successful execution of the job, the candidate should possess the following:\nø Good communication (both verbal and written) skill in both English and the local language.\nø Excellent lead generation and conversion skill\nø� Ability to handle pressure and meet deadlines.\nø� Ability to work successfully as a part of a team.\nø� High sales orientation to meet the sales targets consistently. ø� Ensure resource should have the recommended Model Device and Android Version- Model 1-OPPO, VIVO, MI, 1+, Samsung and Realme. Android Version- 10/11/12/13.",
      "",
      "",
      [
        { label: "The situation", text: "You are a Business Development Associate at the Axis Bank branch in Mira Bhayandar. You bring in new customers, mainly savings accounts, and sell one more product (like a fixed deposit or insurance) to people who already bank with us. Your target this month is 25 new accounts (an example number). It is the 15th and you have opened only 8. You met many people but did not follow up with most, and their details are only in your phone." },
        { label: "Your task", text: "Your task is to plan the next 15 days to reach 25 accounts. How would you find new customers, follow up with people you already met, and sell one more product to existing customers?" },
        { label: "What to include in your answer", text: "Overview: Why you are behind, and your plan to catch up.\nSystem used: The tools you would use, like the bank's CRM (the system where every customer meeting is recorded), a daily call list, and a simple lead tracker.\nWorkflow: Your daily steps, from finding a lead, to the visit, to KYC (the customer's identity check), to opening the account and following up." }
      ],
      '2026-11-20T05:30:00.000Z'),
    job('job-mira-bda-new', 'co-axis', 'u-meera', 'Business Development Associate, first year', 'Financial Services', 'Retail Liabilities', 0, 1, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'KYC'],
      ['CRM'],
      "Officer Sales are a part of the Bank's front-line sales force whose primary responsibility is to get new\ncustomers for the bank and explore new business opportunities. Officer Sales are responsible for selling\nbanking and investment products and services to customers based on their needs. They are also responsible\nfor handling customer queries to ensure customer satisfaction. This is a pure sales job and involves daily\ncustomer reach-outs & travelling",
      "ø Identify sales opportunities for both the Bank and third-party products by acquiring new customers\nand building new relationships.\nø Manage business relations with existing customers to increase the depth of existing relationships.\nø Achieve sales targets as assigned by the organization monthly as per Grade Matrix (BDE, Officer and\nAM Sales)\nø Record and track all engagement activities through the CRM system.\nø Comply with KYC/SEBI rules, regulations, and legislation governing the financial services industry",
      "0 - 1 Years\nOfficer Sales-1 : Graduate with less than 1 year of experience",
      "For successful execution of the job, the candidate should possess the following:\nø Good communication (both verbal and written) skill in both English and the local language.\nø Excellent lead generation and conversion skill\nø� Ability to handle pressure and meet deadlines.\nø� Ability to work successfully as a part of a team.\nø� High sales orientation to meet the sales targets consistently. ø� Ensure resource should have the recommended Model Device and Android Version- Model 1-OPPO, VIVO, MI, 1+, Samsung and Realme. Android Version- 10/11/12/13.",
      "Officer Sales-1 : Graduate with less than 1 year of experience",
      "",
      [
        { label: "The situation", text: "You have just joined Axis Bank in Mira Bhayandar as a Business Development Associate. You have no customers yet. Your manager gives you one area near the branch: a market street with about 50 shops and two housing societies. You are asked to open your first 10 savings accounts this month (an example number). You do not know anyone in this area." },
        { label: "Your task", text: "Your task is to plan your first month. How would you find people who need a bank account, explain the account to them simply, and open 10 accounts with all papers complete?" },
        { label: "What to include in your answer", text: "Overview: Who you will approach first (shop owners, staff, families) and why.\nSystem used: What you would use, like the bank's CRM (where you record every person you meet), a daily visit list, and the account-opening app on your phone.\nWorkflow: Your steps, from the first visit, to explaining the account, to collecting KYC documents (the customer's ID and address proof), to opening the account and following up." }
      ],
      '2026-11-20T06:30:00.000Z'),
    job('job-mira-asha-58', 'co-axis', 'u-meera', 'ASHA Home Loan Sales Manager', 'Financial Services', 'Retail Lending', 5, 8, 'Mira Bhayandar', 'Full-time', 1,
      ['loan origination', 'stakeholder management', 'process design', 'regulatory writing'],
      ['SFDC', 'LOS'],
      "This role is responsible for achieving business goals within laid down compliance norms through adoption of transformation within Asha Home Loan business.\n\nDetails of the Role:\n\nDepartment\nRetail Lending\nGrade\nAM/DM/M\n\nSub-Department\nRetail Lending- ASHA Home Loan - Branch\nReporting (Business)\nM/SM/AVP\n\nLocation\nPan India\nReporting (Matrix)",
      "Business Goals and Profitability\nMeet assigned disbursement targets by sourcing Asha home loan business through designated branches.\nEnsure daily follow-up and engagement with branch staff to generate quality leads.\nCreate and convert the prospects for cross selling opportunities.\nSales and Channel Development\nSupport branch teams with product knowledge, sales pitches, and application processing.\nConduct regular visits and huddles with branch staff to improve lead conversion.\nCompliance and Risk Management\nEnsure accurate documentation and eligibility checks as per process guidelines.\nAdhere to internal and regulatory compliance requirements.\nCustomer Experience\nEngage with customers referred by branches to ensure prompt service and resolution.\nFacilitate smooth onboarding and address queries during the application process.\nDigital Adoption and Innovation\nEnsure use of Siddhi, MLP, Omega, and SFDC tools for lead tracking and conversion.",
      "5 - 8 Years",
      "Strong sales orientation\nProficiency in managing complex client relationships, diverse stakeholders\nCapability to handle pressure and meet deadlines\nSkill in managing large, geographically spread team; coaching and mentoring team members\nCompetence in managing within a dynamic, priority-setting environment\nStrong risk and compliance mindset\nAdept at communication and interpersonal skills",
      "Graduation/post-graduation from a recognized institute\n2+ sales experience (secured products preferred) with at least 0-2 years in Home Loan and LAP (preferably affordable housing loans).",
      "",
      [
        { label: "The situation", text: "You manage ASHA home loans (Axis Bank's home loans for lower-income families) through 5 branches around Mira Bhayandar. Your leads come from the staff in these branches. Your target this month is Rs 4 crore of loans paid out (an example). With 10 days left, you are at Rs 1.5 crore. Two branches send almost no leads, and many files are stuck because documents are missing or the customer was found not eligible too late." },
        { label: "Your task", text: "Your task is to get all 5 branches sending good leads and to move more files to disbursal (loan paid to the customer) this month. How would you work with the branch staff and clear the stuck files?" },
        { label: "What to include in your answer", text: "Overview: Why business is low, and your plan for the month.\nSystem used: The tools you would use, like SFDC (the system where leads are tracked), the loan system, and one lead list shared with the branches.\nWorkflow: Your steps, from the branch meeting, to the lead, to the eligibility check, to documents, to approval and disbursal, and who does each step." }
      ],
      '2026-11-20T07:30:00.000Z'),
    job('job-mira-asha-24', 'co-axis', 'u-meera', 'ASHA Home Loan Sales Manager', 'Financial Services', 'Retail Lending', 2, 4, 'Mira Bhayandar', 'Full-time', 1,
      ['loan origination', 'stakeholder management', 'process design'],
      ['SFDC', 'LOS'],
      "This role is responsible for achieving business goals within laid down compliance norms through adoption of transformation within Asha Home Loan business.\n\nDetails of the Role:\n\nDepartment\nRetail Lending\nGrade\nAM/DM/M\n\nSub-Department\nRetail Lending- ASHA Home Loan - Branch\nReporting (Business)\nM/SM/AVP\n\nLocation\nPan India\nReporting (Matrix)",
      "Business Goals and Profitability\nMeet assigned disbursement targets by sourcing Asha home loan business through designated branches.\nEnsure daily follow-up and engagement with branch staff to generate quality leads.\nCreate and convert the prospects for cross selling opportunities.\nSales and Channel Development\nSupport branch teams with product knowledge, sales pitches, and application processing.\nConduct regular visits and huddles with branch staff to improve lead conversion.\nCompliance and Risk Management\nEnsure accurate documentation and eligibility checks as per process guidelines.\nAdhere to internal and regulatory compliance requirements.\nCustomer Experience\nEngage with customers referred by branches to ensure prompt service and resolution.\nFacilitate smooth onboarding and address queries during the application process.\nDigital Adoption and Innovation\nEnsure use of Siddhi, MLP, Omega, and SFDC tools for lead tracking and conversion.",
      "2 - 4 Years",
      "Strong sales orientation\nProficiency in managing complex client relationships, diverse stakeholders\nCapability to handle pressure and meet deadlines\nSkill in managing large, geographically spread team; coaching and mentoring team members\nCompetence in managing within a dynamic, priority-setting environment\nStrong risk and compliance mindset\nAdept at communication and interpersonal skills",
      "Graduation/post-graduation from a recognized institute\n2+ sales experience (secured products preferred) with at least 0-2 years in Home Loan and LAP (preferably affordable housing loans).",
      "",
      [
        { label: "The situation", text: "You handle ASHA home loans (Axis Bank's home loans for lower-income families) for the Mira Bhayandar branch. Branch staff send you customers who want to buy a home. Many are self-employed, like shopkeepers or drivers, and have no salary slip. Last week 9 customers were referred (an example). Two applications were started before anyone checked if the customer could get the loan, and both were later rejected. The customers and the branch were upset." },
        { label: "Your task", text: "Your task is to handle a new referral the right way: a self-employed shopkeeper who wants a Rs 15 lakh loan (an example). How would you check early if he can get the loan, collect the right papers, and keep him updated until the loan is approved?" },
        { label: "What to include in your answer", text: "Overview: What goes wrong today, and how your way avoids it.\nSystem used: The tools you would use, like SFDC (where leads are tracked), the loan system, and a document checklist.\nWorkflow: Your steps, from the first call, to the meeting, to the eligibility check (income, property, credit score), to documents, to submitting the file and following up." }
      ],
      '2026-11-20T08:30:00.000Z'),
    job('job-mira-cbrm-24', 'co-axis', 'u-meera', 'Corporate Banking Relationship Manager', 'Financial Services', 'Commercial Banking', 2, 4, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'credit risk', 'financial analysis', 'KYC'],
      ['CRM'],
      "The Relationship Manager will be responsible for nurturing corporate client relationships through continuous client engagements and risk profiling. The RM will be responsible for identification of potential customers and providing them customized solutions as per their requirements. The position entails client management and acquisition with a key focus on expanding the Asset under Management. Key capabilities include working in a dynamic and fast-paced environment with cross-functional teams to design, collaborate with multiple stakeholders and provide tailored investment products aligned to customer needs. The centre of all client engagements will be to ensure superior customer experience.",
      "Acquire new to bank SME customers by providing corporate banking solutions while maintaining high service standards\nMaintain complete customer profile including the risk profile, demographics and assets in the bank\nEnrich relationships and garner higher wallet share through customer engagement activities and increase customer stickiness by offering corporate banking products like Tax payment, Internet Banking, trade products, CMS etc.\nDeepen the existing relationships by providing them Corporate solutions like Trade and Forex, CMS and SME Loans\nIdentify potential customers who can be sold tailored products to enhance product penetration\nAcquire new customers by converting referral leads\nAchieve targets as assigned by the organization on a monthly basis\nRecord and track all engagement activities through the CRM system\nCoordinate with Service Team to resolve any issue raised by the client\nComply with KYC/SEBI rules, regulations, and legislation governing the Bank",
      "2 - 4 Years\nExperience in Business Banking, Treasury and Foreign exchange field is preferred",
      "Client relationship management: Strong interpersonal skills to build and maintain high trust and long term relationship with clients\nCommunication: Excellent verbal and communication skills for conveying complex concepts clearly\nSales and Negotiation Skills: Proven track record in sales, with the ability to meet and exceed targets.\nFinancial Acumen: In-depth understanding of banking products, services, and financial markets. Ability to analyse financial statements and provide sound financial advice.\nProblem-Solving Abilities: Strong analytical and problem-solving skills to address client needs and challenges.",
      "Optimal qualification for success on the job is:\nGraduate/ Post-Graduate from a recognized institute\nExperience in Business Banking, Treasury and Foreign exchange field is preferred",
      "For successful execution of the job, the candidate should possess the following:\nKnowledge of banking products and services\nAbility to manage complex client situations\nGood communication (both verbal and written) skill in both English and the local language\nAbility to handle pressure and meet deadlines\nGood networking and relationship building skills.",
      [
        { label: "The situation", text: "You are a Relationship Manager for small and medium businesses at Axis Bank, Mira Bhayandar. This quarter you must bring in 6 businesses that do not bank with Axis yet (an example number). You have 15 referral leads from existing clients, like a textile trader and a machine-parts maker. Most of them already use another bank and are fairly happy there." },
        { label: "Your task", text: "Your task is to win at least 6 of them this quarter. How would you choose which leads to go after, convince them to move to Axis Bank, and set them up correctly?" },
        { label: "What to include in your answer", text: "Overview: How you would pick leads and what you would offer.\nSystem used: The tools you would use, like the bank's CRM (where client meetings are recorded), the client's financial statements, and a client profile (business details and how risky the client is).\nWorkflow: Your steps, from the first call, to understanding the business, to offering products like a current account, CMS (a service to collect and make payments) or a business loan, to KYC (the identity check of the business and its owners) and account opening." }
      ],
      '2026-11-21T04:30:00.000Z'),
    job('job-mira-cbrm-79', 'co-axis', 'u-meera', 'Corporate Banking Relationship Manager', 'Financial Services', 'Commercial Banking', 7, 9, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'credit risk', 'financial analysis', 'loan origination'],
      ['CRM'],
      "The Relationship Manager will be responsible for nurturing corporate client relationships through continuous client engagements and risk profiling. The RM will be responsible for identification of potential customers and providing them customized solutions as per their requirements. The position entails client management and acquisition with a key focus on expanding the Asset under Management. Key capabilities include working in a dynamic and fast-paced environment with cross-functional teams to design, collaborate with multiple stakeholders and provide tailored investment products aligned to customer needs. The centre of all client engagements will be to ensure superior customer experience.",
      "Acquire new to bank SME customers by providing corporate banking solutions while maintaining high service standards\nMaintain complete customer profile including the risk profile, demographics and assets in the bank\nEnrich relationships and garner higher wallet share through customer engagement activities and increase customer stickiness by offering corporate banking products like Tax payment, Internet Banking, trade products, CMS etc.\nDeepen the existing relationships by providing them Corporate solutions like Trade and Forex, CMS and SME Loans\nIdentify potential customers who can be sold tailored products to enhance product penetration\nAcquire new customers by converting referral leads\nAchieve targets as assigned by the organization on a monthly basis\nRecord and track all engagement activities through the CRM system\nCoordinate with Service Team to resolve any issue raised by the client\nComply with KYC/SEBI rules, regulations, and legislation governing the Bank",
      "7 - 9 Years\nExperience in Business Banking, Treasury and Foreign exchange field is preferred",
      "Client relationship management: Strong interpersonal skills to build and maintain high trust and long term relationship with clients\nCommunication: Excellent verbal and communication skills for conveying complex concepts clearly\nSales and Negotiation Skills: Proven track record in sales, with the ability to meet and exceed targets.\nFinancial Acumen: In-depth understanding of banking products, services, and financial markets. Ability to analyse financial statements and provide sound financial advice.\nProblem-Solving Abilities: Strong analytical and problem-solving skills to address client needs and challenges.",
      "Optimal qualification for success on the job is:\nGraduate/ Post-Graduate from a recognized institute\nExperience in Business Banking, Treasury and Foreign exchange field is preferred",
      "For successful execution of the job, the candidate should possess the following:\nKnowledge of banking products and services\nAbility to manage complex client situations\nGood communication (both verbal and written) skill in both English and the local language\nAbility to handle pressure and meet deadlines\nGood networking and relationship building skills.",
      [
        { label: "The situation", text: "You are a senior Relationship Manager at Axis Bank, Mira Bhayandar, looking after about 25 business clients (an example). Most use only a current account with us, and take loans, trade finance (loans for buying and selling goods) and forex (foreign exchange) from other banks. Last month one of your biggest clients, a chemicals exporter, moved part of its money to another bank because a forex request took too long with us." },
        { label: "Your task", text: "Your task is to keep this exporter and grow the business you get from all 25 clients over the next six months. How would you win back the exporter's trust and sell more to the rest?" },
        { label: "What to include in your answer", text: "Overview: What is going wrong, and your plan for the exporter and the rest.\nSystem used: The tools you would use, like the CRM (the bank's client record system), client financial statements, and a plan per client (what they use with us, what they use elsewhere, how risky they are).\nWorkflow: Your steps, from reviewing all clients, to meeting the exporter, to working with the service and forex teams, to a monthly client review." }
      ],
      '2026-11-21T05:30:00.000Z'),
    job('job-mira-bro-79', 'co-axis', 'u-meera', 'Branch Relationship Officer', 'Financial Services', 'Branch Banking', 7, 9, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'complaint handling', 'KYC', 'loan origination'],
      ['CRM'],
      "As a part of the branch banking team, Branch Relationship Officers (BROs) are responsible for providing financial solutions to customer by offering bank’s products, providing service to existing and New To bank customers in the branch and adding new customers through referral generation activities and customer visits.\nThey will be required to use their communication skills to add new customers and Cross Sell of Bank products.\nAs part of daily cadence, BROs are required to engage with existing customers of Bank which are mapped to their portfolio for offering additional products of the bank as per the need of the customer.\nBROs are expected to process customer transactions and Service requests within defined turnaround time (TAT) and ensure end to end closure.\nBROs may also be posted as teller as per organization’s requirements for processing cash transactions of customers.\nBROs shall introduce customers to alternate channels of banking such as Internet Banking, mobile banking, Whatsapp banking wherever possible",
      "Offering solutions and Cross selling Bank’s retail banking and third party products as per assigned budgets. (Eg. Life insurance, General insurance, Mutual Funds, Loans etc.)\nAchieve Business budgets as assigned by the organization on a monthly basis consistently.\nGenerating referrals and leads of new customers for sale of bank’s products.\nPromoting bank’s products by taking part in marketing activities and customer visits outside the branch.\nContact existing customers for bringing in more deposits and cross selling of bank’s products.\nTimely and accurate processing of customer transactions and requests.\nHandle customer queries and provide correct solutions to ensure there are no customer complaints.\nFollow all compliance guidelines (regulatory and legislative) for each activity released from time to time.\nEnsure that all audit requirements of the bank are met optimum audit rating.\nComplete all mandatory certifications required for the role (EUIN, SP Certification etc.)\nComplete all learning activities/ trainings conducted by the bank from time to time.\nDaily entry of interaction with customers in bank’s CRM system.\nParticipate and follow all initiatives/ Campaigns/ Drives that are undertaken by the bank from time to time",
      "7 - 9 Years\nGraduation/ Post-Graduation from a recognized institute",
      "Customer Service Skills – Excellent communication and interpersonal skills to interact effectively with customers\nRegulatory Knowledge – Familiarity with KYC (Know Your Customer), AML (Anti-Money Laundering), and other compliance requirements\nSales and negotiation - Ability to sell financial products and services\nAttention to detail – High level of accuracy in handling cash transactions and financial documents",
      "Optimal qualification for success on the job is:\nGraduation/ Post-Graduation from a recognized institute",
      "For successful execution of the job, the candidate should possess the following:\nKnowledge of banking regulations and norms\nMaintain a high level of knowledge of banking products and services\nGood communication (both verbal and written) skill in both English and the local language\nAbility to handle pressure and meet deadlines\nGood networking and relationship building skills.",
      [
        { label: "The situation", text: "You are a Branch Relationship Officer at the Axis Bank branch in Mira Bhayandar. About 300 existing customers are assigned to you (an example number). In the last two months, several of them moved large amounts out of their accounts, mostly into fixed deposits at other banks or mutual funds bought elsewhere. Your deposit target for this month is now at risk." },
        { label: "Your task", text: "Your task is to stop money leaving and bring deposits back from your assigned customers this month. How would you decide whom to contact first, and what would you offer each of them?" },
        { label: "What to include in your answer", text: "Overview: Why money is leaving, and your plan to stop it.\nSystem used: The tools you would use, like the CRM (the bank's customer record system), account statements, a list of large withdrawals, and the bank's products (fixed deposit, mutual funds, insurance).\nWorkflow: Your steps, from making the priority list, to calling or meeting each customer, to offering the right product and explaining it honestly, to recording it in the CRM and following up." }
      ],
      '2026-11-21T06:30:00.000Z'),
    job('job-mira-bro-58', 'co-axis', 'u-meera', 'Branch Relationship Officer', 'Financial Services', 'Branch Banking', 5, 8, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'complaint handling', 'KYC'],
      ['CRM'],
      "As a part of the branch banking team, Branch Relationship Officers (BROs) are responsible for providing financial solutions to customer by offering bank’s products, providing service to existing and New To bank customers in the branch and adding new customers through referral generation activities and customer visits.\nThey will be required to use their communication skills to add new customers and Cross Sell of Bank products.\nAs part of daily cadence, BROs are required to engage with existing customers of Bank which are mapped to their portfolio for offering additional products of the bank as per the need of the customer.\nBROs are expected to process customer transactions and Service requests within defined turnaround time (TAT) and ensure end to end closure.\nBROs may also be posted as teller as per organization’s requirements for processing cash transactions of customers.\nBROs shall introduce customers to alternate channels of banking such as Internet Banking, mobile banking, Whatsapp banking wherever possible",
      "Offering solutions and Cross selling Bank’s retail banking and third party products as per assigned budgets. (Eg. Life insurance, General insurance, Mutual Funds, Loans etc.)\nAchieve Business budgets as assigned by the organization on a monthly basis consistently.\nGenerating referrals and leads of new customers for sale of bank’s products.\nPromoting bank’s products by taking part in marketing activities and customer visits outside the branch.\nContact existing customers for bringing in more deposits and cross selling of bank’s products.\nTimely and accurate processing of customer transactions and requests.\nHandle customer queries and provide correct solutions to ensure there are no customer complaints.\nFollow all compliance guidelines (regulatory and legislative) for each activity released from time to time.\nEnsure that all audit requirements of the bank are met optimum audit rating.\nComplete all mandatory certifications required for the role (EUIN, SP Certification etc.)\nComplete all learning activities/ trainings conducted by the bank from time to time.\nDaily entry of interaction with customers in bank’s CRM system.\nParticipate and follow all initiatives/ Campaigns/ Drives that are undertaken by the bank from time to time",
      "5 - 8 Years\nGraduation/ Post-Graduation from a recognized institute",
      "Customer Service Skills – Excellent communication and interpersonal skills to interact effectively with customers\nRegulatory Knowledge – Familiarity with KYC (Know Your Customer), AML (Anti-Money Laundering), and other compliance requirements\nSales and negotiation - Ability to sell financial products and services\nAttention to detail – High level of accuracy in handling cash transactions and financial documents",
      "Optimal qualification for success on the job is:\nGraduation/ Post-Graduation from a recognized institute",
      "For successful execution of the job, the candidate should possess the following:\nKnowledge of banking regulations and norms\nMaintain a high level of knowledge of banking products and services\nGood communication (both verbal and written) skill in both English and the local language\nAbility to handle pressure and meet deadlines\nGood networking and relationship building skills.",
      [
        { label: "The situation", text: "Every day about 80 customers walk into the Axis Bank branch in Mira Bhayandar (an example number) to deposit cash, update a passbook or fix a small issue. Most of them leave as soon as their work is done. Very few are offered anything else, and almost none are asked for referrals (names of friends or family who may need a bank product). Your monthly target for insurance and mutual funds is behind." },
        { label: "Your task", text: "Your task is to turn these daily branch visits into sales and referrals this month, while selling each customer only what suits them. How would you do it?" },
        { label: "What to include in your answer", text: "Overview: Your plan to use walk-in visits better.\nSystem used: The tools you would use, like the CRM (the bank's customer record system), the customer's account history, and a referral register (a list of the names customers give you).\nWorkflow: Your steps, from greeting a walk-in customer, to a short chat about their needs, to offering a product, to completing the forms, to recording it in the CRM and following up." }
      ],
      '2026-11-21T07:30:00.000Z'),
    job('job-mira-bro-24', 'co-axis', 'u-meera', 'Branch Relationship Officer', 'Financial Services', 'Branch Banking', 2, 4, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'KYC', 'complaint handling'],
      ['CRM'],
      "As a part of the branch banking team, Branch Relationship Officers (BROs) are responsible for providing financial solutions to customer by offering bank’s products, providing service to existing and New To bank customers in the branch and adding new customers through referral generation activities and customer visits.\nThey will be required to use their communication skills to add new customers and Cross Sell of Bank products.\nAs part of daily cadence, BROs are required to engage with existing customers of Bank which are mapped to their portfolio for offering additional products of the bank as per the need of the customer.\nBROs are expected to process customer transactions and Service requests within defined turnaround time (TAT) and ensure end to end closure.\nBROs may also be posted as teller as per organization’s requirements for processing cash transactions of customers.\nBROs shall introduce customers to alternate channels of banking such as Internet Banking, mobile banking, Whatsapp banking wherever possible",
      "Offering solutions and Cross selling Bank’s retail banking and third party products as per assigned budgets. (Eg. Life insurance, General insurance, Mutual Funds, Loans etc.)\nAchieve Business budgets as assigned by the organization on a monthly basis consistently.\nGenerating referrals and leads of new customers for sale of bank’s products.\nPromoting bank’s products by taking part in marketing activities and customer visits outside the branch.\nContact existing customers for bringing in more deposits and cross selling of bank’s products.\nTimely and accurate processing of customer transactions and requests.\nHandle customer queries and provide correct solutions to ensure there are no customer complaints.\nFollow all compliance guidelines (regulatory and legislative) for each activity released from time to time.\nEnsure that all audit requirements of the bank are met optimum audit rating.\nComplete all mandatory certifications required for the role (EUIN, SP Certification etc.)\nComplete all learning activities/ trainings conducted by the bank from time to time.\nDaily entry of interaction with customers in bank’s CRM system.\nParticipate and follow all initiatives/ Campaigns/ Drives that are undertaken by the bank from time to time",
      "2 - 4 Years\nGraduation/ Post-Graduation from a recognized institute",
      "Customer Service Skills – Excellent communication and interpersonal skills to interact effectively with customers\nRegulatory Knowledge – Familiarity with KYC (Know Your Customer), AML (Anti-Money Laundering), and other compliance requirements\nSales and negotiation - Ability to sell financial products and services\nAttention to detail – High level of accuracy in handling cash transactions and financial documents",
      "Optimal qualification for success on the job is:\nGraduation/ Post-Graduation from a recognized institute",
      "For successful execution of the job, the candidate should possess the following:\nKnowledge of banking regulations and norms\nMaintain a high level of knowledge of banking products and services\nGood communication (both verbal and written) skill in both English and the local language\nAbility to handle pressure and meet deadlines\nGood networking and relationship building skills.",
      [
        { label: "The situation", text: "You are a Branch Relationship Officer at Axis Bank, Mira Bhayandar. You handle customer requests at the branch, like address changes, cheque books and new debit cards, and you also have a monthly sales target. Last month some requests were delayed by more than a week, and 4 customers complained (an example number). Because you spent so much time fixing these, your sales were low." },
        { label: "Your task", text: "Your task is to organise your work so every request is done on time with no complaints, and you still meet your sales target. How would you plan your day and week?" },
        { label: "What to include in your answer", text: "Overview: Why requests get delayed, and your plan to fix it.\nSystem used: The tools you would use, like the CRM (the bank's customer record system), the branch request register (the list of open customer requests), and a daily to-do list.\nWorkflow: Your steps, from taking a request, to checking the documents, to getting it done, to updating the customer, plus the fixed time each day you keep for sales calls." }
      ],
      '2026-11-21T08:30:00.000Z'),
    job('job-mira-casa', 'co-axis', 'u-meera', 'CASA Sales Manager', 'Financial Services', 'Retail Liabilities', 7, 9, 'Mira Bhayandar', 'Full-time', 1,
      ['stakeholder management', 'KYC', 'process design'],
      ['CRM'],
      "Sales Managers (SM) are a part of the Bank's sales force whose primary responsibility is to get new customers for the bank and explore new business opportunities. SMs manage a team of business development executives responsible for selling current accounts and savings (CASA) accounts to customers based on their needs. They will ensure mapping of market and customers according to their need and handle queries to ensure customer satisfaction",
      "Achieve sales targets through direct efforts and by managing a team of business development executives\nIdentify sales opportunities for the CASA products by acquiring new customers and building new relationships\nManage business relations with existing customers to increase the depth of existing relationships\nEnsure timely servicing of leads received and resolution of discrepancies raised during application process\nRecord and track all engagement activities through the CRM system\nPrepare and ensure implementation of sourcing, activation, implementation, coaching and mentoring plan for the BDEs\nComply with KYC/SEBI rules, regulations, and legislation governing the financial services industry",
      "7 - 9 Years",
      "Communication: Excellent verbal and written communications skills for interacting with team members and customers\nSales and negotiation: Strong negotiation skills to close deals and meet targets\nCustomer Service: Ensuring that the sales team provides excellent customer service and addresses customer inquiries and complaints effectively\nProblem Solving: Identifying issues and developing effective solutions to overcame obstacles",
      "Optimal qualification for success on the job is:\nGraduation/ Post Graduation from a recognized university",
      "For successful execution of the job, the candidate should possess the following:\nGood communication (both verbal and written) skill in both English and the local language\nExcellent lead generation and conversion skill\nAbility to handle pressure and meet deadlines\nHigh sales orientation to meet the sales targets consistently\nAbility to manage complex client situations\nAbility to coach and mentor others\nAbility to manage risk and uncertainty for self and team within a dynamic priority-setting environment.",
      [
        { label: "The situation", text: "You lead a team of 6 sales executives at Axis Bank, Mira Bhayandar, who open savings and current accounts. Last month the team opened 120 accounts, but only 70 of them received any money (an example). 15 applications are stuck because of KYC errors (mistakes in the customer's ID or address papers). Two executives bring most of the business, and the other four are far behind." },
        { label: "Your task", text: "Your task is to coach your team so that more accounts are opened, more of them get money in, and fewer get stuck. How would you run your team next month?" },
        { label: "What to include in your answer", text: "Overview: What is going wrong, and your plan for the team.\nSystem used: The tools you would use, like the CRM (where every lead and account is recorded), a daily team scorecard, and a list of stuck applications.\nWorkflow: Your steps, from the morning team meeting, to sharing out leads, to checking forms before they are sent, to following up for the first deposit, to weekly one-to-one coaching." }
      ],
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
    solution: { overview: 'Still thinking through the planning gap.', systems: '', workflow: '' },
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

function job(id, companyId, managerId, title, industry, department, minExp, maxExp, location, employmentType, vacancies, skillList, systems, overview, responsibilities, experience, skills, qualifications, additional, parts, createdAt) {
  const brief = (parts || []).map((part) => `${part.label}\n${part.text}`).join('\n\n');
  return {
    id, companyId, managerId, title, industry, department, minExp, maxExp, location, employmentType, vacancies,
    skillList, systems, status: 'published', createdAt, publishedAt: createdAt,
    jd: { overview, responsibilities, experience, skills, qualifications, additional },
    problem: { parts },
    document: {
      name: `${id}-brief.txt`,
      text: `${title}\n\n${brief}`
    }
  };
}

const SEED = buildSeed();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SEED, CATALOG };
}
