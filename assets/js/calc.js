/* 월급계산소 계산 엔진 (2026년 기준)
   모든 계산은 브라우저 안에서만 이루어지며 어떤 값도 서버로 보내지 않습니다.
   계산식은 국민연금법·국민건강보험법 시행령·고용보험법 시행령·소득세법의
   2026년 기준 요율과 근로소득 간이세액 산정 방식을 바탕으로 한 '추정'입니다. */
(function (global) {
  'use strict';

  var RATE = {
    year: 2026,
    pension: {
      total: 0.095,
      employee: 0.0475,
      employer: 0.0475,
      minBase: 410000,   /* 2026.7.1~2027.6.30 기준소득월액 하한 */
      maxBase: 6590000   /* 같은 기간 상한 */
    },
    health: {
      total: 0.0719,
      employee: 0.03595,
      employer: 0.03595,
      minBase: 280667,
      maxBase: 127725731
    },
    ltci: { rate: 0.009448, ratioOfHealth: 0.1314 }, /* 장기요양 = 건강보험료 × 13.14% */
    employment: { unemployment: 0.018, employee: 0.009, employer: 0.009 },
    stability: 0.0025,       /* 고용안정·직업능력개발 (150인 미만 사업장) */
    injury: 0.0147,          /* 산재보험 전 업종 평균(사업주 전액) */
    wageGuarantee: 0.0009,   /* 임금채권보장기금(사업주 전액, 2026년 0.09%) */
    mealNonTaxable: 200000   /* 식대 비과세 한도(월) */
  };

  var TAX_BRACKETS = [
    { upTo: 14000000, rate: 0.06, deduction: 0 },
    { upTo: 50000000, rate: 0.15, deduction: 1260000 },
    { upTo: 88000000, rate: 0.24, deduction: 5760000 },
    { upTo: 150000000, rate: 0.35, deduction: 15440000 },
    { upTo: 300000000, rate: 0.38, deduction: 19940000 },
    { upTo: 500000000, rate: 0.40, deduction: 25940000 },
    { upTo: 1000000000, rate: 0.42, deduction: 35940000 },
    { upTo: Infinity, rate: 0.45, deduction: 65940000 }
  ];

  function floorWon(n) { return Math.floor(n + 1e-6); }
  function floor10(n) { return Math.floor(n / 10 + 1e-6) * 10; }

  /* ---------- 근로소득공제 (소득세법 제47조) ---------- */
  function earnedIncomeDeduction(gross) {
    var d;
    if (gross <= 5000000) d = gross * 0.7;
    else if (gross <= 15000000) d = 3500000 + (gross - 5000000) * 0.4;
    else if (gross <= 45000000) d = 7500000 + (gross - 15000000) * 0.15;
    else if (gross <= 100000000) d = 12000000 + (gross - 45000000) * 0.05;
    else d = 14750000 + (gross - 100000000) * 0.02;
    return Math.min(d, 20000000);
  }

  /* ---------- 종합소득 산출세액 ---------- */
  function progressiveTax(base) {
    if (base <= 0) return 0;
    for (var i = 0; i < TAX_BRACKETS.length; i++) {
      if (base <= TAX_BRACKETS[i].upTo) {
        return Math.max(0, base * TAX_BRACKETS[i].rate - TAX_BRACKETS[i].deduction);
      }
    }
    return 0;
  }

  /* ---------- 근로소득세액공제 (소득세법 제59조) ---------- */
  function earnedIncomeTaxCredit(calculatedTax, totalSalary) {
    var credit = calculatedTax <= 1300000
      ? calculatedTax * 0.55
      : 715000 + (calculatedTax - 1300000) * 0.3;
    var limit;
    if (totalSalary <= 33000000) limit = 740000;
    else if (totalSalary <= 70000000) limit = 660000;
    else if (totalSalary <= 120000000) limit = 500000;
    else limit = 200000;
    return Math.min(credit, limit);
  }

  /* ---------- 4대보험 (근로자 부담) ---------- */
  function socialInsurance(taxableMonthly) {
    var pensionBase = Math.min(Math.max(taxableMonthly, RATE.pension.minBase), RATE.pension.maxBase);
    var pension = floorWon(pensionBase * RATE.pension.employee);

    var healthBase = Math.min(Math.max(taxableMonthly, RATE.health.minBase), RATE.health.maxBase);
    var health = floor10(healthBase * RATE.health.employee);
    var ltci = floor10(health * RATE.ltci.ratioOfHealth);

    var employment = floorWon(taxableMonthly * RATE.employment.employee);

    return {
      pension: pension,
      health: health,
      ltci: ltci,
      employment: employment,
      total: pension + health + ltci + employment
    };
  }

  /* ---------- 연봉 실수령액 ---------- */
  function calcSalary(input) {
    var annual = Math.max(0, Number(input.annual) || 0);
    var meal = Math.min(Math.max(0, Number(input.meal) || 0), RATE.mealNonTaxable);
    var dependents = Math.max(1, Math.floor(Number(input.dependents) || 1));

    var grossMonthly = annual / 12;
    var taxableMonthly = Math.max(0, grossMonthly - meal);
    var taxableAnnual = taxableMonthly * 12;

    var ins = socialInsurance(taxableMonthly);
    var pensionAnnual = ins.pension * 12;

    var earnedDeduction = earnedIncomeDeduction(taxableAnnual);
    var personalDeduction = 1500000 * dependents;
    var taxBase = Math.max(0, taxableAnnual - earnedDeduction - personalDeduction - pensionAnnual);

    var calculatedTax = progressiveTax(taxBase);
    var credits = earnedIncomeTaxCredit(calculatedTax, taxableAnnual) + 130000; /* 표준세액공제 */
    var incomeTaxAnnual = Math.max(0, Math.floor(calculatedTax - credits));
    var localTaxAnnual = floorWon(incomeTaxAnnual * 0.1);

    var incomeTaxMonthly = Math.round(incomeTaxAnnual / 12);
    var localTaxMonthly = Math.round(localTaxAnnual / 12);

    var totalDeductionMonthly = ins.total + incomeTaxMonthly + localTaxMonthly;
    var netMonthly = Math.round(grossMonthly - totalDeductionMonthly);

    /* 사업주 부담분 (150인 미만 사업장 가정) */
    var empHealth = floor10(healthBaseOf(taxableMonthly) * RATE.health.employer);
    var employer = {
      pension: floorWon(pensionBaseOf(taxableMonthly) * RATE.pension.employer),
      health: empHealth,
      ltci: floor10(empHealth * RATE.ltci.ratioOfHealth),
      employment: floorWon(taxableMonthly * (RATE.employment.employer + RATE.stability)),
      injury: floorWon(taxableMonthly * RATE.injury),
      wageGuarantee: floor10(taxableMonthly * RATE.wageGuarantee)
    };
    employer.total = employer.pension + employer.health + employer.ltci +
      employer.employment + employer.injury + employer.wageGuarantee;

    return {
      annual: annual,
      grossMonthly: grossMonthly,
      meal: meal,
      taxableMonthly: taxableMonthly,
      taxableAnnual: taxableAnnual,
      dependents: dependents,
      insurance: ins,
      taxBase: taxBase,
      calculatedTax: calculatedTax,
      credits: credits,
      incomeTaxMonthly: incomeTaxMonthly,
      localTaxMonthly: localTaxMonthly,
      incomeTaxAnnual: incomeTaxAnnual,
      localTaxAnnual: localTaxAnnual,
      deductionMonthly: totalDeductionMonthly,
      netMonthly: netMonthly,
      netAnnual: netMonthly * 12,
      deductionRate: grossMonthly > 0 ? totalDeductionMonthly / grossMonthly : 0,
      employer: employer,
      employerCostMonthly: grossMonthly + employer.total
    };
  }

  function pensionBaseOf(m) {
    return Math.min(Math.max(m, RATE.pension.minBase), RATE.pension.maxBase);
  }
  function healthBaseOf(m) {
    return Math.min(Math.max(m, RATE.health.minBase), RATE.health.maxBase);
  }

  /* ---------- 날짜 도우미 ---------- */
  function parseDate(str) {
    if (!str) return null;
    var p = String(str).split('-');
    if (p.length !== 3) return null;
    var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
    if (!y || !m || !d) return null;
    return new Date(Date.UTC(y, m - 1, d));
  }
  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
  function addMonths(date, n) {
    var y = date.getUTCFullYear(), m = date.getUTCMonth() + n, d = date.getUTCDate();
    var target = new Date(Date.UTC(y, m, 1));
    var lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    return new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(d, lastDay)));
  }
  function fmtDate(date) {
    if (!date) return '';
    var y = date.getUTCFullYear(), m = date.getUTCMonth() + 1, d = date.getUTCDate();
    return y + '. ' + (m < 10 ? '0' + m : m) + '. ' + (d < 10 ? '0' + d : d);
  }

  /* ---------- 퇴직금 ---------- */
  function calcSeverance(input) {
    var start = parseDate(input.start);
    var end = parseDate(input.end);
    if (!start || !end || daysBetween(start, end) < 0) return { error: 'date' };

    var serviceDays = daysBetween(start, end) + 1; /* 입사일·퇴사일 모두 포함 */
    var periodStart = new Date(addMonths(end, -3).getTime() + 86400000);
    var periodDays = daysBetween(periodStart, end) + 1;

    var threeMonthPay = Math.max(0, Number(input.threeMonthPay) || 0);
    var annualBonus = Math.max(0, Number(input.annualBonus) || 0);
    var leavePay = Math.max(0, Number(input.leavePay) || 0);

    var bonusShare = annualBonus * 3 / 12;
    var wageTotal = threeMonthPay + bonusShare + leavePay;
    var averageDaily = periodDays > 0 ? wageTotal / periodDays : 0;
    var severance = averageDaily * 30 * serviceDays / 365;

    var years = Math.floor(serviceDays / 365);
    var restMonths = Math.floor((serviceDays % 365) / 30);

    return {
      serviceDays: serviceDays,
      serviceYears: years,
      serviceMonths: restMonths,
      periodStart: periodStart,
      periodDays: periodDays,
      wageTotal: wageTotal,
      bonusShare: bonusShare,
      averageDaily: averageDaily,
      severance: severance,
      eligible: serviceDays >= 365
    };
  }

  /* ---------- 연차 ---------- */
  function calcLeave(input) {
    var start = parseDate(input.start);
    var asOf = parseDate(input.asOf) || new Date();
    if (!start || daysBetween(start, asOf) < 0) return { error: 'date' };

    var serviceDays = daysBetween(start, asOf) + 1;
    var fullMonths = fullMonthsBetween(start, asOf);
    var years = Math.floor(fullMonths / 12);
    var months = fullMonths % 12;

    var method = input.method || 'anniversary';
    var entitled, basis;

    if (method === 'fiscal') {
      /* 회계연도(1/1~12/31) 기준: 재직 1년 미만이면 15일 × 재직일수/365 (소수점 버림),
         1년 이상이면 해당 회계연도에 15일 + 가산. 회사 취업규칙에 따라 다를 수 있음. */
      var year = asOf.getUTCFullYear();
      var firstAnniversary = addMonths(start, 12);
      if (asOf < firstAnniversary) {
        entitled = Math.floor(serviceDays / 365 * 15);
        basis = 'proportional';
      } else {
        var yearsAtYearStart = Math.floor(Math.max(0, daysBetween(start, new Date(Date.UTC(year, 0, 1)))) / 365);
        entitled = Math.min(25, 15 + Math.floor((yearsAtYearStart - 1) / 2));
        basis = 'fiscal';
      }
    } else {
      if (fullMonths < 12) {
        entitled = Math.min(11, fullMonths);
        basis = 'monthly';
      } else {
        entitled = Math.min(25, 15 + Math.floor((years - 1) / 2));
        basis = 'annual';
      }
    }

    var used = Math.max(0, Number(input.used) || 0);
    var dailyWage = Math.max(0, Number(input.dailyWage) || 0);
    var remaining = Math.max(0, entitled - used);

    /* 다음 연차 발생일 */
    var next;
    if (method === 'fiscal') {
      next = new Date(Date.UTC(asOf.getUTCFullYear() + 1, 0, 1));
    } else if (fullMonths < 12) {
      next = addMonths(start, fullMonths + 1);
    } else {
      next = addMonths(start, (years + 1) * 12);
    }

    return {
      serviceDays: serviceDays,
      years: years,
      months: months,
      fullMonths: fullMonths,
      method: method,
      entitled: entitled,
      basis: basis,
      used: used,
      remaining: remaining,
      unusePay: remaining * dailyWage,
      next: next
    };
  }

  function fullMonthsBetween(start, asOf) {
    var months = (asOf.getUTCFullYear() - start.getUTCFullYear()) * 12 +
      (asOf.getUTCMonth() - start.getUTCMonth());
    if (asOf.getUTCDate() < start.getUTCDate()) months -= 1;
    return Math.max(0, months);
  }

  /* ---------- 프리랜서 원천징수 ---------- */
  function calcFreelance(input) {
    var amount = Math.max(0, Number(input.amount) || 0);
    var type = input.type || 'business';
    var rate = type === 'other' ? 0.088 : 0.033;
    var taxRate = type === 'other' ? 0.08 : 0.03;

    var incomeTax = floorWon(amount * taxRate);
    var localTax = floorWon(incomeTax * 0.1);
    var withheld = incomeTax + localTax;
    var net = amount - withheld;

    return {
      amount: amount,
      type: type,
      rate: rate,
      incomeTax: incomeTax,
      localTax: localTax,
      withheld: withheld,
      net: net,
      netRate: amount > 0 ? net / amount : 0
    };
  }

  /* ---------- 표: 연봉별 실수령액 ---------- */
  function salaryTable(salaries) {
    return salaries.map(function (annual) {
      var r = calcSalary({ annual: annual, meal: RATE.mealNonTaxable, dependents: 1 });
      return {
        annual: annual,
        netMonthly: r.netMonthly,
        netAnnual: r.netAnnual,
        deductionRate: r.deductionRate
      };
    });
  }

  global.WG = {
    RATE: RATE,
    calcSalary: calcSalary,
    calcSeverance: calcSeverance,
    calcLeave: calcLeave,
    calcFreelance: calcFreelance,
    salaryTable: salaryTable,
    parseDate: parseDate,
    fmtDate: fmtDate,
    daysBetween: daysBetween,
    earnedIncomeDeduction: earnedIncomeDeduction,
    progressiveTax: progressiveTax
  };
})(typeof window !== 'undefined' ? window : this);
