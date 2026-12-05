/**
 * Centralized Company, SEO, AEO & GEO Knowledge Graph Data for CASPRO LLC
 */

const BASE_URL = 'https://www.casprollc.com';

const company = {
  legalName: 'Consulting and Services Pro LLC',
  shortName: 'CASPRO',
  brandTitle: 'CASPRO Consulting',
  tagline: 'Consulting & Services Pro',
  phoneDisplay: '(346) 645-3445',
  phoneHref: 'tel:3466453445',
  phoneSchema: '+1-346-645-3445',
  email: 'casprollc2022@gmail.com',
  location: 'Houston, TX, USA',
  address: {
    locality: 'Houston',
    region: 'TX',
    country: 'US',
  },
  sla: 'less than 24 hours',
  onboardingTime: '5 to 10 business days',
  tcoSavings: '~42%',
  uptimeSla: '99.8%',
  deploymentsCount: '150+',
  logoUrl: `${BASE_URL}/assets/images/apple-touch-icon.png`,
  ogImageUrl: `${BASE_URL}/assets/images/hero-tech.jpg`,
};

const navLinks = [
  { key: 'about', label: 'About Us', href: '/about', desc: 'Learn about CASPRO, engineering principles, and delivery model' },
  { key: 'services', label: 'Services', href: '/services', desc: 'Explore custom software, cloud modernization, SAP GRC, and AI practices' },
  { key: 'case-studies', label: 'Case Studies', href: '/case-studies', desc: 'Enterprise case studies in SAP GRC remediation and cloud modernization' },
  { key: 'roi-calculator', label: 'ROI Calculator', href: '/roi-calculator', desc: 'Calculate project delivery velocity and cost savings vs in-house hiring' },
  { key: 'contact', label: 'Contact Us', href: '/contact', desc: 'Request a 30-minute discovery consultation or submit an RFP' },
];

