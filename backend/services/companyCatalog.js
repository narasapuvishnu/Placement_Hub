const Company = require("../models/Company");

const reviewedCareerPages = new Set([
  "TCS",
  "Infosys",
  "Wipro",
  "Accenture",
  "Cognizant",
  "Capgemini",
  "Deloitte",
  "Tech Mahindra",
  "Microsoft",
  "Zoho",
  "HCLTech",
  "Adobe",
  "Goldman Sachs",
  "PayPal",
  "Flipkart",
  "Walmart",
]);

const companyEntry = (name, website, industry, companyTypes) => {
  const host = new URL(website).hostname;
  const reviewed = reviewedCareerPages.has(name);

  return {
    name,
    website,
    logo: `https://www.google.com/s2/favicons?domain=${host}&sz=128`,
    industry,
    headquarters: "Not specified",
    description: `Explore open roles and locations on ${name}'s careers site. Eligibility and hiring steps vary by vacancy.`,
    companyTypes,
    hiringRoles: [],
    interviewRounds: [],
    frequentTopics: [],
    salaryRange: "",
    evidenceItems: [],
    sourceStatus: reviewed ? "reviewed" : "unreviewed",
    reviewedAt: reviewed ? new Date("2026-12-17T00:00:00.000Z") : null,
  };
};

