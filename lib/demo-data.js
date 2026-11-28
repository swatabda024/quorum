const DEMO_JOB = {
  title: 'Digital Lending Compliance Manager',
  description: [
    'We are hiring a Digital Lending Compliance Manager to own partner oversight for digital loans.',
    'You will interpret Reserve Bank of India digital lending guidelines, design controls for lending service providers, and work with credit, legal, operations, and technology.',
    'Required experience includes KYC and CKYC, Key Fact Statement disclosures, the fair practices code, grievance redressal, loan origination systems, and policy writing for regulated lending.',
    'You should have led compliance reviews, drafted reporting for supervisory reviews, and worked with internal audit.'
  ].join(' '),
  problem: [
    'Our digital lending partners are drawing customer complaints about undisclosed fees and weak consent at sanction.',
    'Key Fact Statements are inconsistent across lending service providers, cooling-off handling is manual, and grievance redressal is not tracked through to closure.',
    'We need an operating control framework, aligned to the Reserve Bank of India digital lending guidelines, covering partner onboarding, fee disclosure, consent, credit bureau reporting, and a clear workflow in our loan origination system before the next supervisory review.'
  ].join(' ')
};

const DEMO_PEOPLE = [
  {
    role: 'candidate',
    username: 'arjun.mehta',
    password: 'candidate123',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@example.com',
    phone: '9811111111',
    cvFileName: 'arjun-mehta-cv.txt',
    cvText: [
      'Arjun Mehta',
      'Compliance manager with 11 years in regulated retail lending.',
      'Led the digital lending policy refresh covering Reserve Bank of India guidelines, lending service provider due diligence, KYC and CKYC, Key Fact Statement disclosure, the fair practices code, and grievance redressal.',
      'Hands-on with loan origination systems, partner onboarding checklists, internal audit responses, and board notes ahead of supervisory reviews.',
      'Designed controls for consent capture and fee disclosure. Managed a team of four compliance officers.'
    ].join('\n'),
    brd: {
      objective: 'Cut complaints about undisclosed fees and weak consent on digital lending by making every sanction pass a complete Key Fact Statement, captured consent, and a tracked grievance path, inside an operating control framework, before the next supervisory review.',
      scope: 'In scope: lending service provider onboarding, fee disclosure, consent at sanction, cooling-off handling, credit bureau reporting checks, and the loan origination workflow that enforces them. Out of scope: changing the credit scorecard and branch cash products.',
      departments: 'Compliance owns the framework. Credit, Legal, Operations, Technology, Customer Service, and Internal Audit each have a named part in the rollout.',
      rbiReference: 'The Reserve Bank of India Digital Lending Guidelines of 2 September 2022, and later clarifications, require regulated entities to give an all-inclusive Key Fact Statement, stop lending service providers from adding undisclosed fees, take explicit consent, offer a cooling-off period, and keep grievance redressal with the regulated entity. The fair practices code supports transparent charges. These provisions are the basis for the controls.',
      workflow: 'The loan origination system blocks sanction until the Key Fact Statement and consent are stored. Partner onboarding is a checklist in the same LOS workflow. Grievance cases move to a grievance tracker with a 30 day closure time. CKYC is checked before disbursement. Compliance is accountable for a monthly exception report. The core banking handoff stays as it is.'
    }
  },
  {
    role: 'candidate',
    username: 'neha.kulkarni',
    password: 'candidate123',
    name: 'Neha Kulkarni',
    email: 'neha.kulkarni@example.com',
    phone: '9822222222',
    cvFileName: 'neha-kulkarni-cv.txt',
    cvText: [
      'Neha Kulkarni',
      'Business analyst with 6 years in retail banking change programmes.',
      'Wrote requirements for lending journeys, ran workshops with credit and operations, and mapped loan origination workflows.',
      'Prepared complaint trend decks for service heads.',
      'MBA. Most of the work has been journey mapping rather than regulatory drafting.'
    ].join('\n'),
    brd: {
      objective: 'Reduce digital lending complaints on undisclosed fees and weak consent by standardising the Key Fact Statement and the consent step for every lending service provider before the next supervisory review.',
      scope: 'Cover partner onboarding, fee disclosure, and grievance redressal tracking. Include the loan origination changes needed to hold the Key Fact Statement on every sanction. Do not reopen pricing for branch deposits.',
      departments: 'Compliance leads. Credit, Operations, Technology, and Customer Service join the working group. Legal reviews the consent line.',
      rbiReference: 'Reserve Bank of India digital lending guidelines require a Key Fact Statement and place grievance redressal on the regulated entity. That supports making disclosure and consent mandatory at sanction for lending service providers.',
      workflow: 'The LOS requires the Key Fact Statement and consent before sanction. A grievance tracker records complaints through to closure. Technology configures the loan origination checks. Compliance reads a monthly report of exceptions.'
    }
  },
  {
    role: 'candidate',
    username: 'rohan.desai',
    password: 'candidate123',
    name: 'Rohan Desai',
    email: 'rohan.desai@example.com',
    phone: '9833333333',
    cvFileName: 'rohan-desai-cv.txt',
    cvText: [
      'Rohan Desai',
      'Compliance officer with 8 years in retail lending.',
      'KYC, CKYC, fair practices code, Reserve Bank of India inspection support, policy writing, grievance redressal, digital lending circulars, loan origination oversight, and partner audits.',
      'Led responses to supervisory reviews and worked with internal audit on consent and disclosure samples.'
    ].join('\n'),
    brd: {
      objective: 'Improve compliance for the team and reduce avoidable issues.',
      scope: 'Review the current process and suggest a few updates to the checklist.',
      departments: 'Compliance will look at it.',
      rbiReference: 'RBI guidelines should be followed.',
      workflow: 'Use the existing process and a shared mailbox.'
    }
  },
  {
    role: 'candidate',
    username: 'fatima.qureshi',
    password: 'candidate123',
    name: 'Fatima Qureshi',
    email: 'fatima.qureshi@example.com',
    phone: '9844444444',
    cvFileName: 'fatima-qureshi-cv.txt',
    cvText: [
      'Fatima Qureshi',
      'Branch sales executive with 5 years in liabilities.',
      'CASA targets, cross-sell of deposits and cards, customer meetings, and daily branch huddles.',
      'Experience is limited to branch campaigns and deposit drives.'
    ].join('\n'),
    brd: {
      objective: 'I will try to make customers happier with the service.',
      scope: 'Talk to people and improve the way the branch handles visitors.',
      departments: 'Sales and branch staff can help.',
      rbiReference: 'Maybe a general RBI rule applies to this.',
      workflow: 'We can use email and meetings.'
    }
  }
];

const DEMO_MANAGER = {
  role: 'manager',
  username: 'meera.iyer',
  password: 'manager123',
  name: 'Meera Iyer',
  email: 'meera.iyer@example.com',
  phone: '9845011122',
  department: 'People and Credit Risk'
};

const DEMO_ADMIN = {
  role: 'admin',
  username: 'admin',
  password: 'admin123',
  name: 'Platform Admin',
  email: 'admin@talentdesk.local',
  phone: '9800000001',
  department: 'Platform'
};

module.exports = { DEMO_JOB, DEMO_PEOPLE, DEMO_MANAGER, DEMO_ADMIN };
