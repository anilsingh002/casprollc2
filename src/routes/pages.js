const express = require('express');
const {
  BASE_URL,
  company,
  navLinks,
  pagesMeta,
  servicesCatalog,
  buildJsonLd,
} = require('../data/siteData');

const router = express.Router();

// Legacy .html and trailing-slash SEO 301 redirects
const legacyRedirects = {
  '/index.html': '/',
  '/about.html': '/about',
  '/services.html': '/services',
  '/case-studies.html': '/case-studies',
  '/roi-calculator.html': '/roi-calculator',
  '/calculator': '/roi-calculator',
  '/calculator.html': '/roi-calculator',
  '/contact.html': '/contact',
  '/privacy.html': '/privacy',
  '/terms.html': '/terms',
  '/security.html': '/security',
};

Object.entries(legacyRedirects).forEach(([oldPath, target]) => {
  router.get(oldPath, (req, res) => {
    res.redirect(301, target);
  });
});

// Helper to render EJS page with shared locals & edge caching headers
function renderPage(res, template, pageKey, statusCode = 200) {
  const meta = pagesMeta[pageKey] || pagesMeta.home;
  const canonicalUrl = `${BASE_URL}${meta.path === '/' ? '/' : meta.path}`;

  if (statusCode === 200) {
    res.set('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800');
    res.set('Link', `<${BASE_URL}/llms.txt>; rel="alternate"; type="text/markdown"`);
  } else {
    res.set('Cache-Control', 'no-store');
  }

  return res.status(statusCode).render(`pages/${template}`, {
    BASE_URL,
    company,
    navLinks,
    servicesCatalog,
    meta,
    canonicalUrl,
    jsonLd: buildJsonLd(pageKey),
  });
}

// Primary Clean SSR Routes
router.get('/', (req, res) => renderPage(res, 'home', 'home'));
router.get('/about', (req, res) => renderPage(res, 'about', 'about'));
router.get('/services', (req, res) => renderPage(res, 'services', 'services'));
router.get('/case-studies', (req, res) => renderPage(res, 'case-studies', 'caseStudies'));
router.get('/roi-calculator', (req, res) => renderPage(res, 'roi-calculator', 'roiCalculator'));
router.get('/contact', (req, res) => renderPage(res, 'contact', 'contact'));
router.get('/privacy', (req, res) => renderPage(res, 'privacy', 'privacy'));
router.get('/terms', (req, res) => renderPage(res, 'terms', 'terms'));
router.get('/security', (req, res) => renderPage(res, 'security', 'security'));