const pagesMeta = {
  home: {
    key: 'home',
    path: '/',
    title: 'IT Consulting, SAP GRC & Cloud Engineering in Houston | CASPRO',
    description:
      "Houston IT consulting, SAP GRC security, cloud modernization, and custom software engineering. Cut TCO ~42% with CASPRO's dedicated agile squads today.",
    keywords:
      'CASPRO, Consulting and Services Pro LLC, IT consulting Houston, custom software engineering, SAP GRC consulting, cloud migration DevOps, enterprise AI',
    preloadHero: true,
    aeoFaqs: [
      {
        q: 'What does CASPRO Consulting specialize in?',
        a: 'Consulting and Services Pro LLC (CASPRO) specializes in custom software and SaaS engineering, SAP Security and GRC access governance, multi-cloud DevOps and Kubernetes modernization, cybersecurity zero-trust audits, and enterprise AI data platforms from Houston, TX.',
      },
      {
        q: 'How fast can CASPRO deploy a dedicated engineering squad?',
        a: 'CASPRO onboards pre-vetted senior software engineers, cloud architects, and SAP GRC specialists within 5 to 10 business days, reducing traditional US hiring delays by over 80%.',
      },
      {
        q: 'How much cost savings does CASPRO deliver compared to in-house hiring?',
        a: 'Enterprises partnering with CASPRO achieve an average ~42% Total Cost of Ownership (TCO) reduction compared to domestic US full-time hiring by eliminating recruiting fees, fringe payroll taxes, and idle bench overhead.',
      },
      {
        q: 'Does the client keep 100% of intellectual property and source code?',
        a: 'Yes. Every client retains 100% intellectual property ownership of all source code, cloud Terraform modules, CI/CD pipelines, and documentation from day one with zero vendor lock-in.',
      },
    ],
  },
  about: {
    key: 'about',
    path: '/about',
    title: 'About Us & Why Choose Us | CASPRO Consulting Houston',
    description:
      'Meet CASPRO, a Houston IT consulting and software engineering firm delivering custom platforms, SAP GRC governance, cloud DevOps, and 24/7 agile squads.',
    keywords:
      'CASPRO about us, why choose CASPRO, Houston IT consulting firm, dedicated engineering squads, SAP GRC consultants, agile delivery model',
    preloadHero: true,
    aeoFaqs: [
      {
        q: 'Where is Consulting and Services Pro LLC (CASPRO) located?',
        a: 'CASPRO is headquartered in Houston, Texas, USA, providing local US solutions architect accountability backed by distributed 24/7 global agile engineering squads.',
      },
      {
        q: 'How does CASPRO ensure code quality and security governance?',
        a: 'Every engagement embeds Zero-Trust architecture, automated CI/CD security scanning, peer code reviews, bilateral NDAs, and 100% client intellectual property ownership from day one.',
      },
    ],
  },
  services: {
    key: 'services',
    path: '/services',
    title: 'Enterprise IT Services & Capabilities | CASPRO Consulting',
    description:
      "Explore CASPRO's 9 IT practices: IT strategy, custom software, SAP Security & GRC, Cloud DevOps, Enterprise AI, cybersecurity & technical SEO.",
    keywords:
      'CASPRO services, IT strategy consulting, custom software development, SAP GRC SoD remediation, Kubernetes cloud migration, enterprise AI RAG, technical SEO',
    aeoFaqs: [
      {
        q: 'Which cloud platforms and DevOps tools does CASPRO engineer on?',
        a: 'CASPRO engineers production infrastructure on AWS, Microsoft Azure, and Google Cloud using Kubernetes (EKS, AKS, GKE), Terraform, OpenTofu, Docker, GitHub Actions, and automated FinOps cost governance.',
      },
      {
        q: 'What is included in CASPRO SAP Security and GRC audits?',
        a: 'Our SAP GRC practice covers Access Control 10.1/12.0 upgrades, custom Segregation of Duties (SoD) rulebooks, Emergency Access Management (Firefighter ID), S/4HANA Fiori role redesign, and SOX audit readiness.',
      },
    ],
  },
  caseStudies: {
    key: 'case-studies',
    path: '/case-studies',
    title: 'Enterprise IT & SAP GRC Case Studies | CASPRO Consulting',
    description:
      'See how CASPRO helped enterprise teams reach 99.99% uptime, reduce cloud TCO by 48%, and remediate 1,400+ SAP GRC conflicts with zero operational downtime.',
    keywords:
      'CASPRO case studies, SAP GRC SoD case study, AWS EKS Kubernetes migration, fintech cloud optimization, enterprise IT results',
    aeoFaqs: [
      {
        q: 'How many SAP GRC conflicts did CASPRO remediate in its enterprise manufacturing engagement?',
        a: 'CASPRO cleared over 1,400 Segregation of Duties (SoD) conflicts across 18 regional operating subsidiaries, redesigned 350+ roles, and cut user provisioning time by 65% ahead of an S/4HANA rollout.',
      },
      {
        q: 'What cloud cost and latency improvements did CASPRO achieve for its FinTech Kubernetes migration?',
        a: 'Migrating a monolithic payments backend to Terraform-managed AWS EKS reduced API latency from 380ms to 42ms, achieved 99.99% production uptime, and cut cloud infrastructure costs by 48%.',
      },
    ],
  },
  roiCalculator: {
    key: 'roi-calculator',
    path: '/roi-calculator',
    title: 'IT Project & Cloud ROI Calculator | CASPRO Consulting',
    description:
      'Estimate your enterprise software or cloud scope, agile squad size, delivery timeline, and ~42% cost savings vs. US in-house hiring with our calculator.',
    keywords:
      'IT project ROI calculator, software development cost estimator, dedicated squad pricing, cloud migration ROI, CASPRO estimator',
    aeoFaqs: [
      {
        q: 'How are the ~42% cost savings calculated?',
        a: 'Savings are benchmarked against average US enterprise compensation packages ($145k-$185k base + 35% taxes, benefits, recruiting agency commissions, hardware, and dev licenses). CASPRO provides all-inclusive rates that eliminate fringe costs.',
      },
      {
        q: 'Can I adjust team size during an ongoing engagement?',
        a: 'Yes. With our Dedicated Agile Squad model, you can scale squad capacity up or down with a standard two-week sprint notice, ensuring you only pay for the exact engineering bandwidth you need.',
      },
      {
        q: 'Does CASPRO provide binding quotes before we start?',
        a: 'Yes. Following our complimentary 30-minute discovery call and architecture audit, we deliver a formal Statement of Work (SOW) with clear milestone deliverables, sprint schedules, and locked-in pricing.',
      },
    ],
  },
  contact: {
    key: 'contact',
    path: '/contact',
    title: 'Contact CASPRO in Houston, TX | Enterprise IT Consulting',
    description:
      'Contact CASPRO in Houston, TX. Request a custom software proposal, submit an RFP, or schedule a 30-minute discovery call. Guaranteed reply in <24 hours.',
    keywords:
      'contact CASPRO, Houston software consulting, submit IT RFP, schedule architecture discovery call, hire engineering squad',
    aeoFaqs: [
      {
        q: 'How quickly can CASPRO onboard a dedicated engineering squad?',
        a: 'Most engagements kick off within 5 to 10 business days. Following our discovery session, we match pre-vetted senior engineers and solution architects tailored to your exact tech stack and sprint cadence.',
      },
      {
        q: 'How do you handle IP protection and enterprise security?',
        a: 'All intellectual property (IP), code repositories, and documentation belong 100% to our clients from day one. We operate under strict bilateral NDAs and adhere to comprehensive data protection, Zero-Trust security, and GDPR standards.',
      },
      {
        q: "What makes CASPRO's SAP GRC practice unique?",
        a: 'Our SAP practice is led by seasoned GRC and S/4HANA security specialists with deep experience in SOX compliance, rulebook customization, emergency access management (Firefighter), and Segregation of Duties (SoD) remediation.',
      },
      {
        q: 'What commercial engagement models do you offer?',
        a: 'We offer three flexible models: (1) Dedicated Agile Squads for continuous product engineering; (2) Fixed-Scope Deliveries for defined project milestones and audits; and (3) Strategic Time & Materials / TaaS for specialized consulting.',
      },
    ],
  },
  privacy: {
    key: 'privacy',
    path: '/privacy',
    title: 'Privacy Policy | CASPRO Consulting',
    description:
      "Read CASPRO LLC's Privacy Policy detailing what inquiry data we collect, secure processing, retention periods, and how to request data deletion.",
    keywords: 'CASPRO privacy policy, data protection, form privacy, consulting data retention',
  },
  terms: {
    key: 'terms',
    path: '/terms',
    title: 'Terms of Service | CASPRO Consulting',
    description:
      'Review the Terms of Service for Consulting and Services Pro LLC (CASPRO), covering website use, non-binding ROI estimates, IP ownership, and governing law.',
    keywords: 'CASPRO terms of service, MSA SOW terms, enterprise IT legal terms',
  },
  security: {
    key: 'security',
    path: '/security',
    title: 'Security Statement | CASPRO Consulting',
    description:
      "Learn about CASPRO LLC's security practices, TLS encryption, strict HTTP security headers, Zero-Trust engineering, and vulnerability reporting.",
    keywords: 'CASPRO security statement, CSP HSTS Node.js security, zero-trust architecture',
  },
};

