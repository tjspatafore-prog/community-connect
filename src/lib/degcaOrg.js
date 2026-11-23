// Organization details used on donor tax receipts and year-end reports.
// Values can be overridden by an admin in the Accounting tab (stored in
// SiteContent so the EIN and signer can be filled in without a code change).

export const ORG_DEFAULTS = {
  legalName: "DEGCA Foundation",
  programName: "David E. Gregory Christian Academy",
  addressLine1: "783 S Panorama Dr",
  addressLine2: "Cedar City, UT 84720",
  country: "United States",
  ein: "42-4357276",
  signerName: "DEGCA Foundation",
  signerTitle: "Authorized Representative",
  contactEmail: "hello@degca.org",
};

export const ORG_CONTENT_KEYS = {
  legalName: "org.legal_name",
  programName: "org.program_name",
  addressLine1: "org.address_line1",
  addressLine2: "org.address_line2",
  ein: "org.ein",
  signerName: "org.signer_name",
  signerTitle: "org.signer_title",
};

export function mergeOrg(contentMap = {}) {
  const org = { ...ORG_DEFAULTS };
  Object.entries(ORG_CONTENT_KEYS).forEach(([field, key]) => {
    const value = contentMap[key];
    if (typeof value === "string" && value.trim()) org[field] = value.trim();
  });
  return org;
}

export function orgAddressLines(org) {
  return [org.addressLine1, org.addressLine2].filter(Boolean);
}

// Required wording for a written acknowledgement of a charitable gift.
export const GOODS_SERVICES_STATEMENT =
  "No goods or services were provided to the donor in exchange for this contribution.";

export const TAX_STATUS_STATEMENT = (ein) =>
  `DEGCA Foundation is a tax-exempt charitable organization under Section 501(c)(3) of the Internal Revenue Code.${
    ein ? ` EIN: ${ein}.` : ""
  } Contributions are tax-deductible to the extent allowed by law.`;

export const RECEIPT_DISCLAIMER =
  "This receipt was prepared from DEGCA Foundation's donation records to support the donor's tax filing. It is not tax advice. Deductibility depends on the donor's individual circumstances, and donors should confirm details with a qualified tax professional.";