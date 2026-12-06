/* 월급계산소 — 화면 조작 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var WG = window.WG;
  var STORE = 'wg:v2';

  function t(ko, en) { return window.I18N.t(ko, en); }
  function num(v) { return Number(String(v == null ? '' : v).replace(/[^\d.]/g, '')) || 0; }
  function won(n) { return Math.round(n || 0).toLocaleString('en-US'); }
  function money(n) { return won(n) + ' ' + t('원', 'KRW'); }
  function pct(v) { return (v * 100).toFixed(1) + '%'; }

  function todayISO() {
    var d = new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  /* ---------- 금액 입력 포맷 ---------- */
  function formatMoneyInput(el) {
    var raw = el.value.replace(/[^\d]/g, '');
    if (raw.length > 15) raw = raw.slice(0, 15);
    el.value = raw ? Number(raw).toLocaleString('en-US') : '';
  }

  /* ---------- 결과 복사 / 인쇄 ---------- */
  var lastCopy = '';
  function copyText(text) {
    lastCopy = text;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  function actions(label) {
    return '<div class="result-actions no-print">' +
      '<button type="button" class="btn btn-ghost" data-copy>' + label.copy + '</button>' +
      '<button type="button" class="btn btn-ghost" data-print>' + label.print + '</button>' +
      '</div>';
  }

  function btnLabels() {
    return {
      copy: t('결과 복사', 'Copy result'),
      print: t('인쇄', 'Print')
    };
  }

  /* ================= 연봉 실수령액 ================= */
  function renderSalary() {
    var box = $('#salary-result');
    var r = WG.calcSalary({
      annual: num($('#sal-annual').value),
      meal: num($('#sal-meal').value),
      dependents: num($('#sal-dependents').value)
    });

    if (!r.annual) {
      box.innerHTML = '<div class="big-label">' + t('월 실수령액', 'Monthly take-home') + '</div>' +
        '<div class="big">0<span class="won">' + t('원', 'KRW') + '</span></div>' +
        '<p class="big-sub">' + t('세전 연봉을 입력해 주세요.', 'Enter your gross annual salary.') + '</p>';
      return;
    }

    var rows = [
      [t('세전 월급', 'Gross monthly pay'), won(r.grossMonthly), ''],
      [t('과세 대상 월 보수 (식대 ' + won(r.meal) + '원 제외)', 'Taxable pay (meal allowance of ' + won(r.meal) + ' KRW excluded)'), won(r.taxableMonthly), 'muted'],
      [t('국민연금 (4.75%)', 'National pension (4.75%)'), '-' + won(r.insurance.pension), 'deduct'],
      [t('건강보험 (3.595%)', 'Health insurance (3.595%)'), '-' + won(r.insurance.health), 'deduct'],
      [t('장기요양보험', 'Long-term care'), '-' + won(r.insurance.ltci), 'deduct'],
      [t('고용보험 (0.9%)', 'Employment insurance (0.9%)'), '-' + won(r.insurance.employment), 'deduct'],
      [t('소득세', 'Income tax'), '-' + won(r.incomeTaxMonthly), 'deduct'],
      [t('지방소득세', 'Local income tax'), '-' + won(r.localTaxMonthly), 'deduct']
    ];

    var html = '' +
      '<div class="big-label">' + t('월 실수령액', 'Monthly take-home') + '</div>' +
      '<div class="big">' + won(r.netMonthly) + '<span class="won">' + t('원', 'KRW') + '</span></div>' +
      '<div class="big-sub">' + t('세전 월 ' + won(r.grossMonthly) + '원 · 공제율 ', 'Gross ' + won(r.grossMonthly) + ' KRW · deduction rate ') +
        '<b>' + pct(r.deductionRate) + '</b> · ' +
        t('연 실수령 ', 'yearly ') + '<b>' + won(r.netAnnual) + t('원', ' KRW') + '</b></div>' +
      '<table class="breakdown"><tbody>';

    rows.forEach(function (row) {
      html += '<tr' + (row[2] ? ' class="' + row[2] + '"' : '') + '><th>' + row[0] + '</th><td>' + row[1] + '</td></tr>';
    });

    html += '<tr class="muted"><th>' + t('공제 합계', 'Total deductions') + '</th><td>' + won(r.deductionMonthly) + '</td></tr>' +
      '<tr class="total"><th>' + t('실수령액', 'Take-home') + '</th><td>' + won(r.netMonthly) + '</td></tr>' +
      '</tbody></table>' +
      '<div class="pill-row">' +
        '<div class="pill">' + t('연간 총 공제', 'Yearly deductions') + '<b>' + won(r.deductionMonthly * 12) + t('원', ' KRW') + '</b></div>' +
        '<div class="pill">' + t('회사 부담 포함 월 인건비', 'Monthly cost to employer') + '<b>' + won(r.employerCostMonthly) + t('원', ' KRW') + '</b></div>' +
      '</div>' +
      '<div class="note">' + t(
        '<b>참고:</b> 2026년 요율 기준 추정치입니다. 상여금 지급 방식, 비과세 수당, 부양가족 수에 따라 실제 공제액은 달라질 수 있으며, 회사 부담분은 150인 미만 사업장(고용안정 0.25%, 산재 1.47% 평균) 기준입니다.',
        '<b>Note:</b> An estimate based on 2026 rates. Actual deductions depend on bonus timing, tax-free allowances and dependents. Employer cost assumes a workplace under 150 employees (0.25% stability, 1.47% average injury rate).'
      ) + '</div>' +
      actions(btnLabels());

    box.innerHTML = html;
    box.setAttribute('data-copytext',
      t('월 실수령액', 'Monthly take-home') + ': ' + money(r.netMonthly) + ' / ' +
      t('세전 연봉', 'Gross annual') + ': ' + money(r.annual) + ' / ' +
      t('공제 합계', 'Total deductions') + ': ' + money(r.deductionMonthly));
  }

  /* ================= 퇴직금 ================= */
  function renderSeverance() {
    var box = $('#severance-result');
    var r = WG.calcSeverance({
      start: $('#sev-start').value,
      end: $('#sev-end').value,
      threeMonthPay: num($('#sev-pay').value),
      annualBonus: num($('#sev-bonus').value),
      leavePay: num($('#sev-leave').value)
    });

    if (r.error) {
      box.innerHTML = '<div class="big-label">' + t('퇴직금', 'Severance pay') + '</div>' +
        '<div class="big">—</div><p class="big-sub">' +
        t('입사일과 퇴사일을 확인해 주세요. 퇴사일이 입사일보다 빠를 수 없습니다.', 'Check the dates: the last working day cannot be before the hire date.') + '</p>';
      return;
    }

    var html = '' +
      '<div class="big-label">' + t('예상 퇴직금', 'Estimated severance pay') + '</div>' +
      '<div class="big">' + won(r.severance) + '<span class="won">' + t('원', 'KRW') + '</span></div>' +
      '<div class="big-sub">' + t('재직 ', 'Service ') + '<b>' + r.serviceYears + t('년 ', 'y ') + r.serviceMonths + t('개월', 'm') + '</b> · ' +
        t('1일 평균임금 ', 'average daily wage ') + '<b>' + won(r.averageDaily) + t('원', ' KRW') + '</b></div>' +
      '<table class="breakdown"><tbody>' +
        '<tr><th>' + t('재직일수', 'Days of service') + '</th><td>' + won(r.serviceDays) + t('일', ' days') + '</td></tr>' +
        '<tr><th>' + t('최근 3개월 임금 총액', 'Wages, last 3 months') + '</th><td>' + won(r.wageTotal) + '</td></tr>' +
        '<tr class="muted"><th>' + t('　└ 상여금 3개월분', '　└ bonus share (3 months)') + '</th><td>' + won(r.bonusShare) + '</td></tr>' +
        '<tr><th>' + t('3개월 일수', 'Days in the period') + '</th><td>' + won(r.periodDays) + t('일', ' days') + '</td></tr>' +
        '<tr><th>' + t('1일 평균임금', 'Average daily wage') + '</th><td>' + won(r.averageDaily) + '</td></tr>' +
        '<tr class="total"><th>' + t('퇴직금', 'Severance pay') + '</th><td>' + won(r.severance) + '</td></tr>' +
      '</tbody></table>' +
      (r.eligible ? '' : '<div class="note"><b>' + t('법정 퇴직금 대상이 아닙니다.', 'Not eligible for statutory severance.') + '</b> ' +
        t('퇴직금은 1주 15시간 이상 일하고 1년 이상 계속 근무한 경우에 발생합니다.', 'Severance requires at least 15 hours a week and one year of continuous service.') + '</div>') +
      '<div class="note info">' + t(
        '퇴직금은 퇴직소득세를 떼기 전 금액입니다. 실제 수령액은 퇴직소득세와 지방소득세를 뺀 금액이며, 3개월 평균임금이 1일 통상임금보다 낮으면 통상임금이 기준이 됩니다.',
        'This is before severance income tax. The amount you receive is net of severance income tax and local income tax; if the 3-month average daily wage is lower than the ordinary daily wage, the ordinary wage applies.'
      ) + '</div>' +
      actions(btnLabels());

    box.innerHTML = html;
    box.setAttribute('data-copytext',
      t('예상 퇴직금', 'Estimated severance') + ': ' + money(r.severance) +
      ' / ' + t('재직일수', 'Days of service') + ': ' + r.serviceDays + t('일', ' days'));
  }

  /* ================= 연차 ================= */
  function renderLeave() {
    var box = $('#leave-result');
    var methodEl = $('input[name="lv-method"]:checked');
    var r = WG.calcLeave({
      start: $('#lv-start').value,
      asOf: $('#lv-asof').value,
      method: methodEl ? methodEl.value : 'anniversary',
      used: num($('#lv-used').value),
      dailyWage: num($('#lv-wage').value)
    });

    if (r.error) {
      box.innerHTML = '<div class="big-label">' + t('발생 연차', 'Annual leave earned') + '</div>' +
        '<div class="big">—</div><p class="big-sub">' +
        t('입사일과 기준일을 확인해 주세요.', 'Check the hire date and the as-of date.') + '</p>';
      return;
    }

    var basisText = {
      monthly: t('입사 1년 미만: 1개월 개근할 때마다 1일(최대 11일)이 발생합니다.',
        'Under one year: 1 day per full month of attendance (up to 11).'),
      annual: t('1년 이상: 15일 발생, 3년 이상부터 매 2년마다 1일 가산(최대 25일).',
        'One year or more: 15 days, plus 1 day every two years beyond the first up to 25 days.'),
      proportional: t('회계연도 기준 첫해는 15일 × 재직일수 ÷ 365로 비례 부여한 것으로 계산했습니다. 회사 규정을 확인하세요.',
        'For the first fiscal year we prorated 15 days × days worked ÷ 365. Check your company policy.'),
      fiscal: t('회계연도 기준으로 해당 연도에 발생한 연차입니다. 회사 취업규칙에 따라 다를 수 있습니다.',
        'Leave earned this fiscal year. Company rules may differ.')
    }[r.basis] || '';

    var html = '' +
      '<div class="big-label">' + t('올해 발생 연차', 'Annual leave earned') + '</div>' +
      '<div class="big">' + r.entitled + '<span class="won">' + t('일', 'days') + '</span></div>' +
      '<div class="big-sub">' + t('근속 ', 'Service ') + '<b>' + r.years + t('년 ', 'y ') + r.months + t('개월', 'm') + '</b> · ' +
        t('다음 발생일 ', 'next accrual ') + '<b>' + WG.fmtDate(r.next) + '</b></div>' +
      '<table class="breakdown"><tbody>' +
        '<tr><th>' + t('발생 연차', 'Entitled') + '</th><td>' + r.entitled + t('일', ' days') + '</td></tr>' +
        '<tr><th>' + t('사용 연차', 'Used') + '</th><td>' + r.used + t('일', ' days') + '</td></tr>' +
        '<tr class="total"><th>' + t('남은 연차', 'Remaining') + '</th><td>' + r.remaining + t('일', ' days') + '</td></tr>' +
        '<tr class="muted"><th>' + t('1일 통상임금', 'Daily ordinary wage') + '</th><td>' + won(num($('#lv-wage').value)) + '</td></tr>' +
      '</tbody></table>' +
      '<div class="pill-row">' +
        '<div class="pill">' + t('미사용 연차수당', 'Untaken leave pay') + '<b>' + won(r.unusePay) + t('원', ' KRW') + '</b></div>' +
      '</div>' +
      '<div class="note info">' + basisText + '</div>' +
      actions(btnLabels());

    box.innerHTML = html;
    box.setAttribute('data-copytext',
      t('발생 연차', 'Entitled leave') + ': ' + r.entitled + t('일', ' days') +
      ' / ' + t('남은 연차', 'Remaining') + ': ' + r.remaining + t('일', ' days'));
  }

  /* ================= 프리랜서 ================= */
  function renderFreelance() {
    var box = $('#freelance-result');
    var typeEl = $('input[name="fr-type"]:checked');
    var type = typeEl ? typeEl.value : 'business';
    var r = WG.calcFreelance({ amount: num($('#fr-amount').value), type: type });

    var rateLabel = type === 'other' ? '8.8%' : '3.3%';
    var taxLabel = type === 'other' ? t('소득세 (8%)', 'Income tax (8%)') : t('소득세 (3%)', 'Income tax (3%)');
    var localLabel = type === 'other' ? t('지방소득세 (0.8%)', 'Local income tax (0.8%)') : t('지방소득세 (0.3%)', 'Local income tax (0.3%)');

    var html = '' +
      '<div class="big-label">' + t('실수령액', 'Amount received') + '</div>' +
      '<div class="big">' + won(r.net) + '<span class="won">' + t('원', 'KRW') + '</span></div>' +
      '<div class="big-sub">' + t('원천징수 ', 'withheld ') + '<b>' + won(r.withheld) + t('원', ' KRW') + '</b> (' + rateLabel + ')</div>' +
      '<table class="breakdown"><tbody>' +
        '<tr><th>' + t('계약 금액', 'Contract amount') + '</th><td>' + won(r.amount) + '</td></tr>' +
        '<tr><th>' + taxLabel + '</th><td class="deduct">-' + won(r.incomeTax) + '</td></tr>' +
        '<tr><th>' + localLabel + '</th><td class="deduct">-' + won(r.localTax) + '</td></tr>' +
        '<tr class="total"><th>' + t('실수령액', 'Received') + '</th><td>' + won(r.net) + '</td></tr>' +
      '</tbody></table>' +
      '<div class="pill-row">' +
        '<div class="pill">' + t('실수령 비율', 'Net ratio') + '<b>' + pct(r.netRate) + '</b></div>' +
        '<div class="pill">' + t('월 1회·연 12회 기준 연 수입', 'Yearly (12 payments)') + '<b>' + won(r.net * 12) + t('원', ' KRW') + '</b></div>' +
      '</div>' +
      '<div class="note info">' + t(
        '원천징수된 세금은 다음 해 5월 종합소득세 신고에서 정산됩니다. 연 소득이 2,400만원을 넘으면 건강보험 지역가입자로 보험료가 부과될 수 있습니다.',
        'Withheld tax is settled in the May comprehensive income tax filing. Above 24 million KRW of yearly income you may be charged regional health insurance premiums.'
      ) + '</div>' +
      actions(btnLabels());

    box.innerHTML = html;
    box.setAttribute('data-copytext',
      t('실수령액', 'Amount received') + ': ' + money(r.net) + ' / ' +
      t('원천징수', 'Withheld') + ': ' + money(r.withheld));
  }

  /* ================= 연봉별 표 ================= */
  function renderTable() {
    var tbody = $('#salary-table tbody');
    if (!tbody) return;
    var salaries = [24000000, 30000000, 35000000, 40000000, 45000000, 50000000, 60000000, 70000000, 80000000, 100000000];
    var rows = WG.salaryTable(salaries);
    tbody.innerHTML = rows.map(function (row) {
      var annualLabel = window.I18N.lang === 'en'
        ? won(row.annual) + ' KRW'
        : won(row.annual / 10000) + '만원';
      return '<tr>' +
        '<th scope="row">' + annualLabel + '</th>' +
        '<td class="num"><strong>' + won(row.netMonthly) + '</strong>' + t('원', ' KRW') + '</td>' +
        '<td class="num">' + won(row.netAnnual) + t('원', ' KRW') + '</td>' +
        '<td class="num">' + pct(row.deductionRate) + '</td>' +
        '</tr>';
    }).join('');
  }

  /* ================= 탭 ================= */
  function activateTab(name, focus) {
    var tabs = $$('.tab');
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-panel') === name;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    $$('.panel').forEach(function (panel) {
      var on = panel.id === 'panel-' + name;
      panel.classList.toggle('is-active', on);
      if (on) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
    });
    try { localStorage.setItem(STORE + ':tab', name); } catch (e) {}
  }

  /* ================= 상태 저장 ================= */
  var FIELDS = ['sal-annual', 'sal-meal', 'sal-dependents', 'sev-start', 'sev-end', 'sev-pay',
    'sev-bonus', 'sev-leave', 'lv-start', 'lv-asof', 'lv-used', 'lv-wage', 'fr-amount'];

  function saveState() {
    var state = {};
    FIELDS.forEach(function (id) { var el = document.getElementById(id); if (el) state[id] = el.value; });
    var lv = $('input[name="lv-method"]:checked');
    if (lv) state['lv-method'] = lv.value;
    var fr = $('input[name="fr-type"]:checked');
    if (fr) state['fr-type'] = fr.value;
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  function loadState() {
    var raw;
    try { raw = localStorage.getItem(STORE); } catch (e) { return; }
    if (!raw) return;
    var state;
    try { state = JSON.parse(raw); } catch (e) { return; }
    FIELDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && state[id]) el.value = state[id];
    });
    if (state['lv-method']) {
      var lv = document.querySelector('input[name="lv-method"][value="' + state['lv-method'] + '"]');
      if (lv) lv.checked = true;
    }
    if (state['fr-type']) {
      var fr = document.querySelector('input[name="fr-type"][value="' + state['fr-type'] + '"]');
      if (fr) fr.checked = true;
    }
  }

  var DEFAULTS = {
    'sal-annual': '40,000,000',
    'sal-meal': '200,000',
    'sal-dependents': '1',
    'sev-start': '2021-03-02',
    'sev-pay': '12,000,000',
    'sev-bonus': '0',
    'sev-leave': '0',
    'lv-start': '2021-03-02',
    'lv-used': '0',
    'lv-wage': '0',
    'fr-amount': '3,000,000'
  };

  function resetForm(ids) {
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (id === 'sev-end' || id === 'lv-asof') el.value = todayISO();
      else if (DEFAULTS[id] !== undefined) el.value = DEFAULTS[id];
    });
    if (ids.indexOf('lv-used') >= 0) {
      var lv = document.querySelector('input[name="lv-method"][value="anniversary"]');
      if (lv) lv.checked = true;
    }
    if (ids.indexOf('fr-amount') >= 0) {
      var fr = document.querySelector('input[name="fr-type"][value="business"]');
      if (fr) fr.checked = true;
    }
    renderAll();
    saveState();
  }

  /* ================= 렌더 ================= */
  function renderAll() {
    if ($('#salary-result')) renderSalary();
    if ($('#severance-result')) renderSeverance();
    if ($('#leave-result')) renderLeave();
    if ($('#freelance-result')) renderFreelance();
    renderTable();
  }

  function boot() {
    var savedTab = null, savedLang = null;
    try {
      savedTab = localStorage.getItem(STORE + ':tab');
      savedLang = localStorage.getItem('wg:lang');
    } catch (e) {}

    var hash = (location.hash || '').replace('#', '');
    var valid = ['salary', 'severance', 'leave', 'freelance'];
    if (valid.indexOf(hash) >= 0) savedTab = hash;
    activateTab(valid.indexOf(savedTab) >= 0 ? savedTab : 'salary', false);

    /* 날짜 기본값 */
    if ($('#sev-end') && !$('#sev-end').value) $('#sev-end').value = todayISO();
    if ($('#lv-asof') && !$('#lv-asof').value) $('#lv-asof').value = todayISO();

    loadState();
    $$('input.money').forEach(formatMoneyInput);
    if (savedLang === 'en') window.I18N.applyLang('en');
    renderAll();

    /* 탭 */
    $$('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () { activateTab(tab.getAttribute('data-panel'), false); });
      tab.addEventListener('keydown', function (e) {
        var idx = $$('.tab').indexOf(tab);
        var next = null;
        if (e.key === 'ArrowRight') next = (idx + 1) % $$('.tab').length;
        if (e.key === 'ArrowLeft') next = (idx - 1 + $$('.tab').length) % $$('.tab').length;
        if (next !== null) {
          e.preventDefault();
          activateTab($$('.tab')[next].getAttribute('data-panel'), true);
        }
      });
    });

    /* 금액 입력 */
    $$('input.money').forEach(function (el) {
      el.addEventListener('input', function () { formatMoneyInput(el); });
    });

    /* 계산 다시 */
    var timer = null;
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(function () { renderAll(); saveState(); }, 120);
    }
    $$('#salary-form input, #salary-form select, #severance-form input, #leave-form input, ' +
      '#freelance-form input, #salary-form select').forEach(function (el) {
      el.addEventListener('input', schedule);
      el.addEventListener('change', schedule);
    });

    $$('#salary-reset').forEach(function (b) {
      b.addEventListener('click', function () { resetForm(['sal-annual', 'sal-meal', 'sal-dependents']); });
    });
    $('#severance-reset') && $('#severance-reset').addEventListener('click', function () {
      resetForm(['sev-start', 'sev-end', 'sev-pay', 'sev-bonus', 'sev-leave']);
    });
    $('#leave-reset') && $('#leave-reset').addEventListener('click', function () {
      resetForm(['lv-start', 'lv-asof', 'lv-used', 'lv-wage']);
    });
    $('#freelance-reset') && $('#freelance-reset').addEventListener('click', function () {
      resetForm(['fr-amount']);
    });

    /* 복사 / 인쇄 */
    document.addEventListener('click', function (e) {
      var copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        var box = copyBtn.closest('.result');
        var text = (box && box.getAttribute('data-copytext')) || '';
        copyText(text).then(function () {
          var old = copyBtn.textContent;
          copyBtn.textContent = t('복사됨', 'Copied');
          setTimeout(function () { copyBtn.textContent = old; }, 1400);
        });
        return;
      }
      var printBtn = e.target.closest('[data-print]');
      if (printBtn) { window.print(); return; }
    });

    /* 언어 */
    $$('.lang-switch button').forEach(function (b) {
      b.addEventListener('click', function () {
        window.I18N.applyLang(b.getAttribute('data-lang'));
      });
    });
    document.addEventListener('wg:lang', function () {
      renderAll();
      saveState();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
