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
  };
}

export function createJsocLandingPageContent(): FormContent {
  const elements: LayoutElement[] = [
    sec(
      'jsoc_header',
      'page_header',
      'Top Brand Header',
      {
        brandName: 'Gratitude Initiative',
        tagline: 'Military Child Education Programs',
        logoUrl: '/images/jsoc/gi-logo.svg',
        backgroundStyle: 'light-gradient',
        ctaLabel: '',
        ctaHref: '#apply',
      },
      START_ANCHOR,
    ),
    sec(
      'jsoc_hero',
      'hero_banner',
      'Hero Banner',
      {
        badgeUrl: '/images/jsoc/gi-crest.svg',
        badgeText: 'MILITARY CHILD EDUCATION PROGRAMS',
        heading: 'CALLING ALL JSOC FAMILIES WITH MIDDLE & HIGH SCHOOL STUDENTS',
        body: 'Gratitude Initiative (GI) is now accepting applications for our one-of-a-kind college and career prep program for students in grades 8-12. Our proven program is provided at no cost to qualified military and veteran families thanks to our great donors.',
        ctaLabel: 'GET STARTED',
        ctaHref: '#apply',
        backgroundImageUrl: '/images/jsoc/hero-students.svg',
        overlayColor: '#252b69',
        overlayOpacity: 0.82,
        textAlign: 'center',
      },
      'jsoc_header',
    ),
    sec(
      'jsoc_sticky_nav',
      'sticky_nav',
      'Sticky Sub-Navigation',
      {
        backgroundColor: '#10165e',
        sticky: true,
        links: [
          {
            label: "CHALLENGES AND RISKS FOR TODAY'S STUDENTS",
            href: '#challenges',
          },
          { label: 'DETAILED PROGRAM OVERVIEW', href: '#overview' },
          { label: 'GET STARTED', href: '#apply' },
        ],
      },
      'jsoc_hero',
    ),
    sec(
      'jsoc_value_banner',
      'banner_cta',
      'Value Statement Banner',
      {
        heading: 'PROVEN RESULTS. HAPPY PARENTS. SUCCESSFUL STUDENTS.',
        subtitle: '',
        body: 'Gratitude Initiative is a non-profit that focuses specifically on helping military and veteran teens achieve their college and career dreams. As part of GI, you’ll receive the most comprehensive college and career counseling, SAT/ACT test prep, and financial aid counseling program available today.',
        tone: 'light',
        backgroundColor: '#f4f5f7',
      },
      'jsoc_sticky_nav',
    ),
    sec(
      'jsoc_quick_facts',
      'split_feature',
      'Quick Facts Split',
      {
        imagePosition: 'left',
        imageUrl: '/images/jsoc/hero-students.svg',
        imageAlt: 'Smiling military teens in program',
        eyebrow: 'QUICK FACTS',
        heading: 'GI COLLEGE SUCCESS ACADEMY PROGRAM',
        bullets: [
          'Enroll as early as the 8th grade – support continues until college graduation!',
          'Access our online program anywhere around the globe.',
          'Degreed experts will work directly with you and your student via email, phone, or chat.',
          'Our step-by-step program saves time and reduces the stress of preparing for your student’s future.',
          'Customized action plan – you’ll know what to do and when to do it.',
          'Unlimited access to your team of advisors.',
          'Career counseling and major selection to ensure a successful future.',
          'College selection and admissions counseling – We’ll help your student shine! Includes reviews for all applications.',
          'Test prep for SAT®, ACT®, and PSAT®.',
          'Financial aid and scholarship counseling – includes review of all financial aid forms.',
        ],
        closingNote:
          'Enrolled students are also eligible to apply for scholarships.',
        buttons: [
          {
            label: "CHALLENGES AND RISKS FOR TODAY'S STUDENTS",
            href: '#challenges',
          },
          { label: 'DETAILED PROGRAM OVERVIEW', href: '#overview' },
          {
            label: 'ABOUT GI VIDEO',
            href: '#vid',
            videoUrl: 'https://player.vimeo.com/video/735060108?autoplay=1',
          },
        ],
      },
      'jsoc_value_banner',
    ),
    sec(
      'jsoc_testimonial_wyatt',
      'testimonial',
      'Student Testimonial (Wyatt)',
      {
        quote:
          "THE CONSTANT SUPPORT I'VE RECEIVED DURING THE PROGRAM ALLOWED ME TO SUCCEED IN MY COLLEGE JOURNEY BEYOND WHAT I EVER IMAGINED.",
        attribution: 'Wyatt J. (Student)',
        imageUrl: '/images/jsoc/campus-walkway.svg',
        imageAlt: 'Students sitting together on campus walkway',
      },
      'jsoc_quick_facts',
    ),
    sec(
      'jsoc_pillars',
      'icon_pillars',
      'Proven Approach Pillars',
      {
        heading:
          'OUR PROVEN APPROACH FOCUSES ON LONG-TERM SUCCESS FOR EVERY STUDENT',
        subtitle:
          'Focusing on the Right College, the Right Career, at the Right Price ensures students stay on track and graduate in four years.',
        backgroundImageUrl: '/images/jsoc/graduation-caps.svg',
        overlayColor: '#252b69',
        overlayOpacity: 0.7,
        pillars: [
          { icon: 'clock', title: 'SAVES TIME', description: '' },
          { icon: 'heart', title: 'REDUCES STRESS', description: '' },
          { icon: 'dollar', title: 'SAVES MONEY', description: '' },
        ],
      },
      'jsoc_testimonial_wyatt',
    ),
    sec(
      'jsoc_stats',
      'stats_grid',
      'Tangible Results Stats',
      {
        introTitle: 'PROVEN PROGRAM = TANGIBLE RESULTS',
        introBody: 'Over the past five years, our students’ results show:',
        introFootnote:
          '*Results based on survey of high school seniors who successfully completed our program.',
        introColor: '#252b69',
        stats: [
          {
            icon: 'award',
            value: '96%',
            description:
              'of seniors were accepted into one or both of their top 2 college choices.',
          },
          {
            icon: 'chart',
            value: '100%',
            description:
              'of families said the program helped them save time and reduce stress in the home.',
          },
          {
            icon: 'dollar',
            value: '$23,196',
            description:
              'average financial aid awarded per student each year by their college or university.',
          },
        ],
      },
      'jsoc_pillars',
    ),
    sec(
      'jsoc_sponsors',
      'logo_strip',
      'Proud Sponsors',
      {
        heading: 'PROUD SPONSORS',
        subtitle:
          'GI’s College Success Academy Program is provided free of charge thanks to our grateful donors.',
        bannerImageUrl: '/images/jsoc/sponsors-banner.svg',
        logos: [
          { name: 'Gary Sinise Foundation' },
          { name: 'Whataburger' },
          { name: 'Texas A&M University' },
        ],
      },
      'jsoc_stats',
    ),
    sec(
      'jsoc_testimonial_tabetha',
      'testimonial',
      'Parent Testimonial (Tabetha)',
      {
        quote:
          "AS WE PREPARE FOR ANOTHER MOVE, TO ANOTHER COUNTRY NO LESS, I CONTINUE TO COUNT MY BLESSINGS THAT WE CAN RELY ON YOUR GUIDANCE FOR OUR DAUGHTER AS SHE NAVIGATES HER SENIOR YEAR. TRULY, IT BRINGS ME COMFORT THAT WE WON'T BE ALONE OVER THERE.",
        attribution: 'Tabetha L. (Parent)',
        imageUrl: '/images/jsoc/students-classroom.svg',
        imageAlt: 'Student in classroom',
      },
      'jsoc_sponsors',
    ),
    sec(
      'jsoc_form_section',
      'form_section',
      'Priority Enrollment Form (#apply)',
      {
        anchorId: 'apply',
        heading: "LET'S GET STARTED",
        urgencyNote: '(Apply soon: space fills up quickly so don’t delay.)',
        subheading: 'JSOC Families Receive Priority Enrollment.',
        introText:
          'After you complete the form below and click submit, you will receive an email with your expedited application instructions as well as information about how your additional students (if applicable) can apply. Completing the application will take just a few minutes and can be completed by a parent.',
        submitLabel: 'Submit',
        disclaimerText:
          'This enrollment page is intended solely for families associated with the specific organization listed above. If you are not part of this specific organization, please visit www.gratitudeinitiative.org for more information.',
        contactEmail: 'apply@gratitudeinitiative.org',
      },
      'jsoc_testimonial_tabetha',
    ),
    sec(
      'jsoc_challenges_banner',
      'banner_cta',
      'Challenges & Risks Divider',
      {
        anchorId: 'challenges',
        heading: "CHALLENGES AND RISKS FOR TODAY'S STUDENTS",
        subtitle:
          'Poor Planning Leads to Costly Mistakes for Students and Families.',
        tone: 'dark',
        backgroundColor: '#252b69',
        backgroundImageUrl: '/images/jsoc/hero-students.svg',
        overlayOpacity: 0.82,
      },
      'jsoc_form_section',
    ),
    sec(
      'jsoc_costs_columns',
      'content_columns',
      'Rising Costs & Student Debt',
      {
        tone: 'light',
        backgroundColor: '#f4f5f7',
        columns: [
          {
            heading:
              'THE COST OF A DEGREE IS RISING WHILE COLLEGE ADMISSIONS AND SCHOLARSHIPS ARE MORE COMPETITIVE THAN EVER',
            blocks: [
              {
                subheading:
                  'Per Year – Average Cost for Tuition, Fees, and Room/Board',
                bullets: [
                  'In-State Public University: $25,864',
                  'Out-of-State Public University: $43,721',
                  'Private University: $54,501',
                ],
              },
              {
                subheading: 'Student Loan Debt is at an All-Time High',
                text: '$37,584 – Average amount of debt held by students at graduation.',
              },
            ],
          },
          {
            heading: '',
            blocks: [
              {
                text: 'Student loans can be a debilitating burden for a recent graduate. Not only does debt keep them from achieving their financial goals, it can cause unnecessary stress and limit career options.',
              },
              {
                text: 'With few resources available, many parents leave major decisions to their teens, who are unprepared and unequipped to make decisions about their future on their own.',
              },
              {
                text: 'Without formal counseling and preparation, students often make poor choices that leave them unhappy and struggling to graduate on time.',
              },
            ],
          },
        ],
      },
      'jsoc_challenges_banner',
    ),
    sec(
      'jsoc_mistakes_columns',
      'content_columns',
      'Costly Mistakes & Regret (Dark)',
      {
        tone: 'dark',
        backgroundColor: '#252b69',
        columns: [
          {
            heading: 'THE REALITY OF COSTLY MISTAKES',
            blocks: [
              {
                subheading:
                  'Approximately 60% of college students take SIX YEARS to earn a four-year bachelor’s degree.*',
                bullets: [
                  'Only 41% of students graduate within four years.',
                  'Extra years mean extra costs — up to $90,000 more for two additional years of tuition, room, and board.',
                  'Delayed graduation also delays entry into the workforce and earning potential.',
                ],
              },
              {
                subheading:
                  'Approximately 30% of students change their major at least once.*',
                bullets: [
                  'Changing majors often results in lost credits and additional semesters.',
                  'Early career counseling helps students choose the right path before enrolling.',
                ],
              },
            ],
            footnote: '*National Center for Education Statistics',
          },
          {
            heading: 'REGRET AND FAILURE',
            blocks: [
              {
                text: 'Nationwide, the freshman retention rate is just 67.2%, and the college dropout rate is 32.9%.',
              },
              {
                text: 'Why do so many students struggle or drop out? Common causes include:',
                bullets: [
                  'Choosing a college that is not the right academic or social fit.',
                  'Entering college without a clear career or major direction.',
                  'Underestimating the total financial cost and running out of funding.',
                  'Lack of a structured support team to guide them through transitions.',
                ],
              },
            ],
            footnote: '*Strada-Gallup',
          },
        ],
      },
      'jsoc_costs_columns',
    ),
    sec(
      'jsoc_prosper_banner',
      'banner_cta',
      'To Prosper Divider (#overview)',
      {
        anchorId: 'overview',
        heading: 'TO PROSPER',
        subtitle:
          'A proprietary approach to college and career success based on two decades of experience helping thousands of students.',
        tone: 'dark',
        backgroundColor: '#252b69',
        backgroundImageUrl: '/images/jsoc/hero-students.svg',
        overlayOpacity: 0.82,
      },
      'jsoc_mistakes_columns',
    ),
    sec(
      'jsoc_academy_split',
      'split_feature',
      'College Success Academy Intro',
      {
        imagePosition: 'right',
        imageUrl: '/images/jsoc/students-classroom.svg',
        imageAlt: 'Teens collaborating outdoors',
        eyebrow: '',
        heading: 'GI’S COLLEGE SUCCESS ACADEMY',
        leadText:
          'We offer the most comprehensive career and college admissions counseling, test prep, and financial-aid counseling program available today.',
        closingNote: 'Save Time – Reduce Stress – Save Money',
        bullets: [],
        buttons: [],
      },
      'jsoc_prosper_banner',
    ),
    sec(
      'jsoc_testimonial_ethan',
      'testimonial',
      'Grades 8-12 & Testimonial (Ethan)',
      {
        eyebrowHeading: 'ENROLLING STUDENTS IN GRADES 8 – 12',
        eyebrowSubtitle:
          'Unlimited access and support from the time of enrollment through college graduation.',
        quote:
          'IT HAS BEEN GREAT HAVING A TEAM OF ADVISORS TO GUIDE US THROUGHOUT THE ENTIRE PROCESS AND TALK WITH ANY TIME WE NEEDED HELP.',
        attribution: 'Ethan (Student)',
        imageUrl: '/images/jsoc/students-walking.svg',
        imageAlt: 'High school students walking on campus',
      },
      'jsoc_academy_split',
    ),
    sec(
      'jsoc_families_receive',
      'split_feature',
      'GI Families Receive (7 Features)',
      {
        imagePosition: 'left',
        imageUrl: '/images/jsoc/campus-walkway.svg',
        imageAlt: 'Smiling students',
        eyebrow: 'GI FAMILIES RECEIVE...',
        heading: 'A CUSTOMIZED PLAN AND EXPERT GUIDANCE EVERY STEP OF THE WAY',
        leadText: 'We’ll walk you and your student through the entire process.',
        bullets: [],
        features: [
          {
            title: 'A TEAM OF EXPERT ADVISORS',
            description:
              'Degreed professionals with years of experience in college admissions, career counseling, and financial aid.',
          },
          {
            title: '24/7 ACCESS TO YOUR PASSWORD-PROTECTED PORTAL',
            description:
              'Log in anytime from anywhere in the world to access your customized roadmap, tools, and resources.',
          },
          {
            title: 'UNLIMITED ACCESS TO YOUR ADVISORY TEAM',
            description:
              'Connect via email, phone, or chat whenever you or your student have questions.',
          },
          {
            title: 'STEP-BY-STEP GUIDE',
            description:
              'Clear monthly milestones so nothing falls through the cracks from 8th grade through college graduation.',
          },
          {
            title: 'A CUSTOM PLAN FOR YOUR STUDENT',
            description:
              'Tailored to your student’s unique strengths, interests, grades, and family goals.',
          },
          {
            title: 'TIMELY EMAIL REMINDERS',
            description:
              'Stay ahead of critical testing, application, scholarship, and financial aid deadlines.',
          },
          {
            title: 'HUDDLES',
            description:
              'Interactive live sessions covering timely topics for parents and students.',
          },
        ],
        buttons: [],
      },
      'jsoc_testimonial_ethan',
    ),
    sec(
      'jsoc_services_accordion',
      'accordion',
      'Detailed Services Accordion',
      {
        heading: '',
        tone: 'dark',
        backgroundColor: '#252b69',
        items: [
          {
            title: 'UNLIMITED CAREER COUNSELING',
            intro:
              'Students discover careers and majors aligned with their natural strengths, interests, and personality before spending a dime on tuition.',
            bullets: [
              'Comprehensive career & personality assessments',
              'Exploration of high-demand career paths and salary outlooks',
              'Major-to-career alignment counseling',
              'Guidance on internships and extracurriculars',
            ],
          },
          {
            title: 'UNLIMITED COLLEGE SELECTION COUNSELING',
            intro:
              'Find the schools that fit your student academically, socially, and financially.',
            bullets: [
              'Personalized balanced college list (Reach, Target, Likely)',
              'In-depth school research and campus visit prep',
              'Comparison of graduation rates and outcomes',
              'Honors college and special program identification',
            ],
          },
          {
            title: 'UNLIMITED COLLEGE ADMISSIONS COUNSELING',
            intro:
              'Stand out in a competitive admissions landscape with expert reviews of every application component.',
            bullets: [
              'High school course planning & rigor guidance',
              'Unlimited essay brainstorming and editing reviews',
              'Activity resume & recommendation letter strategy',
              'Interview preparation and deferral/waitlist support',
            ],
          },
          {
            title: 'UNLIMITED SAT®, ACT®, & PSAT/NMSQT® TEST PREP',
            intro:
              'Full online test preparation included at no additional cost.',
            bullets: [
              'Diagnostic testing to identify strengths and gaps',
              'Self-paced video lessons and practice drills',
              'Full-length timed practice exams',
              'Test-taking strategy and pacing coaching',
            ],
          },
          {
            title: 'UNLIMITED FINANCIAL AID COUNSELING',
            intro:
              'Maximize merit scholarships, grants, and military education benefits while minimizing student debt.',
            bullets: [
              'FAFSA® & CSS Profile® line-by-line review',
              'Merit scholarship & institutional aid negotiation strategy',
              'GI Bill® and military benefit coordination',
              'Award letter comparison and net-price analysis',
            ],
          },
        ],
      },
      'jsoc_families_receive',
    ),
    sec(
      'jsoc_closing_cta',
      'banner_cta',
      'Closing CTA Banner',
      {
        heading: 'PROVEN RESULTS. HAPPY PARENTS. SUCCESSFUL STUDENTS.',
        ctaLabel: 'GET STARTED',
        ctaHref: '#apply',
        tone: 'dark',
        backgroundColor: '#252b69',
        backgroundImageUrl: '/images/jsoc/hero-students.svg',
        overlayOpacity: 0.82,
      },
      'jsoc_services_accordion',
    ),
    sec(
      'jsoc_donate_banner',
      'trust_donate',
      'Show Your Gratitude (Donate)',
      {
        heading: 'SHOW YOUR GRATITUDE',
        subtext:
          'THE GRATITUDE INITIATIVE IS A 501(C)(3) TAX-EXEMPT NON-PROFIT ORGANIZATION. TAX ID 46-3306022',
        ctaLabel: 'DONATE NOW',
        ctaHref: 'https://gratitudeinitiative.org/donate/',
        backgroundImageUrl: '/images/jsoc/graduation-caps.svg',
        overlayColor: '#414042',
        overlayOpacity: 0.55,
        badges: [
          {
            label: 'Candid Platinum Transparency 2026',
            imageUrl: '',
            href: 'https://www.guidestar.org/profile/46-3306022',
          },
          {
            label: 'Charity Navigator Four-Star Rating 2026',
            imageUrl: '',
            href: 'https://www.charitynavigator.org/ein/463306022',
          },
        ],
      },
      'jsoc_closing_cta',
    ),
    sec(
      'jsoc_footer',
      'site_footer',
      'Site Footer',
      {
        brandName: 'Gratitude Initiative',
        logoUrl: '/images/jsoc/gi-logo.svg',
        addressLines: [
          '4601 Saint Amand Circle, Suite 101',
          'Fort Worth, TX 76126',
          '(817) 200-7465',
          'info@gratitudeinitiative.org',
        ],
        links: [
          { label: 'About', href: '#overview' },
          { label: "GI's Programs", href: '#overview' },
          { label: 'Our Results', href: '#challenges' },
          { label: 'Partners', href: '#apply' },
          { label: 'Apply for Educational Programs', href: '#apply' },
          { label: 'Donate', href: 'https://gratitudeinitiative.org/donate/' },
        ],
        newsletterHeading: 'JOIN OUR MISSION',
        showNewsletter: true,
        copyrightText:
          '© 2026 Gratitude Initiative | (817) 200-7465 | 4601 Saint Amand Circle, Suite 101, Fort Worth, TX 76126 | Privacy Policy',
      },
      'jsoc_donate_banner',
    ),
  ];

  const ownFields: OwnField[] = [
    f('service_member_first', "Service Member's First Name", 'text', null, {
      placeholder: 'First',
    }),
    f(
      'service_member_last',
      "Service Member's Last Name",
      'text',
      'service_member_first',
      { placeholder: 'Last' },
    ),
    f('unit', 'Unit', 'text', 'service_member_last', {
      placeholder: 'e.g. JSOC',
    }),
    f('poc_name', 'Point of Contact Name', 'text', 'unit', {
      helpText: '(either service member or spouse)',
    }),
    f('poc_email', 'Point of Contact Email', 'email', 'poc_name'),
    f(
      'poc_email_confirm',
      'Confirm Point of Contact Email',
      'email',
      'poc_email',
    ),
    f('poc_phone', 'Point of Contact Phone', 'phone', 'poc_email_confirm'),
    f('student_first', "Student's First Name", 'text', 'poc_phone', {
      placeholder: 'First',
    }),
    f('student_last', "Student's Last Name", 'text', 'student_first', {
      placeholder: 'Last',
    }),
    f('student_age', "Student's Age", 'select', 'student_last', {
      options: ['13', '14', '15', '16', '17', '18', '19'],
    }),
    f('student_grade', "Student's Grade", 'select', 'student_age', {
      options: ['8th', '9th', '10th', '11th', '12th'],
    }),
  ];

  return {
    settings: {
      companyName: 'Gratitude Initiative',
      title: 'Enrollment - JSOC | Gratitude Initiative',
      submitLabel: 'Submit',
      successMessage:
        'Thank you! You will receive an email with your expedited JSOC application instructions shortly.',
      layoutColumns: 2,
      mobileLayoutColumns: 1,
      formWidth: 'full',
      primaryColor: '#252b69',
      secondaryColor: '#10165e',
      accentColor: '#a52225',
      fontFamily: 'exo',
      pageMode: 'page',
    },
    ownFields,
    elements,
    overrides: {},
    locks: [],
  };
}