// Dynamic XML Sitemap (Canonical Extensionless URLs + Image Sitemap)
router.get('/sitemap.xml', (req, res) => {
  const lastmod = '2026-12-05';
  const urls = [
    {
      loc: `${BASE_URL}/`,
      changefreq: 'weekly',
      priority: '1.0',
      images: [
        {
          loc: `${BASE_URL}/assets/images/hero-tech.jpg`,
          title: 'CASPRO Enterprise Cloud Architecture and Network Infrastructure',
          caption: 'CASPRO enterprise software consulting, cloud modernization, and SAP GRC security architecture.',
        },
        {
          loc: `${BASE_URL}/assets/images/cloud-ai.jpg`,
          title: 'CASPRO Engineering Center and Security Hub',
          caption: 'Dedicated agile engineering squads and Zero-Trust architecture by CASPRO.',
        },
      ],
    },
    {
      loc: `${BASE_URL}/about`,
      changefreq: 'weekly',
      priority: '0.9',
      images: [
        {
          loc: `${BASE_URL}/assets/images/hero-tech.jpg`,
          title: 'CASPRO Enterprise Cloud Architecture',
        },
      ],
    },
    {
      loc: `${BASE_URL}/services`,
      changefreq: 'weekly',
      priority: '0.9',
      images: [
        {
          loc: `${BASE_URL}/assets/images/cloud-ai.jpg`,
          title: 'CASPRO Cloud Infrastructure and DevOps Engineering',
        },
      ],
    },
    { loc: `${BASE_URL}/roi-calculator`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${BASE_URL}/contact`, changefreq: 'monthly', priority: '0.8' },
    {
      loc: `${BASE_URL}/case-studies`,
      changefreq: 'monthly',
      priority: '0.8',
      images: [
        {
          loc: `${BASE_URL}/assets/images/hero-tech.jpg`,
          title: 'Fintech Cloud Migration Case Study',
        },
      ],
    },
    { loc: `${BASE_URL}/privacy`, changefreq: 'yearly', priority: '0.4' },
    { loc: `${BASE_URL}/terms`, changefreq: 'yearly', priority: '0.4' },
    { loc: `${BASE_URL}/security`, changefreq: 'yearly', priority: '0.4' },
  ];

  const xmlItems = urls
    .map((u) => {
      const imgTags = (u.images || [])
        .map(
          (img) => `    <image:image>
      <image:loc>${img.loc}</image:loc>
      <image:title>${img.title}</image:title>${img.caption ? `\n      <image:caption>${img.caption}</image:caption>` : ''}
    </image:image>`
        )
        .join('\n');

      return `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${imgTags ? `\n${imgTags}` : ''}
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${xmlItems}
</urlset>`;

  res.set('Content-Type', 'application/xml; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.send(xml);
});

// Robots.txt (Search Engines + Generative AI Search Crawlers)
router.get('/robots.txt', (req, res) => {
  const txt = `User-agent: *
Allow: /
Disallow: /api/

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Host: ${BASE_URL}
Sitemap: ${BASE_URL}/sitemap.xml
`;
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.send(txt);
});

// GEO: llms.txt Standard Summary for AI Engines (ChatGPT, Claude, Perplexity, Gemini)
router.get('/llms.txt', (req, res) => {
  const md = `# ${company.legalName} (${company.shortName})

> Houston-based enterprise IT consulting, custom software engineering, SAP Security & GRC, multi-cloud DevOps, cybersecurity, and AI systems firm delivering ~42% TCO reduction and 100% client IP ownership.

## Key Facts
- **Company**: ${company.legalName} (${company.shortName})
- **Location**: ${company.location}
- **Phone**: ${company.phoneDisplay}
- **Email**: ${company.email}
- **Response SLA**: ${company.sla}
- **Squad Onboarding**: ${company.onboardingTime}
- **Average TCO Savings vs US In-House**: ${company.tcoSavings}
- **SLA Uptime Guarantee**: ${company.uptimeSla}

## Core Pages
- [Home](${BASE_URL}/): Overview of CASPRO capabilities, delivery framework, and verified metrics.
- [About Us & Why Choose Us](${BASE_URL}/about): Engineering philosophy, core values, and 24/7 global delivery model.
- [Enterprise IT Services](${BASE_URL}/services): Detailed breakdown of 9 technology practices.
- [Case Studies](${BASE_URL}/case-studies): SAP GRC SoD remediation (1,400+ conflicts cleared) and FinTech AWS EKS modernization (99.99% uptime, -48% infra costs).
- [Interactive ROI Calculator](${BASE_URL}/roi-calculator): Real-time project scope, squad size, and cost savings estimator.
- [Contact Us](${BASE_URL}/contact): Enterprise RFP submission and 30-minute discovery consultation booking.

## Legal & Trust
- [Privacy Policy](${BASE_URL}/privacy)
- [Terms of Service](${BASE_URL}/terms)
- [Security Statement](${BASE_URL}/security)
- [Extended Technical Profile](${BASE_URL}/llms-full.txt)
`;
  res.set('Content-Type', 'text/markdown; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.send(md);
});

// GEO: Extended Knowledge Reference for Generative Engines
router.get('/llms-full.txt', (req, res) => {
  const serviceLines = servicesCatalog
    .map((s) => `### ${s.name}\n- URL: ${BASE_URL}/services#${s.anchor}\n- Summary: ${s.summary}`)
    .join('\n\n');

  const md = `# ${company.legalName} (${company.shortName}) - Complete Technical Reference

## Overview
${company.legalName} (${company.shortName}) is a US-headquartered (${company.location}) enterprise IT consulting and custom software engineering firm. CASPRO pairs US-based solutions architects with distributed senior engineering squads to deliver custom SaaS applications, SAP Security & GRC governance, Kubernetes cloud infrastructure, zero-trust cybersecurity, and enterprise AI systems.

## Quantitative Delivery Benchmarks
- **Enterprise Deployments**: ${company.deploymentsCount}
- **Production Uptime SLA**: ${company.uptimeSla}
- **Average Cloud & Engineering TCO Reduction**: ${company.tcoSavings} vs. domestic US hiring
- **Squad Onboarding Speed**: ${company.onboardingTime}
- **Inquiry Response SLA**: ${company.sla}
- **Client IP Ownership**: 100% from day one, zero vendor lock-in

## Services Catalog
${serviceLines}

## Engagement Models
1. **Dedicated Agile Squads**: Autonomous full-stack engineering teams (Developers, Solutions Architect, QA, DevOps) integrated into client Jira/Slack workflows with 2-week sprint elasticity.
2. **Fixed-Scope Milestones**: Pre-agreed project deliverables and fixed budgets for SAP GRC audits, cloud migrations, or platform MVPs.
3. **Fractional CTO & Strategic Advisory**: Executive architecture audits, FinOps cost optimization, and security compliance readiness.

## Contact
- Website: ${BASE_URL}/
- Phone: ${company.phoneDisplay}
- Email: ${company.email}
- Address: ${company.location}
`;
  res.set('Content-Type', 'text/markdown; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.send(md);
});

// RFC 9116 Security Contact File
router.get('/.well-known/security.txt', (req, res) => {
  const txt = `Contact: mailto:${company.email}
Contact: tel:${company.phoneSchema}
Expires: 2027-12-31T23:59:59.000Z
Preferred-Languages: en
Canonical: ${BASE_URL}/.well-known/security.txt
Policy: ${BASE_URL}/security
`;
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=86400');
  res.send(txt);
});

module.exports = router;
