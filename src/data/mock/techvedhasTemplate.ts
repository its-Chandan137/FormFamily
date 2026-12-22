import { START_ANCHOR } from '@/lib/constants';
import type { FormContent, LayoutElement, OwnField } from '@/types';

function sec(
  id: string,
  type: LayoutElement['type'],
  sectionLabel: string,
  props: Record<string, unknown>,
  insertAfter: string | null,
): LayoutElement {
  return {
    id,
    type,
    sectionLabel,
    props,
    insertAfter,
    hidden: false,
  };
}

function f(
  key: string,
  label: string,
  type: OwnField['type'],
  insertAfter: string | null,
  opts: Partial<Omit<OwnField, 'key' | 'label' | 'type' | 'insertAfter'>> = {},
): OwnField {
  return {
    key,
    label,
    type,
    insertAfter,
    required: opts.required ?? true,
    hidden: false,
    placeholder: opts.placeholder,
    helpText: opts.helpText,
    options: opts.options,
    colSpan: opts.colSpan,
  };
}

export function createTechVedhasLandingPageContent(): FormContent {
  const elements: LayoutElement[] = [
    sec(
      'tv_header',
      'page_header',
      'Top Brand Header',
      {
        brandName: 'Vedhas Technology Solutions',
        tagline: '4415 212th ST SE, Bothell WA 98021 | +1 614 622 1576',
        logoUrl:
          'https://techvedhas.com/wp-content/uploads/2025/10/vedhas-tecnology-solutions-private-limited-logo.png',
        backgroundStyle: 'white',
        ctaLabel: 'Contact Now',
        ctaHref: '#apply',
      },
      START_ANCHOR,
    ),
    sec(
      'tv_hero',
      'hero_banner',
      'Hero Banner',
      {
        badgeUrl: '',
        badgeText: 'US-BASED IT PARTNER',
        heading: 'Trusted IT Services & Software Solutions Company',
        body: 'From custom software development to managed IT support — we power US businesses with technology that drives growth, cuts costs, and outperforms the competition.',
        ctaLabel: 'Book Free Consultation',
        ctaHref: '#apply',
        backgroundImageUrl:
          'https://techvedhas.com/wp-content/uploads/2025/12/home-screen-background.webp',
        overlayColor: '#0A1623',
        overlayOpacity: 0.78,
        textAlign: 'center',
      },
      'tv_header',
    ),
    sec(
      'tv_clients',
      'logo_strip',
      'Client Logos Strip',
      {
        heading: 'Trusted By Leading Businesses',
        subtitle:
          'Partnering with startups, mid-sized companies, and enterprises across the United States.',
        logos: [
          {
            name: 'Easy Treatment',
            imageUrl:
              'https://techvedhas.com/wp-content/uploads/2025/11/Easy-Treatment-Logo-scaled.png',
          },
          {
            name: 'Phoqtek',
            imageUrl:
              'https://techvedhas.com/wp-content/uploads/2026/01/phoqtek.png',
          },
          {
            name: 'Pickleball Place',
            imageUrl:
              'https://techvedhas.com/wp-content/uploads/2026/01/pickleball-placet-logo.png',
          },
          {
            name: 'MSR Admissions',
            imageUrl:
              'https://techvedhas.com/wp-content/uploads/2025/11/MSR-logo.png',
          },
          {
            name: 'Oxywin',
            imageUrl:
              'https://techvedhas.com/wp-content/uploads/2026/01/oxywin-logo-2.webp',
          },
          {
            name: 'Kalakar',
            imageUrl:
              'https://techvedhas.com/wp-content/uploads/2026/01/kalakar-logo.png',
          },
        ],
      },
      'tv_hero',
    ),
    sec(
      'tv_about',
      'split_feature',
      'About Company',
      {
        imagePosition: 'left',
        imageUrl:
          'https://techvedhas.com/wp-content/uploads/2025/11/home-about-us-section-990x1024.png',
        imageAlt: 'Vedhas Technology Solutions team',
        eyebrow: 'About Company',
        heading: 'Your US-Based IT Partner for Growth, Innovation, and Results',
        leadText:
          'At Vedhas Technology Solutions, we don’t just deliver IT services — we deliver competitive advantage. Based in Bothell, Washington, we serve startups, growing mid-sized companies, and enterprises across the United States.',
        bullets: [
          'Managed IT support, custom software & AI-powered automation',
          'Cloud infrastructure and scalable enterprise architecture',
          'Healthcare, finance, retail, manufacturing & logistics expertise',
        ],
        closingNote:
          'Built around your business goals — not generic templates.',
        buttons: [{ label: 'Book Free Consultation', href: '#apply' }],
      },
      'tv_clients',
    ),
    sec(
      'tv_services',
      'icon_pillars',
      'Exclusive Services',
      {
        heading: 'End-to-End IT Services & Software Solutions',
        subtitle:
          'A complete suite of technology services designed to help American businesses modernize, scale, and succeed.',
        overlayColor: '#0A1623',
        overlayOpacity: 0.95,
        pillars: [
          {
            icon: 'check',
            title: 'QA Services',
            description:
              'Manual and automated testing to catch bugs before your users do.',
          },
          {
            icon: 'chart',
            title: 'AI Services',
            description:
              'Custom AI solutions to automate processes, predict outcomes, and scale smarter.',
          },
          {
            icon: 'shield',
            title: 'Sitecore Development',
            description:
              'Secure, scalable, personalized enterprise digital platforms.',
          },
          {
            icon: 'users',
            title: 'Staff Augmentation',
            description:
              'Pre-vetted developers, QA engineers & data scientists on demand.',
          },
          {
            icon: 'award',
            title: 'Data Consulting',
            description:
              'Modernize analytics, governance, and decision-making.',
          },
          {
            icon: 'graduation',
            title: 'Cloud Infrastructure',
            description:
              'Design, migrate, and manage scalable cloud infrastructure.',
          },
        ],
      },
      'tv_about',
    ),
    sec(
      'tv_process',
      'stats_grid',
      'Our 4-Step Process',
      {
        introTitle: 'OUR PROCESS',
        introBody: 'Our simple 4-step process to transform your technology.',
        introColor: '#0A1623',
        stats: [
          {
            icon: 'check',
            value: '01',
            description:
              'Research & Planning — We understand goals and create a clear roadmap.',
          },
          {
            icon: 'award',
            value: '02',
            description:
              'Design & Prototype — We craft user-friendly layouts and wireframes.',
          },
          {
            icon: 'chart',
            value: '03',
            description:
              'Develop & Build — We code secure, scalable, high-performance solutions.',
          },
          {
            icon: 'shield',
            value: '04',
            description:
              'Test & Launch — We ensure quality, deploy, and provide ongoing support.',
          },
        ],
      },
      'tv_services',
    ),
    sec(
      'tv_stats',
      'stats_grid',
      'Company Strategy & Stats',
      {
        introTitle: 'COMPANY STRATEGY',
        introBody:
          'Empowering US businesses with technology that delivers real results.',
        introColor: '#1A73E8',
        stats: [
          { icon: 'award', value: '270', description: 'Projects Done' },
          { icon: 'users', value: '26+', description: 'Happy US Clients' },
          { icon: 'clock', value: '20', description: 'Years Experience' },
          { icon: 'graduation', value: '60+', description: 'Skilled Experts' },
        ],
      },
      'tv_process',
    ),
    sec(
      'tv_testimonial',
      'testimonial',
      'Customer Feedback',
      {
        eyebrowHeading: 'Customer Feedback',
        eyebrowSubtitle:
          'Partnering with US-based startups, enterprises, and global brands.',
        quote:
          "They didn't merely construct what we requested; they also returned with concepts regarding user flow and app flexibility that, to be honest, we hadn't even considered.",
        attribution: 'John Mizzi — Co Founder & CEO',
        imageUrl:
          'https://techvedhas.com/wp-content/uploads/2026/01/laver-logo.png',
        imageAlt: 'Lever Auto logo',
      },
      'tv_stats',
    ),
    sec(
      'tv_form_section',
      'form_section',
      'Consultation Form (#apply)',
      {
        anchorId: 'apply',
        heading: 'Get Your Free Expert Consultation Today',
        subheading: 'Your Solution Starts with Our Support Team',
        introText:
          'At Vedhas Technology, our dedicated team is always ready to assist you with quick, reliable, and personalized solutions.',
        submitLabel: 'Get Your Free Consultation',
        disclaimerText: '',
        contactEmail: 'info@techvedhas.com',
      },
      'tv_testimonial',
    ),
    sec(
      'tv_faq',
      'accordion',
      'Frequently Asked Questions',
      {
        heading: 'Frequently Asked Questions',
        tone: 'dark',
        backgroundColor: '#0A1623',
        items: [
          {
            title: 'Do you offer quick MVP development for startups?',
            intro:
              'Yes. We develop fast and scalable MVPs in 4–6 weeks, helping startups quickly validate ideas, attract investors, and launch sooner.',
            bullets: [],
          },
          {
            title:
              'How does Vedhas help businesses with digital transformation?',
            intro:
              'We modernize legacy systems, digitize business processes, integrate cloud infrastructure, implement automation, and develop scalable digital products.',
            bullets: [],
          },
          {
            title: 'Do you build industry-specific digital solutions?',
            intro:
              'Absolutely. We deliver customized solutions for fintech, e-commerce, logistics, healthcare, EdTech, SaaS, and enterprise applications.',
            bullets: [],
          },
          {
            title: 'How do you ensure product quality and security?',
            intro:
              'We follow strict QA processes including manual testing, automation testing, performance testing, and security audits.',
            bullets: [],
          },
          {
            title: 'Do you sign NDAs before project discussion?',
            intro:
              'Yes. We prioritize privacy and ensure confidentiality for all client documents, ideas, and projects.',
            bullets: [],
          },
        ],
      },
      'tv_timeline',
    ),
    sec(
      'tv_cta_banner',
      'banner_cta',
      'Pre-Footer CTA Banner',
      {
        heading: 'Looking for the Best IT Business Solutions?',
        subtitle:
          'Talk with our US-based team about your next software, AI, or cloud initiative.',
        ctaLabel: 'Book Free Consultation',
        ctaHref: '#apply',
        tone: 'dark',
        backgroundColor: '#1A73E8',
        backgroundImageUrl:
          'https://techvedhas.com/wp-content/uploads/2025/10/new.jpg',
        overlayColor: '#1A73E8',
        overlayOpacity: 0.78,
      },
      'tv_faq',
    ),
    sec(
      'tv_footer',
      'site_footer',
      'Site Footer',
      {
        brandName: 'Vedhas Technology Solutions LLC',
        logoUrl:
          'https://techvedhas.com/wp-content/uploads/2025/10/vedhas-tecnology-solutions-private-limited-logo.png',
        backgroundColor: '#0A1623',
        copyrightBackgroundColor: '#000000',
        addressLines: [
          '4415 212th ST SE, Bothell WA 98021 (US)',
          '+1 614 622 1576 (US)',
          'info@techvedhas.com',
        ],
        links: [
          { label: 'Services', href: '#tv_services' },
          { label: 'About', href: '#tv_about' },
          { label: 'FAQ', href: '#tv_faq' },
          { label: 'Contact', href: '#apply' },
        ],
        newsletterHeading: 'NEWSLETTER',
        showNewsletter: true,
        copyrightText:
          '© 2026 Vedhas Technology Solutions. All rights reserved.',
      },
      'tv_cta_banner',
    ),
  ];

  const ownFields: OwnField[] = [
    f('tv_full_name', 'Full Name', 'text', 'tv_form_section', {
      placeholder: 'Full name',
      colSpan: 1,
    }),
    f('tv_email', 'Email', 'email', 'tv_full_name', {
      placeholder: 'Email',
      colSpan: 1,
    }),
    f('tv_phone', 'Phone Number', 'phone', 'tv_email', {
      placeholder: 'Phone',
      colSpan: 1,
    }),
    f('tv_company', 'Company', 'text', 'tv_phone', {
      placeholder: 'Company',
      colSpan: 1,
    }),
    f('tv_budget', 'Project Budget', 'select', 'tv_company', {
      placeholder: 'Select Budget',
      options: [
        'Less than $1,000',
        '$1,000 - $5,000',
        '$5,000 - $10,000',
        '$10,000+',
      ],
      colSpan: 1,
    }),
    f('tv_timeline', 'Timeline', 'select', 'tv_budget', {
      placeholder: 'Select Timeline',
      options: ['Urgent (1-2 weeks)', '1 Month', '2-3 Months', 'Flexible'],
      colSpan: 1,
    }),
  ];

  return {
    settings: {
      companyName: 'Vedhas Technology Solutions',
      title: 'TechVedhas Clone | Vedhas Technology Solutions',
      submitLabel: 'Get Your Free Consultation',
      successMessage:
        'Thank you! Our team will reach out shortly to schedule your free consultation.',
      layoutColumns: 2,
      mobileLayoutColumns: 1,
      formWidth: 'full',
      primaryColor: '#1A73E8',
      secondaryColor: '#0A1623',
      accentColor: '#F0A202',
      fontFamily: 'inter',
      pageMode: 'page',
      animationStyle: 'none',
    },
    ownFields,
    elements,
    overrides: {},
    locks: [],
  };
}
