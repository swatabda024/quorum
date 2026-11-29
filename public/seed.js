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
        { label: 'What the supervisor will open', text: 'Four digital-lending partners are sanctioning loans where the fee or the consent does not match the Key Fact Statement. Last quarter, 140 complaints named a charge the customer had not seen before sanction.' },
        { label: 'Where the file slips through', text: 'Cooling-off is a desk diary. The loan origination system does not stop a sanction when the disclosure is incomplete, and partner onboarding is still an email thread with no single owner.' },
        { label: 'Before the review', text: 'An incomplete disclosure cannot disburse, and each complaint has an owner and closes inside 15 days.' }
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
        { label: 'Before 6 pm', text: 'Twelve people in Hyderabad clear credit exceptions before the disbursement cut-off. About 18 percent of files are still open after two days.' },
        { label: 'What the inbox hides', text: 'The queue is email, so the same file is picked up twice and some are missed. After 6 pm there is no owner, and the loan system does not show how old a case is. Within 60 days, files older than two days should be under 5 percent, one owner each.' }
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
        { label: 'Where applicants stop', text: 'In the Bengaluru retail lending journey, 42 percent of applications started last month never reached a decision. They stop after the income step.' },
        { label: 'The one change to test', text: 'Product cannot tell whether the form, the document ask, or a slow decision caused it. The two event tools use different names for the same step, and nobody owns the weekly read. Name one change, and the measure that shows whether drop-off after income fell within 30 days.' }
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
        { label: 'What escaped', text: 'The Pune plant runs two shifts. The same defect family leaves final inspection about twice a month.' },
        { label: 'What the next shift cannot see', text: 'Containment is spoken, so the other shift never hears it. Root cause stops at the operator, and SAP has no defect code the team trusts.' },
        { label: 'Eight clean weeks', text: 'That family does not escape for 8 weeks. Each case has a code, an owner, and a handover the other shift can read.' }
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
        { label: 'The part the plan said was covered', text: 'Chennai plans three component families with one planner and four buyers. Last quarter the line stopped twice for a part the weekly plan marked as covered.' },
        { label: 'One number at the freeze', text: 'The forecast and the vendor promise are different files, and nobody reconciles them before the freeze. Safety stock is a habit, and email overwrites the SAP date. Next quarter, those three families have no unplanned stop, and the freeze uses one number.' }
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
        { label: 'Windows missed', text: 'Two outpatient programmes, Delhi and one partner hospital, are missing visit windows. The miss shows up only when the month is already closed.' },
        { label: 'Why month-end is too late', text: 'The site tracker and the clinical system disagree, and the vendor report arrives after the window can no longer be recovered. No one owns an overdue visit that day.' },
        { label: 'A reason the same week', text: 'Cut missed windows by half in one quarter, and record a reason code in the week the window was missed.' }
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
        { label: 'Two packs, three exports', text: 'Site leaders decide from a weekly pack nobody can rebuild. It is copied by hand from three exports, and two versions are in circulation.' },
        { label: 'One definition operations can refresh', text: 'A missed visit means one thing on the slide and another in the clinical system, depending on who built the page. One definition, one query, and a pack the operations lead can refresh without asking for a new slide.' }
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
        { label: 'The complaint that comes back', text: 'Patients at the Mumbai clinics raise the same complaint again because the first one was closed in the inbox. After the acknowledgement there is no owner, and clinical operations never sees the theme.' },
        { label: 'A list that can hold a trend', text: 'Categories change every month, so a trend is not real. Hold one category list, and close the median complaint inside 15 days, with the theme visible to the clinical team.' }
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
        { label: 'Ninety visits, eleven accounts', text: 'Twelve officer seats at Mira Bhayandar carry a monthly grade target for new customers and a deeper book on people who already bank here. Investment conversations sit under KYC and SEBI rules. Figures here are illustrative. Last month the team logged about 90 visits and opened 11 relationships.' },
        { label: 'The relationship the CRM never saw', text: 'About 30 of those visits were the same household called twice. The lead lived in a personal note and reached the CRM the next day, if at all. Two investment conversations went ahead before KYC was complete.' },
        { label: 'Same-day log', text: 'Every visit is in the CRM the same day, with one owner, a KYC status, and a weekly conversion count the cluster head can open.' }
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
        { label: 'Forty doors, six names', text: 'This officer has under a year in the job and no existing customers to lean on. The month is new relationships only, in Mira Bhayandar. In a sample week they knocked about 40 doors and could name 6 the next morning. None were in the CRM before the second visit, so two officers covered the same lane.' },
        { label: 'What a manager can coach on Friday', text: 'KYC was checked only after a product had already been promised. By Friday the CRM should show who was met, what was offered, and whether KYC is still open.' }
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
        { label: 'Four crore through the branch', text: 'This 5–8 year seat takes ASHA home-loan leads from Mira Bhayandar branch staff, not from a personal book. The illustrative disbursement target is ₹4 crore this month. Eligibility and documents are this manager’s job, inside the process.' },
        { label: 'Six leads with no owner', text: 'Fourteen leads left Monday’s huddle. Six have no owner. Three files wait on a document that is not visible in Siddhi, MLP, Omega, or SFDC, and eligibility was checked after the application had already started.' },
        { label: 'Eligibility before the application', text: 'Each lead has an owner, an eligibility result before the application moves, and a next step the branch and this manager both see.' }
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
        { label: 'Nine referrals on chat', text: 'The 2–4 year ASHA seat at Mira Bhayandar is still the person who turns a branch referral into a complete affordable-housing file. There is no second manager on the next shift. Last week 9 referrals arrived on chat. Four were already in process. Two applications started before anyone checked eligibility.' },
        { label: 'The next shift’s list', text: 'The next shift could not see which doors had been visited. One shared lead list for this branch, with eligibility marked before the application moves.' }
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
        { label: 'Eight new SMEs', text: 'This 2–4 year relationship manager at Mira Bhayandar is asked for 8 new-to-bank SMEs this quarter, illustrative, in the ₹10–250 crore turnover band the commercial brief describes. Every product conversation is supposed to sit next to a risk profile.' },
        { label: 'The meeting with no profile', text: 'Risk, assets, and the next product live in three notes. Last month a trade pitch went out before entity KYC was complete. Acquisition, wallet share, and referrals are three targets, and none shows whether the profile is finished.' },
        { label: 'One record before the next call', text: 'One profile per relationship, with the risk view and the open product on it, read every week.' }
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
        { label: 'Twenty-five groups, one memory', text: 'This 7–9 year relationship manager already holds about 25 SME groups around Mira Bhayandar, illustrative, across trade, CMS, and loans. Wallet-share conversations happen from memory, and the risk note is written after the product is sold.' },
        { label: 'A book a colleague can open', text: 'A colleague covering leave cannot see which client is waiting on a forex limit. Each week, every client has a risk note, an open product, and a dated next step.' }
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
        { label: 'Counter, teller, and the audit file', text: 'The 7–9 year relationship officer at Mira Bhayandar serves the counter, carries a monthly product budget, and can be posted as teller. About 400 households are mapped to the seat, illustrative.' },
        { label: 'Twenty-two requests that vanished', text: 'Last week 22 counter requests were closed out loud and 6 customers were called twice, once from the counter and once from a visit. Two cash differences sat outside that day’s audit trail because the CRM entry was never made.' },
        { label: 'Marked before the sample', text: 'Each request ends with a next step, marked counter or visit, before the audit sample is drawn.' }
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
        { label: 'The budget with no names', text: 'This 5–8 year officer keeps counter service and the product budget in the same day. The illustrative month is ₹40 lakh of deposits and cross-sell. Requests taken at the counter are answered and never written down, so the budget has no customer to return to.' },
        { label: 'Twice a week, one list', text: 'One list of open requests, each marked counter or visit, reviewed twice a week.' }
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
        { label: 'Said at the counter, gone by morning', text: 'The 2–4 year officer is the person the Mira Bhayandar customer meets. There is no queue owner behind them. Queries are answered out loud, and the next morning nobody knows which product was offered. Visits and counter work are remembered differently, so the same lead is logged twice across the branch.' },
        { label: 'No personal spreadsheet', text: 'Every conversation this officer owns is visible the next morning, with the product and the open question, without a personal spreadsheet.' }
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
        { label: 'One hundred and twenty sourced, seventy live', text: 'The CASA manager at Mira Bhayandar sells current and savings accounts personally and through business development executives. An illustrative month is 120 accounts sourced and 70 activated.' },
        { label: 'Fifteen files past the promise', text: 'Leads and application discrepancies wait on the manager. Fifteen files are still open on a KYC discrepancy past the service time the customer was promised. The weekly coaching note is a slide, not the leads that actually opened.' },
        { label: 'The note names the lead', text: 'Every lead has a same-day service status in the CRM, and the coaching note names the executive and the leads behind the number.' }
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