const servicesCatalog = [
  {
    name: 'IT Strategy & Digital Transformation Consulting',
    anchor: 'it-strategy',
    summary: 'Enterprise architecture audits (TOGAF), legacy modernization blueprints, and IT budget rationalization delivering 35-50% technical debt reduction.',
  },
  {
    name: 'Custom Software & Enterprise SaaS Development',
    anchor: 'custom-software',
    summary: 'Microservices, multi-tenant B2B SaaS platforms, React/Next.js frontends, Go/Python/Node.js/Java APIs, and cross-platform mobile applications.',
  },
  {
    name: 'SAP Security, GRC & Access Governance',
    anchor: 'sap-grc',
    summary: 'SAP GRC Access Control 10.1/12.0, automated SoD conflict remediation, Firefighter EAM audits, and S/4HANA Fiori role redesign.',
  },
  {
    name: 'Cloud Migration, Kubernetes & DevOps Automation',
    anchor: 'cloud-devops',
    summary: 'Zero-downtime AWS/Azure/GCP cloud migrations, production Kubernetes (EKS/AKS/GKE), Terraform IaC, and FinOps cost optimization.',
  },
  {
    name: 'Cybersecurity & Zero-Trust Governance',
    anchor: 'cybersecurity',
    summary: 'Web/API/cloud penetration testing (VAPT), Zero-Trust IAM hardening, HIPAA/GDPR/NIST compliance audits, and DevSecOps automation.',
  },
  {
    name: 'Data Analytics & Enterprise AI Solutions',
    anchor: 'data-ai',
    summary: 'Snowflake/Databricks data warehouses, enterprise RAG & LLM workflows, predictive anomaly detection, and PowerBI/Tableau dashboards.',
  },
  {
    name: 'E-Commerce & Omnichannel Experience Platforms',
    anchor: 'ecommerce',
    summary: 'Sub-0.8s headless commerce storefronts, Shopify Plus/Magento integrations, Stripe/Adyen payments, and ERP warehouse synchronization.',
  },
  {
    name: 'Technical SEO, AEO & GEO Growth Engineering',
    anchor: 'seo-growth',
    summary: 'Core Web Vitals 95+ optimization, semantic Schema.org knowledge graphs, Answer Engine & Generative Engine Optimization (AEO/GEO).',
  },
  {
    name: 'Dedicated Agile Engineering Squads',
    anchor: 'dedicated-squads',
    summary: 'Pre-vetted top 3% full-stack developers, solutions architects, QA automation, and DevOps leads onboarded in under 10 business days.',
  },
];

