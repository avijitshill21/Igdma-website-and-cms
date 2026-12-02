import type { LegalDocument } from "@/types/content";

export const privacyPolicyData: LegalDocument = {
  eyebrow: "Legal",
  title: "Privacy Policy",
  description:
    "How IGDMA (igdma.com) handles website visitor data, inquiry submissions, and privacy safeguards.",
  notice:
    "Template Notice: This Privacy Policy is structured for igdma.com and should be reviewed and finalized with your official business contact details via the CMS before production launch.",
  sections: [
    {
      id: "information-we-collect",
      heading: "1. Information We Collect",
      paragraphs: [
        "When you submit an inquiry on igdma.com, we collect only the contact and project details you voluntarily provide (such as your name, email address, organization name, selected service interests, and message).",
        "Standard technical request logs (such as browser type and requested pages) may be processed to keep the website secure and reliable.",
      ],
    },
    {
      id: "how-we-use-information",
      heading: "2. How We Use Information",
      paragraphs: [
        "Submitted contact information is used solely to respond to your inquiry, discuss requested digital marketing or growth services, and maintain website security.",
        "IGDMA does not sell personal contact information to third parties.",
      ],
    },
    {
      id: "data-protection",
      heading: "3. Data Protection & Retention",
      paragraphs: [
        "We apply reasonable technical and organizational safeguards to protect submitted information against unauthorized access or disclosure, and retain inquiry records only as long as needed for legitimate business communication.",
      ],
    },
    {
      id: "your-rights",
      heading: "4. Your Privacy Rights",
      paragraphs: [
        "You may request access, correction, or deletion of personal information you submitted through igdma.com by contacting us through the official Contact page once CMS contact channels are published.",
      ],
    },
  ],
};

export const termsData: LegalDocument = {
  eyebrow: "Legal",
  title: "Terms & Conditions",
  description:
    "General terms governing the use of igdma.com and informational materials published by IGDMA.",
  notice:
    "Template Notice: These Terms & Conditions are structured for igdma.com and should be reviewed and finalized with your governing jurisdiction details via the CMS before production launch.",
  sections: [
    {
      id: "website-use",
      heading: "1. Use of This Website",
      paragraphs: [
        "By accessing igdma.com, you agree to use this website only for lawful informational and business inquiry purposes and not to disrupt, scrape, or attempt unauthorized access to any systems.",
      ],
    },
    {
      id: "intellectual-property",
      heading: "2. Intellectual Property",
      paragraphs: [
        "All original text, brand marks, visual layouts, and code published on igdma.com belong to IGDMA unless otherwise noted and may not be reproduced or redistributed without prior written permission.",
      ],
    },
    {
      id: "service-engagements",
      heading: "3. Service Information & Proposals",
      paragraphs: [
        "Information on igdma.com describes IGDMA's general service capabilities and does not constitute a binding offer. Specific project scopes, timelines, and deliverables are governed by separate written client agreements.",
      ],
    },
    {
      id: "updates",
      heading: "4. Updates to These Terms",
      paragraphs: [
        "IGDMA may update these Terms & Conditions as the website and services evolve. Updated versions take effect once published on this page.",
      ],
    },
  ],
};
