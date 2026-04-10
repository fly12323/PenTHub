// Wails bindings
const { GetAllTools, AddTool, UpdateTool, DeleteTool, LaunchTool, SearchTools, GetSettings } = window.go.main.App;

// State
let tools = [];
let currentTool = null;
let isEditMode = false;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const toolGrid = document.getElementById('toolGrid');
const addBtn = document.getElementById('addBtn');
const toolModal = document.getElementById('toolModal');
const modalTitle = document.getElementById('modalTitle');
const toolForm = document.getElementById('toolForm');
const notesPanel = document.getElementById('notesPanel');
const notesTitle = document.getElementById('notesTitle');
const notesContent = document.getElementById('notesContent');
const notesEdit = document.getElementById('notesEdit');
const notesTextarea = document.getElementById('notesTextarea');
const toast = document.getElementById('toast');

// Type fields
const toolType = document.getElementById('toolType');
const pathGroup = document.getElementById('pathGroup');
const commandGroup = document.getElementById('commandGroup');
const urlGroup = document.getElementById('urlGroup');

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
    await loadTools();
    setupEventListeners();
}

async function loadTools() {
    try {
        tools = await GetAllTools();
        renderTools(tools);
    } catch (err) {
        showToast('加载工具失败: ' + err.message, 'error');
    }
}

function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            searchInput.focus();
        }
    });

    // Add button
    addBtn.addEventListener('click', () => openModal());

    // Tool type change
    toolType.addEventListener('change', updateTypeFields);

    // Form submit
    toolForm.addEventListener('submit', handleFormSubmit);

    // Modal close
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);

    // Notes panel
    document.getElementById('closeNotesBtn').addEventListener('click', closeNotesPanel);
    document.getElementById('editNoteBtn').addEventListener('click', () => startEditNote());
    document.getElementById('saveNoteBtn').addEventListener('click', saveNote);
    document.getElementById('cancelNoteBtn').addEventListener('click', cancelEditNote);

    // Close modal on backdrop click
    toolModal.addEventListener('click', (e) => {
        if (e.target === toolModal) closeModal();
    });
}

async function handleSearch() {
    const query = searchInput.value.trim();
    try {
        if (query) {
            tools = await SearchTools(query);
        } else {
            tools = await GetAllTools();
        }
        renderTools(tools);
    } catch (err) {
        showToast('搜索失败: ' + err.message, 'error');
    }
}

function renderTools(toolsToRender) {
    if (toolsToRender.length === 0) {
        toolGrid.innerHTML = '<div class="empty-state">暂无工具，点击"添加工具"开始</div>';
        return;
    }

    toolGrid.innerHTML = toolsToRender.map(tool => `
        <div class="tool-card" data-id="${tool.id}">
            <div class="tool-card-header">
                <div class="tool-icon ${tool.type}">${tool.name.charAt(0).toUpperCase()}</div>
                <div class="tool-info">
                    <div class="tool-name" title="${tool.name}">${tool.name}</div>
                    <span class="tool-category">${tool.category || '未分类'}</span>
                </div>
                <button class="btn-delete" onclick="handleDelete('${tool.id}')" title="删除">×</button>
            </div>
            <div class="tool-tags">
                ${(tool.tags || []).map(tag => `<span class="tool-tag">${tag}</span>`).join('')}
            </div>
            <div class="tool-actions">
                <button class="btn-launch" onclick="handleLaunch('${tool.id}')" title="启动">▶</button>
                <button class="btn-notes" onclick="handleShowNotes('${tool.id}')" title="笔记">📝</button>
            </div>
        </div>
    `).join('');
}

// Global handlers for inline events
window.handleLaunch = async function(id) {
    try {
        await LaunchTool(id);
        showToast('工具已启动', 'success');
    } catch (err) {
        showToast('启动失败: ' + err.message, 'error');
    }
};

window.handleDelete = async function(id) {
    if (!confirm('确定要删除这个工具吗？')) return;
    try {
        await DeleteTool(id);
        await loadTools();
        showToast('工具已删除', 'success');
    } catch (err) {
        showToast('删除失败: ' + err.message, 'error');
    }
};