function buildGlobalGraph() {
  return [
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: company.legalName,
      alternateName: company.shortName,
      url: `${BASE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: company.logoUrl,
        width: 180,
        height: 180,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: company.phoneSchema,
        contactType: 'customer service',
        email: company.email,
        areaServed: 'Worldwide',
        availableLanguage: ['English', 'Spanish'],
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: company.address.locality,
        addressRegion: company.address.region,
        addressCountry: company.address.country,
      },
      knowsAbout: [
        'Custom Software Development',
        'Enterprise SaaS Architecture',
        'SAP Security and GRC Access Control',
        'Segregation of Duties (SoD) Remediation',
        'Cloud Migration and Kubernetes DevOps',
        'Zero-Trust Cybersecurity',
        'Enterprise AI and RAG Pipelines',
        'Technical SEO, AEO, and GEO',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: `${BASE_URL}/`,
      name: `${company.shortName} LLC`,
      publisher: { '@id': `${BASE_URL}/#organization` },
      inLanguage: 'en-US',
    },
  ];
}

function buildJsonLd(pageKey) {
  const meta = pagesMeta[pageKey] || pagesMeta.home;
  const canonicalUrl = `${BASE_URL}${meta.path === '/' ? '/' : meta.path}`;
  const graph = [...buildGlobalGraph()];

  // WebPage node
  const webPageType =
    pageKey === 'about'
      ? 'AboutPage'
      : pageKey === 'contact'
        ? 'ContactPage'
        : 'WebPage';

  graph.push({
    '@type': webPageType,
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': `${BASE_URL}/#website` },
    about: { '@id': `${BASE_URL}/#organization` },
    inLanguage: 'en-US',
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.hero-title', '.hero-lead', '.aeo-direct-answer'],
    },
  });

  // BreadcrumbList
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` }];
  if (meta.path !== '/') {
    crumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: meta.title.split('|')[0].trim(),
      item: canonicalUrl,
    });
  }
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: crumbs,
  });

  if (pageKey === 'home') {
    graph.push({
      '@type': 'ProfessionalService',
      '@id': `${BASE_URL}/#professionalservice`,
      name: `${company.shortName} LLC - ${company.tagline}`,
      image: company.ogImageUrl,
      url: `${BASE_URL}/`,
      telephone: company.phoneSchema,
      email: company.email,
      priceRange: '$$$$',
      areaServed: ['United States', 'Houston TX', 'North America', 'Worldwide'],
      address: {
        '@type': 'PostalAddress',
        addressLocality: company.address.locality,
        addressRegion: company.address.region,
        addressCountry: company.address.country,
      },
      description:
        'Enterprise custom software development, cloud infrastructure modernization, SAP GRC security, and AI consulting.',
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Enterprise IT & Software Engineering Services',
        itemListElement: servicesCatalog.map((s) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: s.name,
            description: s.summary,
            url: `${BASE_URL}/services#${s.anchor}`,
          },
        })),
      },
    });

    graph.push({
      '@type': 'ItemList',
      '@id': `${BASE_URL}/#sitenavigation`,
      name: 'CASPRO Main Navigation',
      itemListElement: [
        {
          '@type': 'SiteNavigationElement',
          position: 1,
          name: 'Home',
          description: meta.title,
          url: `${BASE_URL}/`,
        },
        ...navLinks.map((n, idx) => ({
          '@type': 'SiteNavigationElement',
          position: idx + 2,
          name: n.label,
          description: n.desc,
          url: `${BASE_URL}${n.href}`,
        })),
      ],
    });

    graph.push({
      '@type': 'HowTo',
      '@id': `${BASE_URL}/#delivery-framework`,
      name: 'The CASPRO Agile Delivery Framework',
      description: 'Four-step enterprise software engineering and cloud governance methodology.',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Discover & Audit',
          text: 'Audit legacy architecture, evaluate security posture, and define measurable project KPIs.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Blueprint & Design',
          text: 'Create scalable cloud topologies, microservice specifications, UI/UX systems, and sprint roadmaps.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Agile Build & CI/CD',
          text: 'Deliver bi-weekly sprints with automated testing, peer code reviews, continuous integration, and stakeholder demos.',
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'Scale & 24/7 Support',
          text: 'Execute production rollout, monitoring, performance tuning, GRC compliance verification, and SLA maintenance.',
        },
      ],
    });
  }

  if (pageKey === 'caseStudies') {
    graph.push({
      '@type': 'ItemList',
      name: 'CASPRO Enterprise Engineering Case Studies',
      itemListElement: [
        {
          '@type': 'Article',
          position: 1,
          headline: 'Global Logistics Enterprise: SAP GRC Access Control & SoD Overhaul',
          description:
            'Cleared 1,400+ Segregation of Duties conflicts across 18 subsidiaries, redesigned 350+ roles, and cut provisioning turnaround by 65%.',
          author: { '@id': `${BASE_URL}/#organization` },
          publisher: { '@id': `${BASE_URL}/#organization` },
          url: `${BASE_URL}/case-studies`,
        },
        {
          '@type': 'Article',
          position: 2,
          headline: 'FinTech Banking SaaS: High-Availability AWS Kubernetes Migration',
          description:
            'Migrated monolithic payments platform to Terraform-managed AWS EKS microservices with 99.99% uptime, 42ms API latency, and 48% cloud cost savings.',
          author: { '@id': `${BASE_URL}/#organization` },
          publisher: { '@id': `${BASE_URL}/#organization` },
          url: `${BASE_URL}/case-studies`,
        },
      ],
    });
  }

  if (pageKey === 'services') {
    graph.push({
      '@type': 'ItemList',
      name: 'CASPRO Enterprise Technology Practices',
      itemListElement: servicesCatalog.map((s, idx) => ({
        '@type': 'Service',
        position: idx + 1,
        name: s.name,
        description: s.summary,
        url: `${BASE_URL}/services#${s.anchor}`,
        provider: { '@id': `${BASE_URL}/#organization` },
      })),
    });
  }

  if (pageKey === 'roiCalculator') {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${BASE_URL}/roi-calculator#app`,
      name: 'CASPRO Enterprise Project Scope & ROI Calculator',
      url: `${BASE_URL}/roi-calculator`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      description:
        'Interactive enterprise scope estimator forecasting engineering sprint timelines, squad size, and cost advantages vs in-house domestic hiring.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      provider: { '@id': `${BASE_URL}/#organization` },
    });
  }

  if (meta.aeoFaqs && meta.aeoFaqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: meta.aeoFaqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

module.exports = {
  BASE_URL,
  company,
  navLinks,
  pagesMeta,
  servicesCatalog,
  buildJsonLd,
};
