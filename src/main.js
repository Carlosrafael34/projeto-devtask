import './style.css';

const STORAGE_KEY = 'devtask-tarefas-v1';
const THEME_KEY = 'devtask-tema-v1';

const state = {
  tasks: loadTasks(),
  filter: 'todas',
  search: '',
  editingId: null
};

const app = document.querySelector('#app');

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[char]);
}

function formatDate(value) {
  if (!value) return 'Sem prazo';
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat('pt-BR').format(date);
}

function todayString() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function stats() {
  const total = state.tasks.length;
  const done = state.tasks.filter(task => task.done).length;
  return { total, done, pending: total - done, percent: total ? Math.round(done / total * 100) : 0 };
}

function filteredTasks() {
  const term = state.search.trim().toLocaleLowerCase('pt-BR');
  return state.tasks.filter(task => {
    const matchesFilter =
      state.filter === 'todas' ||
      (state.filter === 'pendentes' && !task.done) ||
      (state.filter === 'concluidas' && task.done);
    const matchesSearch = !term ||
      `${task.title} ${task.subject} ${task.notes}`.toLocaleLowerCase('pt-BR').includes(term);
    return matchesFilter && matchesSearch;
  }).sort((a, b) => {
    if (a.done !== b.done) return Number(a.done) - Number(b.done);
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  });
}

function taskCard(task) {
  const priorityLabel = { baixa: 'Baixa', media: 'Média', alta: 'Alta' }[task.priority] || 'Média';
  const overdue = task.dueDate && task.dueDate < todayString() && !task.done;
  return `
    <article class="task-card ${task.done ? 'is-done' : ''}">
      <button class="check-button ${task.done ? 'checked' : ''}" data-action="toggle" data-id="${task.id}" aria-label="${task.done ? 'Reabrir tarefa' : 'Concluir tarefa'}">
        ${task.done ? '✓' : ''}
      </button>
      <div class="task-info">
        <div class="task-title-line">
          <h3>${escapeHTML(task.title)}</h3>
          <span class="priority priority-${task.priority}">${priorityLabel}</span>
        </div>
        <p>${escapeHTML(task.subject || 'Sem matéria')} · ${escapeHTML(formatDate(task.dueDate))}${overdue ? ' · <span class="overdue">Atrasada</span>' : ''}</p>
        ${task.notes ? `<p class="task-notes">${escapeHTML(task.notes)}</p>` : ''}
      </div>
      <div class="task-actions">
        <button class="icon-button" data-action="edit" data-id="${task.id}" aria-label="Editar tarefa" title="Editar">✎</button>
        <button class="icon-button delete-button" data-action="delete" data-id="${task.id}" aria-label="Excluir tarefa" title="Excluir">×</button>
      </div>
    </article>`;
}

function render() {
  const s = stats();
  const tasks = filteredTasks();
  const theme = localStorage.getItem(THEME_KEY) || 'dark';
  document.documentElement.dataset.theme = theme;

  app.innerHTML = `
    <div class="layout">
      <aside class="sidebar">
        <a class="brand" href="#" aria-label="DevTask início"><span class="brand-mark">D</span><span>DevTask</span></a>
        <div class="side-label">ESPAÇO DE TRABALHO</div>
        <nav class="side-nav" aria-label="Navegação principal">
          <button class="nav-item active" type="button">▦ <span>Meu painel</span></button>
        </nav>
        <div class="sidebar-bottom">
          <div class="tip-box"><span>✦ Dica</span><p>Um passo de cada vez. Organize suas tarefas e acompanhe seu progresso.</p></div>
          <p class="version">DEV TASK · VERSÃO 1.0</p>
        </div>
      </aside>

      <main class="main">
        <header class="topbar">
          <div><span class="eyebrow">SEU ESPAÇO DE ORGANIZAÇÃO</span><p class="welcome">Olá! Vamos organizar o dia?</p></div>
          <button class="theme-button" id="theme-toggle" type="button" aria-label="Alternar tema">${theme === 'dark' ? '☀' : '☾'} <span>${theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span></button>
        </header>

        <section class="content">
          <div class="page-heading">
            <div><h1>Meu painel</h1><p>Acompanhe suas atividades e mantenha tudo em ordem.</p></div>
            <button class="primary-button" id="new-task">＋ Nova tarefa</button>
          </div>

          <section class="stats-grid" aria-label="Resumo das tarefas">
            <article class="stat-card"><div class="stat-top"><span>Total de tarefas</span><span class="stat-icon purple">▤</span></div><strong>${s.total}</strong><small>Atividades cadastradas</small></article>
            <article class="stat-card"><div class="stat-top"><span>Concluídas</span><span class="stat-icon green">✓</span></div><strong>${s.done}</strong><small>Você já finalizou</small></article>
            <article class="stat-card"><div class="stat-top"><span>Pendentes</span><span class="stat-icon orange">◷</span></div><strong>${s.pending}</strong><small>Ainda precisam de atenção</small></article>
          </section>

          <section class="progress-card">
            <div class="progress-heading"><div><h2>Seu progresso</h2><p>Continue avançando no seu ritmo.</p></div><strong>${s.percent}%</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${s.percent}%"></div></div>
            <small>${s.done} de ${s.total} tarefas concluídas</small>
          </section>

          <section class="tasks-section">
            <div class="tasks-heading"><div><h2>Minhas tarefas</h2><p>Suas atividades em um só lugar.</p></div>
              <label class="search-box"><span>⌕</span><input id="search" type="search" placeholder="Buscar tarefa..." value="${escapeHTML(state.search)}"></label>
            </div>
            <div class="toolbar">
              <div class="filters" role="group" aria-label="Filtrar tarefas">
                ${[['todas','Todas'],['pendentes','Pendentes'],['concluidas','Concluídas']].map(([key,label]) => `<button class="filter-button ${state.filter === key ? 'selected' : ''}" data-filter="${key}" type="button">${label}</button>`).join('')}
              </div>
              <span class="task-count">${tasks.length} ${tasks.length === 1 ? 'tarefa' : 'tarefas'}</span>
            </div>
            <div class="task-list">
              ${tasks.length ? tasks.map(taskCard).join('') : `<div class="empty-state"><span>✧</span><h3>${state.search ? 'Nenhuma tarefa encontrada' : 'Tudo pronto para começar!'}</h3><p>${state.search ? 'Tente buscar por outro termo.' : 'Adicione sua primeira tarefa e organize sua rotina.'}</p>${!state.search ? '<button class="text-button" id="empty-add">＋ Criar primeira tarefa</button>' : ''}</div>`}
            </div>
          </section>
          <footer class="footer">Feito para organizar ideias, estudos e tarefas. <strong>DevTask 1.0</strong></footer>
        </section>
      </main>
    </div>
    <div id="modal-root"></div>
  `;

  document.querySelector('#theme-toggle').addEventListener('click', toggleTheme);
  document.querySelector('#new-task').addEventListener('click', () => openTaskModal());
  document.querySelector('#empty-add')?.addEventListener('click', () => openTaskModal());
  document.querySelector('#search').addEventListener('input', event => {
    state.search = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const input = document.querySelector('#search');
    input.focus();
    input.setSelectionRange(cursor, cursor);
  });
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    state.filter = button.dataset.filter;
    render();
  }));
  document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.id;
    const action = button.dataset.action;
    if (action === 'toggle') toggleTask(id);
    if (action === 'edit') {
      const task = state.tasks.find(item => item.id === id);
      if (task) openTaskModal(task);
    }
    if (action === 'delete') deleteTask(id);
  }));
}