window.handleShowNotes = function(id) {
    const tool = tools.find(t => t.id === id);
    if (!tool) return;
    currentTool = tool;
    notesTitle.textContent = tool.name;
    notesContent.innerHTML = renderMarkdown(tool.notes || '暂无笔记');
    notesEdit.style.display = 'none';
    notesContent.style.display = 'block';
    document.getElementById('editNoteBtn').style.display = 'inline-block';
    notesPanel.classList.add('open');
    isEditMode = false;
};

function renderMarkdown(text) {
    if (!text) return '';
    try {
        return marked.parse(text);
    } catch {
        return text;
    }
}

function startEditNote() {
    if (!currentTool) return;
    notesTextarea.value = currentTool.notes || '';
    notesContent.style.display = 'none';
    notesEdit.style.display = 'flex';
    document.getElementById('editNoteBtn').style.display = 'none';
    isEditMode = true;
}

async function saveNote() {
    if (!currentTool) return;
    currentTool.notes = notesTextarea.value;
    try {
        await UpdateTool(currentTool);
        notesContent.innerHTML = renderMarkdown(currentTool.notes || '暂无笔记');
        notesContent.style.display = 'block';
        notesEdit.style.display = 'none';
        document.getElementById('editNoteBtn').style.display = 'inline-block';
        isEditMode = false;
        await loadTools();
        showToast('笔记已保存', 'success');
    } catch (err) {
        showToast('保存失败: ' + err.message, 'error');
    }
}

function cancelEditNote() {
    notesContent.style.display = 'block';
    notesEdit.style.display = 'none';
    document.getElementById('editNoteBtn').style.display = 'inline-block';
    isEditMode = false;
}

function closeNotesPanel() {
    notesPanel.classList.remove('open');
    currentTool = null;
}

function openModal(tool = null) {
    if (tool) {
        modalTitle.textContent = '编辑工具';
        document.getElementById('toolId').value = tool.id;
        document.getElementById('toolName').value = tool.name;
        document.getElementById('toolType').value = tool.type;
        document.getElementById('toolPath').value = tool.path || '';
        document.getElementById('toolCommand').value = tool.command || '';
        document.getElementById('toolURL').value = tool.url || '';
        document.getElementById('toolCategory').value = tool.category || '';
        document.getElementById('toolTags').value = (tool.tags || []).join(',');
        document.getElementById('toolNotes').value = tool.notes || '';
    } else {
        modalTitle.textContent = '添加工具';
        toolForm.reset();
        document.getElementById('toolId').value = '';
    }
    updateTypeFields();
    toolModal.classList.add('open');
}

function closeModal() {
    toolModal.classList.remove('open');
}

function updateTypeFields() {
    const type = toolType.value;
    pathGroup.style.display = type === 'exe' ? 'block' : 'none';
    commandGroup.style.display = type === 'wsl_cli' ? 'block' : 'none';
    urlGroup.style.display = type === 'web' ? 'block' : 'none';
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('toolId').value;
    const type = document.getElementById('toolType').value;
    const tagsStr = document.getElementById('toolTags').value;
    const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(t => t) : [];

    const tool = {
        id: id || generateID(document.getElementById('toolName').value),
        name: document.getElementById('toolName').value,
        type: type,
        category: document.getElementById('toolCategory').value,
        tags: tags,
        notes: document.getElementById('toolNotes').value,
    };

    if (type === 'exe') {
        tool.path = document.getElementById('toolPath').value;
    } else if (type === 'wsl_cli') {
        tool.command = document.getElementById('toolCommand').value;
    } else if (type === 'web') {
        tool.url = document.getElementById('toolURL').value;
    }

    try {
        if (id) {
            await UpdateTool(tool);
            showToast('工具已更新', 'success');
        } else {
            await AddTool(tool);
            showToast('工具已添加', 'success');
        }
        closeModal();
        await loadTools();
    } catch (err) {
        showToast('保存失败: ' + err.message, 'error');
    }
}

function generateID(name) {
    const prefix = name.substring(0, 2).toLowerCase();
    return `${prefix}-${Date.now().toString(36)}`;
}

function showToast(message, type = '') {
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

function debounce(fn, delay) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}