const companyCatalog = [
  companyEntry("TCS", "https://www.tcs.com/careers", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Infosys", "https://www.infosys.com/careers/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Wipro", "https://careers.wipro.com/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Accenture", "https://www.accenture.com/in-en/careers", "IT Consulting", ["Service-based", "Multinational"]),
  companyEntry("Cognizant", "https://careers.cognizant.com/global/en", "IT Services", ["Service-based", "Multinational"]),
  companyEntry("Capgemini", "https://www.capgemini.com/careers/", "IT Consulting", ["Service-based", "Multinational"]),
  companyEntry("Deloitte", "https://www.deloitte.com/global/en/careers.html", "Consulting", ["Service-based", "Multinational"]),
  companyEntry("HCLTech", "https://careers.hcltech.com/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("LTIMindtree", "https://www.ltm.com/careers/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Tech Mahindra", "https://careers.techmahindra.com/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Zoho", "https://www.zoho.com/careers/", "SaaS", ["Product-based", "Indian IT"]),
  companyEntry("IBM", "https://www.ibm.com/careers", "Enterprise Technology", ["Product-based", "Multinational"]),
  companyEntry("Hexaware", "https://hexaware.com/careers/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Virtusa", "https://www.virtusa.com/careers", "IT Services", ["Service-based", "Multinational"]),
  companyEntry("Amazon", "https://www.amazon.jobs/", "Cloud and E-commerce", ["Product-based", "Multinational"]),
  companyEntry("Microsoft", "https://careers.microsoft.com/", "Software and Cloud", ["Product-based", "Multinational"]),
  companyEntry("Google", "https://careers.google.com/", "Software and Internet", ["Product-based", "Multinational"]),
  companyEntry("Adobe", "https://careers.adobe.com/", "Software", ["Product-based", "Multinational"]),
  companyEntry("Oracle", "https://careers.oracle.com/", "Software and Cloud", ["Product-based", "Multinational"]),
  companyEntry("Salesforce", "https://careers.salesforce.com/", "Enterprise SaaS", ["Product-based", "Multinational"]),
  companyEntry("Flipkart", "https://www.flipkartcareers.com/", "E-commerce", ["Product-based", "Indian IT"]),
  companyEntry("Walmart", "https://careers.walmart.com/", "Retail Technology", ["Product-based", "Multinational"]),
  companyEntry("Cisco", "https://jobs.cisco.com/", "Networking", ["Product-based", "Multinational"]),
  companyEntry("PayPal", "https://careers.pypl.com/", "Financial Technology", ["Product-based", "Multinational"]),
  companyEntry("Goldman Sachs", "https://www.goldmansachs.com/careers", "Financial Technology", ["Product-based", "Multinational"]),
  companyEntry("JPMorgan Chase", "https://careers.jpmorgan.com/", "Financial Technology", ["Product-based", "Multinational"]),
  companyEntry("Apple", "https://jobs.apple.com/", "Consumer Technology", ["Product-based", "Multinational"]),
  companyEntry("Meta", "https://www.metacareers.com/", "Software and Internet", ["Product-based", "Multinational"]),
  companyEntry("Netflix", "https://jobs.netflix.com/", "Media Technology", ["Product-based", "Multinational"]),
  companyEntry("Uber", "https://www.uber.com/careers/", "Mobility Technology", ["Product-based", "Multinational"]),
  companyEntry("Atlassian", "https://www.atlassian.com/company/careers", "Developer Software", ["Product-based", "Multinational"]),
  companyEntry("ServiceNow", "https://careers.servicenow.com/", "Enterprise Software", ["Product-based", "Multinational"]),
  companyEntry("NVIDIA", "https://www.nvidia.com/en-us/about-nvidia/careers/", "Semiconductors", ["Product-based", "Multinational"]),
  companyEntry("Intel", "https://jobs.intel.com/", "Semiconductors", ["Product-based", "Multinational"]),
  companyEntry("AMD", "https://careers.amd.com/", "Semiconductors", ["Product-based", "Multinational"]),
  companyEntry("Qualcomm", "https://careers.qualcomm.com/", "Semiconductors", ["Product-based", "Multinational"]),
  companyEntry("SAP", "https://jobs.sap.com/", "Enterprise Software", ["Product-based", "Multinational"]),
  companyEntry("Stripe", "https://stripe.com/jobs", "Financial Technology", ["Product-based", "Startup", "Multinational"]),
  companyEntry("Airbnb", "https://careers.airbnb.com/", "Travel Technology", ["Product-based", "Multinational"]),
  companyEntry("Dropbox", "https://jobs.dropbox.com/", "Cloud Software", ["Product-based", "Multinational"]),
  companyEntry("Freshworks", "https://www.freshworks.com/company/careers/", "SaaS", ["Product-based", "Indian IT"]),
  companyEntry("Razorpay", "https://razorpay.com/jobs/", "Financial Technology", ["Product-based", "Startup", "Indian IT"]),
  companyEntry("Swiggy", "https://careers.swiggy.com/", "Consumer Technology", ["Product-based", "Startup", "Indian IT"]),
  companyEntry("PhonePe", "https://www.phonepe.com/careers/", "Financial Technology", ["Product-based", "Indian IT"]),
  companyEntry("Meesho", "https://meesho.io/jobs", "E-commerce", ["Product-based", "Startup", "Indian IT"]),
  companyEntry("Groww", "https://groww.in/careers", "Financial Technology", ["Product-based", "Startup", "Indian IT"]),
  companyEntry("CRED", "https://careers.cred.club/", "Financial Technology", ["Product-based", "Startup", "Indian IT"]),
  companyEntry("Myntra", "https://careers.myntra.com/", "E-commerce", ["Product-based", "Indian IT"]),
  companyEntry("Paytm", "https://paytm.com/careers/", "Financial Technology", ["Product-based", "Indian IT"]),
  companyEntry("Mphasis", "https://careers.mphasis.com/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Persistent Systems", "https://www.persistent.com/careers/", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Coforge", "https://www.coforge.com/careers", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("CGI", "https://www.cgi.com/en/careers", "IT Consulting", ["Service-based", "Multinational"]),
  companyEntry("L&T Technology Services", "https://www.ltts.com/careers", "Engineering Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Birlasoft", "https://www.birlasoft.com/careers", "IT Services", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("KPIT Technologies", "https://www.kpit.com/careers/", "Automotive Technology", ["Product-based", "Service-based", "Indian IT"]),
  companyEntry("Mastek", "https://www.mastek.com/careers/", "IT Consulting", ["Service-based", "Multinational", "Indian IT"]),
  companyEntry("Snowflake", "https://careers.snowflake.com/", "Cloud Software", ["Product-based", "Multinational"]),
  companyEntry("LinkedIn", "https://careers.linkedin.com/", "Software and Internet", ["Product-based", "Multinational"]),
  companyEntry("Rubrik", "https://www.rubrik.com/company/careers", "Cloud Security", ["Product-based", "Multinational"]),
];

const reviewedPageNotes = {
  TCS: "The careers page links to opportunity discovery. It does not publish one standardized fresher eligibility or interview sequence on the reviewed page.",
  Infosys: "The careers site provides a careers and opportunity-discovery entry point. Eligibility and hiring steps are vacancy-specific and were not stated as a single general process on the reviewed page.",
  Wipro: "The careers site has an Early Careers section and job search. The reviewed landing page does not establish one universal fresher assessment pattern or eligibility rule.",
  Accenture: "The India careers page has a Students path and describes summer internships and other student opportunities. Specific roles, eligibility, and hiring stages vary by vacancy.",
  Cognizant: "The careers page separates Students and new grads from professional candidates and links current vacancies. It does not give one universal fresher interview sequence.",
  Capgemini: "The careers page provides career-path and job-search navigation. Role-specific eligibility and selection steps must be checked on the current vacancy.",
  Deloitte: "The global careers page links to job search and describes the organization and culture; it does not establish India-specific fresher eligibility or a universal hiring sequence.",
  "Tech Mahindra": "The reviewed careers page links candidates to the careers portal. Specific fresher roles and their eligibility or interview stages are not stated on the general page.",
  Microsoft: "The careers site includes hiring tips and job search. A standardized entry-level interview sequence or location-specific eligibility was not stated on the reviewed landing page.",
  Zoho: "Zoho's careers page lists role openings and a candidate portal and describes a broad skills-focused hiring approach. It does not publish one universal interview sequence or eligibility threshold.",
  HCLTech: "The official page shows a hiring-process overview with job application submission followed by shortlisting. The visible page does not specify a complete process or universal fresher eligibility.",
  Adobe: "The official site lists internships, new-graduate programs, and university partnerships. Its hiring overview mentions conversations and hands-on challenges; eligibility and steps vary by role and region.",
  "Goldman Sachs": "The official careers site links student programs and internships. At review time it featured 2027 Summer Internship opportunities described as accepting applications worldwide; eligibility and selection steps are program-specific.",
  PayPal: "The careers site has a Students and recent grads path and a University Hiring page. Specific eligibility and hiring steps are defined by each opening or program.",
  Flipkart: "The official careers site links to jobs and teams and publishes a fraud warning. The general page does not define a universal fresher process or eligibility threshold.",
  Walmart: "The careers site offers a Technology job category and links to a How we hire resource. The reviewed landing page does not establish a universal entry-level process or eligibility rule.",
};

for (const company of companyCatalog) {
  const value = reviewedPageNotes[company.name];
  if (value) {
    company.evidenceItems = [{
      topic: "Official careers page",
      value,
      evidenceType: "Employer-confirmed",
      sourceUrl: company.website,
      reviewedAt: company.reviewedAt,
    }];
  }
}

let catalogSeedPromise;

const ensureCompanyCatalogSeeded = () => {
  if (!catalogSeedPromise) {
    catalogSeedPromise = (async () => {
      for (const entry of companyCatalog) {
        const escapedName = entry.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const existing = await Company.findOne({
          name: { $regex: `^${escapedName}$`, $options: "i" },
        }).select("_id sourceStatus logo website");

        if (!existing) {
          await Company.create(entry);
        } else if (entry.sourceStatus === "reviewed" && existing.sourceStatus !== "reviewed") {
          await Company.updateOne(
            { _id: existing._id },
            {
              $set: {
                companyTypes: entry.companyTypes,
                evidenceItems: entry.evidenceItems,
                reviewedAt: entry.reviewedAt,
                sourceStatus: "reviewed",
                website: existing.website || entry.website,
                logo: existing.logo || entry.logo,
              },
            }
          );
        }
      }
    })().catch((error) => {
      catalogSeedPromise = null;
      throw error;
    });
  }

  return catalogSeedPromise;
};

module.exports = { companyCatalog, ensureCompanyCatalogSeeded };