function toggleTheme() {
  const next = (localStorage.getItem(THEME_KEY) || 'dark') === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  render();
}

function toggleTask(id) {
  const task = state.tasks.find(item => item.id === id);
  if (!task) return;
  task.done = !task.done;
  saveTasks();
  render();
}

function deleteTask(id) {
  const task = state.tasks.find(item => item.id === id);
  if (!task) return;
  if (!confirm(`Deseja excluir a tarefa "${task.title}"?`)) return;
  state.tasks = state.tasks.filter(item => item.id !== id);
  saveTasks();
  render();
}

function openTaskModal(task = null) {
  state.editingId = task?.id || null;
  const modalRoot = document.querySelector('#modal-root');
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-heading"><div><span class="eyebrow">ORGANIZE SUA ROTINA</span><h2 id="modal-title">${task ? 'Editar tarefa' : 'Nova tarefa'}</h2></div><button class="close-button" id="close-modal" aria-label="Fechar">×</button></div>
        <form id="task-form">
          <label class="field">Nome da tarefa<input name="title" maxlength="90" required placeholder="Ex.: Estudar funções em JavaScript" value="${escapeHTML(task?.title || '')}"></label>
          <div class="form-row">
            <label class="field">Matéria<input name="subject" maxlength="50" placeholder="Ex.: Programação" value="${escapeHTML(task?.subject || '')}"></label>
            <label class="field">Prazo<input name="dueDate" type="date" value="${escapeHTML(task?.dueDate || '')}"></label>
          </div>
          <div class="form-row">
            <label class="field">Prioridade<select name="priority">
              <option value="baixa" ${task?.priority === 'baixa' ? 'selected' : ''}>Baixa</option>
              <option value="media" ${!task || task.priority === 'media' ? 'selected' : ''}>Média</option>
              <option value="alta" ${task?.priority === 'alta' ? 'selected' : ''}>Alta</option>
            </select></label>
          </div>
          <label class="field">Observações<textarea name="notes" rows="3" maxlength="240" placeholder="Adicione algum detalhe (opcional)">${escapeHTML(task?.notes || '')}</textarea></label>
          <div class="modal-actions"><button type="button" class="secondary-button" id="cancel-modal">Cancelar</button><button type="submit" class="primary-button">${task ? 'Salvar alterações' : 'Adicionar tarefa'}</button></div>
        </form>
      </section>
    </div>`;

  const close = () => { modalRoot.innerHTML = ''; state.editingId = null; };
  document.querySelector('#close-modal').addEventListener('click', close);
  document.querySelector('#cancel-modal').addEventListener('click', close);
  document.querySelector('#modal-backdrop').addEventListener('click', event => {
    if (event.target.id === 'modal-backdrop') close();
  });
  document.querySelector('[name="title"]').focus();
  document.querySelector('#task-form').addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') || '').trim();
    if (!title) return;
    const taskData = {
      title,
      subject: String(data.get('subject') || '').trim(),
      dueDate: String(data.get('dueDate') || ''),
      priority: String(data.get('priority') || 'media'),
      notes: String(data.get('notes') || '').trim()
    };
    if (state.editingId) {
      const existing = state.tasks.find(item => item.id === state.editingId);
      if (existing) Object.assign(existing, taskData);
    } else {
      state.tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), ...taskData, done: false, createdAt: new Date().toISOString() });
    }
    saveTasks();
    close();
    render();
  });
}

render();
