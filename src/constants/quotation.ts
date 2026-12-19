import type { AppSettings, CompanySettings } from "@/types/company";

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: "TEAM LEADER LOGISTICS PVT LTD",
  logo: "",
  addressLine1: "SCF-2, 1st Floor, Phase-2, Urban Estate",
  addressLine2: "Above Union Bank of India",
  city: "Ludhiana",
  pinCode: "141010",
  mobile: "9569855501",
  email: "DEEPAK@TEAMLEADER.IN",
  website: "",
  headOffice: "MUMBAI",
  branches: [
    "LUDHIANA",
    "DELHI",
    "CHENNAI",
    "AHMEDABAD",
    "HYDERABAD",
    "MORADABAD",
    "KANPUR",
    "NASIK",
    "PUNE",
  ],
  authorizedPerson: "",
  designation: "",
  signature: "",
  companyStamp: "",
  footerName: "TEAM LEADER Logistics Pvt Ltd.",
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  quotationPrefix: "TL/QUO",
  defaultValidityDays: 15,
  defaultCurrency: "INR",
  defaultGstRates: [0, 5, 12, 18, 28],
  termsTemplate:
    "Rates are subject to space and equipment availability.\nAny service not mentioned above will be charged extra.\nThis quotation is valid until the date shown above.",
  pdfLogoSize: 24,
  pdfHeaderSpacing: 30,
  pdfFontSize: 7.5,
  pdfHighlightColor: "#FEF08A",
};

export const DEFAULT_CHARGE_SUGGESTIONS = [
  "Ocean Freight",
  "THC Charges",
  "Seal Charges",
  "BL Charges",
  "IHC Charges",
  "LOLO Charges",
  "Fumigation",
  "Custom Clearance",
  "Destination THC",
  "Delivery Order",
  "Other Charges",
];
