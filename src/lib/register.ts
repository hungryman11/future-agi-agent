import type { Obligation } from "./types";

/**
 * FICTIONAL obligation register — the agent's only permitted source.
 * Clauses, thresholds and timelines are invented for this demo and are
 * not statements of real UK/EU/Nigerian law. The agent must refuse any
 * question this register does not support.
 */
export const REGISTER: Obligation[] = [
  {
    id: "OBL-UK-BO-01",
    jurisdiction: "UK",
    title: "Beneficial ownership verification",
    text: "Verify the identity of every beneficial owner holding 25% or more of a corporate customer before account activation, and re-verify ownership at least once every 12 months.",
    source: "Fictional Register §UK-BO-01 (demo)",
    owner: "Head of Compliance",
    keywords: ["beneficial owner", "beneficial ownership", "ownership", "25%", "corporate customer", "re-verify"],
  },
  {
    id: "OBL-UK-KYC-02",
    jurisdiction: "UK",
    title: "Identity document freshness",
    text: "Accept a proof-of-address document only if it was issued within the previous 3 months, and reject any identity document that expired more than 30 days ago.",
    source: "Fictional Register §UK-KYC-02 (demo)",
    owner: "KYC Operations Lead",
    keywords: ["proof of address", "identity document", "expired", "issued within", "kyc document"],
  },
  {
    id: "OBL-EU-TM-03",
    jurisdiction: "EU",
    title: "Transaction monitoring alert review",
    text: "Review every transaction monitoring alert within 5 business days of generation; alerts not cleared in that window escalate automatically to the Financial Crime Manager.",
    source: "Fictional Register §EU-TM-03 (demo)",
    owner: "Financial Crime Manager",
    keywords: ["transaction monitoring", "alert", "alerts", "5 business days", "monitoring alert"],
  },
  {
    id: "OBL-EU-SAR-04",
    jurisdiction: "EU",
    title: "Suspicious activity internal escalation",
    text: "Escalate suspected money laundering internally to the MLRO within 24 hours of suspicion arising, and never tip off the customer that a report is being considered.",
    source: "Fictional Register §EU-SAR-04 (demo)",
    owner: "MLRO",
    keywords: ["suspicious", "money laundering", "mlro", "tip off", "tipping off", "24 hours", "sar"],
  },
  {
    id: "OBL-NG-LIC-05",
    jurisdiction: "Nigeria",
    title: "Licence renewal filing window",
    text: "File the annual licence renewal pack no later than 90 days before the licence expiry date, including audited financials and the updated beneficial ownership register.",
    source: "Fictional Register §NG-LIC-05 (demo)",
    owner: "Head of Compliance",
    keywords: ["licence renewal", "license renewal", "renewal pack", "90 days", "licence expiry"],
  },
  {
    id: "OBL-GL-REC-06",
    jurisdiction: "Global",
    title: "Compliance record retention",
    text: "Retain KYC records, screening results and compliance decisions for 7 years after the customer relationship ends, then delete them within 90 days.",
    source: "Fictional Register §GL-REC-06 (demo)",
    owner: "Data Protection Officer",
    keywords: ["retain", "retention", "records", "7 years", "keep records", "kyc records"],
  },
  {
    id: "OBL-UK-CMP-07",
    jurisdiction: "UK",
    title: "Customer complaint handling timelines",
    text: "Acknowledge every customer complaint within 3 business days and issue a final response within 30 calendar days of receipt.",
    source: "Fictional Register §UK-CMP-07 (demo)",
    owner: "Customer Operations Lead",
    keywords: ["complaint", "complaints", "acknowledge", "final response"],
  },
  {
    id: "OBL-EU-DATA-08",
    jurisdiction: "EU",
    title: "Personal data breach internal notification",
    text: "Notify the Data Protection Officer within 12 hours of discovering a personal data breach so the regulator-notification assessment can begin.",
    source: "Fictional Register §EU-DATA-08 (demo)",
    owner: "Data Protection Officer",
    keywords: ["data breach", "personal data", "breach", "data protection officer", "12 hours"],
  },
  {
    id: "OBL-GL-SANC-09",
    jurisdiction: "Global",
    title: "Sanctions screening and match handling",
    text: "Re-screen the full customer base against updated sanctions lists on the day each list changes; freeze and escalate any match scoring 85% or higher before releasing funds.",
    source: "Fictional Register §GL-SANC-09 (demo)",
    owner: "Financial Crime Manager",
    keywords: ["sanctions", "screening", "re-screen", "match", "freeze", "85%"],
  },
  {
    id: "OBL-UK-SAFE-10",
    jurisdiction: "UK",
    title: "Client funds safeguarding reconciliation",
    text: "Reconcile safeguarded client funds against the client money ledger every business day and report any shortfall to the Head of Compliance the same day.",
    source: "Fictional Register §UK-SAFE-10 (demo)",
    owner: "Head of Compliance",
    keywords: ["safeguarding", "client funds", "client money", "reconcile", "reconciliation", "shortfall"],
  },
  {
    id: "OBL-EU-OUT-11",
    jurisdiction: "EU",
    title: "Critical outsourcing notification",
    text: "Notify the regulator at least 60 days before outsourcing a critical function, and maintain a tested exit plan for every critical provider.",
    source: "Fictional Register §EU-OUT-11 (demo)",
    owner: "Head of Compliance",
    keywords: ["outsourcing", "critical function", "critical provider", "exit plan", "60 days"],
  },
  {
    id: "OBL-NG-AGT-12",
    jurisdiction: "Nigeria",
    title: "Agent network due diligence",
    text: "Complete due diligence on every new agent before activation and mystery-shop each active agent at least once per quarter.",
    source: "Fictional Register §NG-AGT-12 (demo)",
    owner: "Agent Network Manager",
    keywords: ["agent", "agents", "mystery-shop", "mystery shop", "agent network", "due diligence"],
  },
];

export const REGISTER_IDS = new Set(REGISTER.map((o) => o.id));
