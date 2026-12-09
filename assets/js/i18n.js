/* 월급계산소 언어 전환 (한국어 / English)
   한국어 문구는 HTML에 그대로 두고, English 사전만 여기서 관리합니다. */
(function (global) {
  'use strict';

  var EN = {
    brand: 'Paycheck Lab',
    navCalc: 'Calculator',
    navGuide: 'How it works',
    navAbout: 'About',
    navPrivacy: 'Privacy',

    heroT1: '2026',
    heroT2: 'Korean salary calculator',
    heroT3: 'Net pay, severance, leave and 3.3% withholding',
    heroLead: 'Enter your annual salary and see what actually lands in your account after Korean social insurance and income tax. Severance pay, annual leave days and freelance withholding are on the same page.',
    chip1: '<b>2026</b> social insurance rates',
    chip2: 'Nothing sent to a server',
    chip3: 'Free, no sign-up',

    tabSalary: 'Net pay',
    tabSeverance: 'Severance',
    tabLeave: 'Annual leave',
    tabFreelance: 'Freelancer 3.3%',

    salTitle: 'Take-home pay calculator',
    salHint: 'Enter your gross annual salary to see social insurance and tax deductions.',
    salAnnual: 'Gross annual salary',
    salAnnualSub: 'Monthly figure is annual salary ÷ 12.',
    salMeal: 'Monthly meal allowance (tax-free)',
    salMealSub: 'Up to 200,000 KRW per month is tax-free',
    salDep: 'Dependents (including yourself)',
    salDepSub: '1.5 million KRW deduction per person per year',
    reset: 'Reset',

    sevTitle: 'Severance pay calculator',
    sevHint: 'Calculates statutory severance from your hire date, leave date and last 3 months of wages.',
    sevStart: 'Hire date',
    sevEnd: 'Last working day',
    sevPay: 'Total wages for the last 3 months (gross)',
    sevPaySub: 'Base pay, allowances and bonuses actually paid in those 3 months',
    sevBonus: 'Annual bonus total',
    sevBonusSub: 'Only 3 months worth (×3/12) is counted',
    sevLeave: 'Untaken leave pay in the last 3 months',
    sevLeaveSub: 'Enter only if it was paid',

    lvTitle: 'Annual leave calculator',
    lvHint: 'Calculates leave days earned under the Korean Labor Standards Act.',
    lvStart: 'Hire date',
    lvAsOf: 'As of',
    lvMethod: 'Method',
    lvMethodA: 'Hire-date basis',
    lvMethodB: 'Fiscal-year basis',
    lvMethodSub: 'Fiscal-year rules differ by company policy.',
    lvUsed: 'Leave days used',
    lvWage: 'Daily ordinary wage',
    lvWageSub: 'Used only for untaken leave pay',

    frTitle: 'Freelancer withholding calculator',
    frHint: 'See what you receive after 3.3% (or 8.8% for other income) is withheld.',
    frAmount: 'Contract amount (gross)',
    frType: 'Income type',
    frTypeA: 'Business income 3.3%',
    frTypeB: 'Other income 8.8%',
    frTypeSub: 'Personal services such as design, translation and lecturing are usually business income (3.3%); manuscript and lecture fees are often other income (8.8%).',

    tblTitle: 'Monthly take-home pay by salary (2026)',
    tblSub: 'Assumes 1 dependent (yourself), a 200,000 KRW meal allowance and all four social insurances. Use the calculator above for your own numbers.',
    tblAnnual: 'Gross annual salary',
    tblMonthly: 'Monthly take-home',
    tblYearly: 'Yearly take-home',
    tblRate: 'Deduction rate',

    faqTitle: 'Frequently asked questions',
    faqSub: 'Worth checking before you read the numbers.',
    q1: 'What are the 2026 social insurance rates?',
    a1: 'National pension 9.5% in total (4.75% employee), health insurance 7.19% (3.595% employee), long-term care 13.14% of the health premium, and employment insurance 1.8% (0.9% employee). The employee share adds up to about 9.72% of monthly pay. The pension rate rose from 9% to 9.5% in 2026.',
    q2: 'Why does the result differ slightly from my payslip?',
    a2: 'Companies differ in tax-free allowances, dependents and bonus timing, and payroll uses the withholding table month by month. This calculator estimates a full year of income tax, divides it by 12 and applies 2026 rates, so a gap of tens of thousands of won is normal. Your payslip and year-end settlement are the authority.',
    q3: 'How much of a meal allowance is tax-free?',
    a3: 'Up to 200,000 KRW per month is excluded from income tax and social insurance. Any amount above that is taxable.',
    q4: 'When am I entitled to severance pay?',
    a4: 'If you worked at least 15 hours a week for one year or more continuously. The amount is 1-day average wage × 30 days × (days of service ÷ 365), and average wage includes regularly paid allowances and bonuses.',
    q5: 'How many annual leave days do I get?',
    a5: 'Under one year: 1 day for each month of full attendance (up to 11). After one year: 15 days. From the third year, 1 more day for every two years beyond the first, capped at 25 days.',
    q6: 'How is the freelancer 3.3% settled?',
    a6: '3% income tax and 0.3% local income tax are withheld when you are paid. It is a prepayment: you settle it in the May comprehensive income tax filing, and overpaid tax is refunded.',
    q7: 'Where is my input stored?',
    a7: 'Every calculation runs in your browser and nothing is sent to a server. Only your last inputs are kept in this browser, and the reset button clears them.',

    supTitle: 'Want the exact rules behind the numbers?',
    supText: 'The 2026 rate table, the order of deductions and common mistakes are laid out in the guide.',
    supBtn: 'Read the guide',
    supGum: 'See the maker’s other tools →',

    rvEyebrow: 'Richard’s Practical & K-Heritage Universe',
    rvTitle: 'Practical tools that work well together',
    rvDesc: 'Eight free tools for everyday work, all made by hand. Everything runs inside your browser with no server round-trip, and there are no ads or tracking scripts.',
    rvHere: 'You are here',
    rvN1: 'Paycheck Lab',
    rvS1: 'Take-home pay, severance, leave',
    rvN2: 'Cancel Guide',
    rvS2: 'Official cancel links, 15 services',
    rvN3: 'Polite No',
    rvS3: 'Polite refusal messages',
    rvN4: 'Password Studio',
    rvS4: 'Passwords that fit each site',
    rvN5: 'Naming Rule Lab',
    rvS5: 'Team file-name conventions',
    rvN6: 'D-Day Keeper',
    rvS6: 'Gift cards and coupon expiry',
    rvN7: 'Exit & Benefit Lab',
    rvS7: 'Severance, tax and jobseeker benefits',
    rvN8: 'Year-End Tax Lab',
    rvS8: 'Refund, deduction limits, December tips',
    rvMore: 'More',
    rvBlog: 'Blog · office automation notes',
    rvGum: 'Gumroad · prompts and templates',
    rvItch: 'itch.io · games and assets',
    rvNote: 'Works in progress · new tools are introduced on the blog first.',

    netTitle: 'What is take-home pay?',
    netSub: 'What sits between your gross salary and the money in your account',
    netP1: 'Take-home pay is your gross pay minus the employee share of Korea’s four social insurances and income tax (plus local income tax). In 2026 the employee share of social insurance is about 9.72% of monthly pay (national pension 4.75%, health 3.595%, long-term care 0.4724%, employment 0.9%), with income tax and local income tax on top.',
    netP2: 'The higher the salary, the higher the deduction rate: roughly 10% in the 30-million-won range and about 22% above 100 million won. National pension premiums stop growing once monthly pay passes the cap (6.59 million won from July 2026 to June 2027), and income tax follows progressive brackets.',
    netP3: 'Your exact amount depends on your company’s tax-free allowances and your declared dependents. Enter your salary above to see 2026 net pay and the full breakdown.',

    footNote: '<strong>Basis:</strong> 2026 social insurance rates, the Income Tax Act and the Labor Standards Act. Results are estimates for reference only and have no legal effect. Your payslip and company rules decide the actual amount.',
    won: 'KRW',
    opt1: '1 (yourself)',
    opt2: '2',
    opt3: '3',
    opt4: '4',
    opt5: '5',
    opt6: '6'
  };

  var current = 'ko';

  function t(ko, en) { return current === 'en' && en ? en : ko; }

  function applyLang(lang) {
    current = lang === 'en' ? 'en' : 'ko';
    try { localStorage.setItem('wg:lang', current); } catch (e) {}
    var doc = document.documentElement;
    doc.lang = current;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.getAttribute('data-ko')) el.setAttribute('data-ko', el.innerHTML);
      var key = el.getAttribute('data-i18n');
      el.innerHTML = (current === 'en' && EN[key]) ? EN[key] : el.getAttribute('data-ko');
    }

    var phs = document.querySelectorAll('[data-i18n-ph]');
    for (var j = 0; j < phs.length; j++) {
      var p = phs[j];
      if (!p.getAttribute('data-ko-ph')) p.setAttribute('data-ko-ph', p.getAttribute('placeholder') || '');
      var k = p.getAttribute('data-i18n-ph');
      p.setAttribute('placeholder', (current === 'en' && EN[k]) ? EN[k] : p.getAttribute('data-ko-ph'));
    }

    var buttons = document.querySelectorAll('.lang-switch button');
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].setAttribute('aria-pressed', buttons[b].getAttribute('data-lang') === current ? 'true' : 'false');
    }

    document.dispatchEvent(new CustomEvent('wg:lang', { detail: { lang: current } }));
  }

  global.I18N = {
    t: t,
    applyLang: applyLang,
    get lang() { return current; },
    dict: EN
  };
})(window);
