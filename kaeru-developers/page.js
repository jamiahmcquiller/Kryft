(() => {
  'use strict';
  // Presentation fixtures only: no API, network requests, or live assessment.
  const fixtures = {
    scan: ['POST', '/v1/assessments', 'Review an approved target', 'scan scope',
      { target: 'example.com' },
      { sample: true, target: 'example.com', scope: 'external', authorization: 'required' }],
    surface: ['GET', '/v1/assets', 'Review public-facing assets', 'asset coverage',
      null, { sample: true, assets: [{ host: 'example.com', service: 'HTTPS' }] }],
    intel: ['GET', '/v1/findings', 'Review remediation priorities', 'findings',
      null, { sample: true, findings: [{ severity: 'medium', title: 'Review security headers' }] }],
    report: ['GET', '/v1/reports/sample-001', 'Preview the report handoff', 'report contents',
      null, { sample: true, sections: ['executive summary', 'prioritized findings', 'fix guidance'] }]
  };
  const byId = id => document.getElementById(id);
  const exampleButtons = [...document.querySelectorAll('[data-example]')];
  const formatButtons = [...document.querySelectorAll('[data-language]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let example = 'scan', format = 'ts', copiedTimer = 0, motion;
  function showCode(target, text) {
    const tokens = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|((?:\/\/|#) [^\n]+)|\b(const|POST|GET|true|false|True|False|None)\b/g;
    const output = document.createDocumentFragment();
    let offset = 0;
    for (const token of text.matchAll(tokens)) {
      output.append(text.slice(offset, token.index));
      const span = document.createElement('span');
      span.className = token[1] ? 'kd-str' : token[2] ? 'kd-comment' : /^(true|false|True|False|None)$/.test(token[0]) ? 'kd-lit' : 'kd-kw';
      span.textContent = token[0];
      output.append(span);
      offset = token.index + token[0].length;
    }
    output.append(text.slice(offset));
    target.replaceChildren(output);
  }
  function sampleCode(method, route, body) {
    const bodyLine = body ? ',\n  "body": ' + JSON.stringify(body) : '';
    const request = '{\n  "method": "' + method + '",\n  "path": "' + route + '"' + bodyLine + '\n}';
    if (format === 'py') return '# Illustrative request object. Not sent.\n\nrequest = ' + request + '\n\nprint(request)';
    if (format === 'curl') {
      // Reserved .invalid host; this is a displayed snippet, never executed.
      const continuation = ' ' + String.fromCharCode(92) + '\n';
      return '# Illustrative endpoint. Not available.\n\ncurl -X ' + method + continuation + '  https://api.example.invalid' + route +
        (body ? continuation + '  -H "Content-Type: application/json"' + continuation + "  -d '" + JSON.stringify(body) + "'" : '');
    }
    return '// Illustrative request. No network call.\n\nconst request = ' + request + ';\n\nconsole.log(request);';
  }
  function render(animate = false, announce = false) {
    const [method, route, label, kind, body, response] = fixtures[example];
    byId('endpoint').textContent = method + ' ' + route;
    byId('request-label').textContent = label;
    byId('kind').textContent = kind;
    showCode(byId('code'), sampleCode(method, route, body));
    showCode(byId('response'), JSON.stringify(response, null, 2));
    exampleButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.example === example)));
    formatButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === format)));
    if (announce) byId('kd-announcement').textContent = kind + ' · ' + formatButtons.find(button => button.dataset.language === format).textContent + ' sample.';
    if (animate && !reduced.matches) {
      motion?.cancel();
      motion = byId('response').parentElement.animate([{opacity:.38,transform:'translateY(5px)'},{opacity:1,transform:'none'}], {duration:280,easing:'ease-out'});
    }
  }
  function select(value) {
    example = value;
    render(true, true);
  }
  exampleButtons.forEach(button => button.addEventListener('click', () => select(button.dataset.example)));
  formatButtons.forEach(button => button.addEventListener('click', () => { format = button.dataset.language; render(false, true); }));
  document.querySelectorAll('[data-show-example]').forEach(link => link.addEventListener('click', () => select(link.dataset.showExample)));
  document.querySelectorAll('[data-kd-group]').forEach(group => group.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    const buttons = [...group.querySelectorAll('button')];
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
      (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].focus();
    buttons[next].click();
  }));
  byId('copy').addEventListener('click', async () => {
    const label = byId('copy').querySelector('[data-copy-label]');
    clearTimeout(copiedTimer);
    try {
      await navigator.clipboard.writeText(byId('code').textContent);
      label.textContent = 'Copied';
      byId('kd-announcement').textContent = 'Sample request copied.';
    } catch {
      byId('kd-announcement').textContent = 'Automatic copy unavailable. The sample request has been selected.';
      const range = document.createRange();
      range.selectNodeContents(byId('code'));
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(range);
    }
    copiedTimer = setTimeout(() => { label.textContent = 'Copy'; }, 1600);
  });
  const reportVisual = document.querySelector('.kd-visual-report');
  if ('IntersectionObserver' in window && reportVisual && !reduced.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      reportVisual.classList.add('is-seen');
      observer.disconnect();
    }, {threshold:.3});
    observer.observe(reportVisual);
  }
  render();
})();
