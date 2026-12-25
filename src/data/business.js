// Who customers are dealing with. Shown on the privacy, terms and refund pages.
// Indian e-commerce rules ask for the legal name, full address and a named person for complaints.
// Blank lines are left off the pages, so fill them in before taking online payments.
export const BUSINESS = {
  legalName: '', // the name on the PAN and the Razorpay account
  address: 'Lajpat Nagar 3, South Delhi', // the full postal address, with the pincode
  complaintsName: '', // the person who handles complaints
  complaintsRole: 'Grievance Officer',
  email: 'admin@novapets.in'
};

// Change this whenever the wording of a policy changes.
export const POLICIES_UPDATED = '25 December 2026';
