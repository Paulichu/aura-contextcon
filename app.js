(function () {
  'use strict';
  const { I18N, createTeam } = window.AuraCore;
  const team = createTeam();
  let lang = 'pl';
  const $ = id => document.getElementById(id);

  function render() {
    const t = I18N[lang];
    $('subtitle').textContent = t.subtitle;
    $('mode').textContent = t.localMode;
    $('task-label').textContent = t.task;
    $('run').textContent = t.run;
    $('memory-title').textContent = t.memory;
    $('approvals-title').textContent = t.approvals;
    for (const a of team.agents) {
      const box = $('agent-' + a);
      box.querySelector('h2').textContent = t[a];
      box.querySelector('.count').textContent = team.memory.byAgent(a).length;
    }
    $('memory').innerHTML = team.memory.all().map(e =>
      '<li>' + escapeHtml(e.text) +
      '<div class="meta">' + t[e.agent] + ' · ' + t.writtenBy + ' ' + e.provenance.writtenBy +
      ' · ' + e.createdAt + '</div></li>').join('');
    $('approvals').innerHTML = team.approvals.all().map(c =>
      '<li class="card">' + escapeHtml(c.detail) +
      ' <span class="meta">(' + c.status + ')</span>' +
      (c.status === 'pending'
        ? ' <button data-approve="' + c.id + '">' + t.approve + '</button>' +
          '<button data-reject="' + c.id + '">' + t.reject + '</button>'
        : '') + '</li>').join('');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  document.querySelectorAll('.langs button').forEach(b =>
    b.addEventListener('click', () => { lang = b.dataset.lang; render(); }));

  $('task-form').addEventListener('submit', ev => {
    ev.preventDefault();
    const task = $('task').value.trim();
    if (!task) return;
    team.runTask(task);
    $('task').value = '';
    render();
  });

  $('approvals').addEventListener('click', ev => {
    const a = ev.target.dataset.approve, r = ev.target.dataset.reject;
    if (a) team.approvals.decide(a, true);
    if (r) team.approvals.decide(r, false);
    render();
  });

  render();
})();