export function createLandingPageFromTemplate(opts: {
  pageName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}): FormContent {
  const brand = opts.pageName.trim() || 'Your Brand';
  const uid = Math.random().toString(36).slice(2, 7);
  const id = (s: string) => `${s}_${uid}`;

  const elements: LayoutElement[] = [
    sec(
      id('header'),
      'page_header',
      'Top Brand Header',
      {
        brandName: brand,
        tagline: 'Welcome to our program',
        logoUrl: '',
        backgroundStyle: 'light-gradient',
        ctaLabel: 'GET STARTED',
        ctaHref: '#apply',
      },
      START_ANCHOR,
    ),
    sec(
      id('hero'),
      'hero_banner',
      'Hero Banner',
      {
        badgeUrl: '',
        badgeText: brand.toUpperCase(),
        heading: brand.toUpperCase(),
        body: 'Introduce your flagship program, mission, or offer here with a clear value proposition and call to action.',
        ctaLabel: 'GET STARTED',
        ctaHref: '#apply',
        backgroundImageUrl: '',
        overlayColor: opts.primaryColor,
        overlayOpacity: 0.85,
        textAlign: 'center',
      },
      id('header'),
    ),
    sec(
      id('sticky_nav'),
      'sticky_nav',
      'Sticky Sub-Navigation',
      {
        backgroundColor: opts.secondaryColor,
        sticky: true,
        links: [
          { label: 'HIGHLIGHTS', href: '#highlights' },
          { label: 'PROGRAM OVERVIEW', href: '#overview' },
          { label: 'GET STARTED', href: '#apply' },
        ],
      },
      id('hero'),
    ),
    sec(
      id('quick_facts'),
      'split_feature',
      'Program Highlights Split',
      {
        anchorId: 'highlights',
        imagePosition: 'left',
        imageUrl: '',
        imageAlt: `${brand} overview`,
        eyebrow: 'QUICK FACTS',
        heading: `WHY CHOOSE ${brand.toUpperCase()}`,
        bullets: [
          'Step-by-step guided onboarding tailored to your goals.',
          'Dedicated support from experienced specialists.',
          'Transparent milestones and measurable results.',
        ],
        closingNote: 'Get started in just a few minutes.',
        buttons: [{ label: 'APPLY NOW', href: '#apply' }],
      },
      id('sticky_nav'),
    ),
    sec(
      id('pillars'),
      'icon_pillars',
      'Key Benefits Pillars',
      {
        heading: 'OUR PROVEN APPROACH FOCUSES ON LONG-TERM SUCCESS',
        subtitle: 'Designed to save time, reduce stress, and deliver results.',
        backgroundImageUrl: '',
        overlayColor: opts.primaryColor,
        overlayOpacity: 0.85,
        pillars: [
          { icon: 'clock', title: 'SAVES TIME', description: '' },
          { icon: 'heart', title: 'REDUCES STRESS', description: '' },
          { icon: 'dollar', title: 'MAXIMIZES VALUE', description: '' },
        ],
      },
      id('quick_facts'),
    ),
    sec(
      id('stats'),
      'stats_grid',
      'Tangible Results Stats',
      {
        introTitle: 'PROVEN RESULTS',
        introBody: 'Key outcomes from our participants:',
        introFootnote: '*Based on participant surveys.',
        introColor: opts.primaryColor,
        stats: [
          {
            icon: 'award',
            value: '96%',
            description: 'satisfaction across enrolled participants.',
          },
          {
            icon: 'chart',
            value: '100%',
            description: 'reported saving time during the process.',
          },
          {
            icon: 'dollar',
            value: '4.9/5',
            description: 'average program rating from families.',
          },
        ],
      },
      id('pillars'),
    ),
    sec(
      id('testimonial'),
      'testimonial',
      'Featured Testimonial',
      {
        quote: 'THE SUPPORT WE RECEIVED MADE ALL THE DIFFERENCE FROM DAY ONE.',
        attribution: 'Alex M. (Participant)',
        imageUrl: '',
        imageAlt: 'Participant story',
      },
      id('stats'),
    ),
    sec(
      id('form_section'),
      'form_section',
      'Embedded Form (#apply)',
      {
        anchorId: 'apply',
        heading: "LET'S GET STARTED",
        urgencyNote: '',
        subheading: `Apply for ${brand}`,
        introText:
          'Complete the form below and click submit to receive your next steps.',
        submitLabel: 'Submit',
        disclaimerText: '',
        contactEmail: '',
      },
      id('testimonial'),
    ),
    sec(
      id('accordion'),
      'accordion',
      'FAQ / Services Accordion',
      {
        anchorId: 'overview',
        heading: 'FREQUENTLY ASKED QUESTIONS',
        tone: 'dark',
        backgroundColor: opts.primaryColor,
        items: [
          {
            title: 'HOW DOES THE PROGRAM WORK?',
            intro:
              'Once you submit your details, our team reviews your application and sends your personalized onboarding steps.',
            bullets: [
              'Dedicated advisor support',
              '24/7 access to your portal',
            ],
          },
          {
            title: 'WHO IS ELIGIBLE TO APPLY?',
            intro:
              'Review eligibility criteria and customize this section for your audience.',
            bullets: ['Fast online registration', 'No hidden fees'],
          },
        ],
      },
      id('form_section'),
    ),
    sec(
      id('footer'),
      'site_footer',
      'Site Footer',
      {
        brandName: brand,
        logoUrl: '',
        addressLines: [
          'Your Address Line 1',
          'City, State ZIP',
          'contact@example.org',
        ],
        links: [
          { label: 'Highlights', href: '#highlights' },
          { label: 'Overview', href: '#overview' },
          { label: 'Apply Now', href: '#apply' },
        ],
        newsletterHeading: 'STAY CONNECTED',
        showNewsletter: true,
        copyrightText: `© 2026 ${brand} | All rights reserved.`,
      },
      id('accordion'),
    ),
  ];

  const ownFields: OwnField[] = [
    f('first_name', 'First Name', 'text', null, { placeholder: 'First' }),
    f('last_name', 'Last Name', 'text', 'first_name', { placeholder: 'Last' }),
    f('email', 'Email Address', 'email', 'last_name', {
      placeholder: 'you@example.com',
    }),
    f('phone', 'Phone Number', 'phone', 'email', { required: false }),
  ];

  return {
    settings: {
      companyName: brand,
      title: brand,
      submitLabel: 'Submit',
      successMessage: `Thank you for your interest in ${brand}!`,
      layoutColumns: 2,
      mobileLayoutColumns: 1,
      formWidth: 'full',
      primaryColor: opts.primaryColor,
      secondaryColor: opts.secondaryColor,
      accentColor: opts.accentColor,
      fontFamily: 'exo',
      pageMode: 'page',
    },
    ownFields,
    elements,
    overrides: {},
    locks: [],
  };
}
