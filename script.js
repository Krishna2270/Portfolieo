// Mobile menu button toggle
const menuBtn = document.querySelector('#menu');
if (menuBtn) {
    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('fa-times');
        document.querySelector('header').classList.toggle('toggle');
    });
}

// Click-to-Expand / Minimize handler for Projects, Skills, and About sections
function toggleExpandCard(cardEl, event) {
    if (document.body.classList.contains('edit-mode')) return;
    if (event && (
        event.target.closest('.delete-card-btn') ||
        event.target.closest('.project-action-links') ||
        event.target.closest('.report-preview-box') ||
        event.target.tagName === 'A' ||
        event.target.tagName === 'BUTTON'
    )) {
        return;
    }

    cardEl.classList.toggle('expanded');
    const indicatorSpan = cardEl.querySelector('.toggle-indicator span');
    if (indicatorSpan) {
        indicatorSpan.textContent = cardEl.classList.contains('expanded') ? 'Show Less' : 'Click for Brief Details & Report';
    }
}

function initExpandableCards() {
    document.querySelectorAll('.expandable-card, .bio-minimized-box').forEach(card => {
        card.onclick = (e) => toggleExpandCard(card, e);
    });
}

// Open JPG Visualization Report in Fullscreen Lightbox or Redirect to New Tab
function openReportViewer(jpgUrl, reportTitle, dataUrl, event) {
    if (event) event.stopPropagation();
    const lightbox = document.getElementById('report-lightbox');
    if (!lightbox) {
        window.open(jpgUrl, '_blank');
        return;
    }
    document.getElementById('lightbox-img').setAttribute('src', jpgUrl);
    document.getElementById('lightbox-title').textContent = reportTitle || 'Project Visualization Report';
    document.getElementById('lightbox-direct-jpg').setAttribute('href', jpgUrl);

    const dataBtn = document.getElementById('lightbox-data-link');
    if (dataBtn) {
        if (dataUrl) {
            dataBtn.style.display = 'inline-flex';
            dataBtn.setAttribute('href', dataUrl);
        } else {
            dataBtn.style.display = 'none';
        }
    }
    lightbox.classList.add('open');
}

function closeReportViewer() {
    const lightbox = document.getElementById('report-lightbox');
    if (lightbox) lightbox.classList.remove('open');
}

// Admin Login & Live Edit State
const ADMIN_CREDENTIALS = {
    validUsers: ['krishna', 'tadekrishna631@gmail.com', 'balkrushna'],
    password: 'krishna@123'
};

let isEditMode = sessionStorage.getItem('krishna_admin_logged_in') === 'true';

function openLoginModal() {
    document.getElementById('login-modal').classList.add('open');
    document.getElementById('login-error').style.display = 'none';
}

function closeLoginModal() {
    document.getElementById('login-modal').classList.remove('open');
}

function verifyAdminLogin() {
    const user = document.getElementById('admin-user').value.trim().toLowerCase();
    const pass = document.getElementById('admin-pass').value;

    if (ADMIN_CREDENTIALS.validUsers.includes(user) && pass === ADMIN_CREDENTIALS.password) {
        sessionStorage.setItem('krishna_admin_logged_in', 'true');
        closeLoginModal();
        enableEditMode(true);
    } else {
        document.getElementById('login-error').style.display = 'block';
    }
}

function enableEditMode(showAlert = false) {
    isEditMode = true;
    document.body.classList.add('edit-mode');
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) loginBtn.style.display = 'none';

    document.querySelectorAll('[data-editable="true"]').forEach(el => {
        el.setAttribute('contenteditable', 'true');
    });

    attachDeleteButtons();
    if (showAlert) {
        alert('Admin Edit Mode Enabled! All minimized sections and visualization reports are expanded so you can edit text or add new project reports.');
    }
}

function logoutAdmin() {
    isEditMode = false;
    sessionStorage.removeItem('krishna_admin_logged_in');
    document.body.classList.remove('edit-mode');
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) loginBtn.style.display = 'inline-block';

    document.querySelectorAll('[data-editable="true"]').forEach(el => {
        el.removeAttribute('contenteditable');
    });

    document.querySelectorAll('.delete-card-btn').forEach(btn => btn.remove());
}

function toggleProfilePhoto() {
    if (!isEditMode) return;
    const img = document.getElementById('profile-img');
    if (!img) return;
    const nextSrc = img.getAttribute('src') === 'Krishna.jpeg' ? 'Krishna1.jpeg' : 'Krishna.jpeg';
    img.setAttribute('src', nextSrc);
}

function attachDeleteButtons() {
    document.querySelectorAll('.delete-card-btn').forEach(btn => btn.remove());
    if (!isEditMode) return;

    document.querySelectorAll('#skills-list .card-item, #projects-list .card-item, #edu-list .box').forEach(card => {
        const delBtn = document.createElement('button');
        delBtn.className = 'delete-card-btn';
        delBtn.innerHTML = '<i class="fas fa-trash"></i>';
        delBtn.title = 'Remove this item';
        delBtn.onclick = (e) => {
            e.stopPropagation();
            card.remove();
        };
        card.appendChild(delBtn);
    });
}

function openAddModal(targetContainerId) {
    document.getElementById('add-target-id').value = targetContainerId;
    document.getElementById('add-item-heading').value = '';
    document.getElementById('add-item-desc').value = '';
    const extraInput = document.getElementById('add-item-details');
    if (extraInput) extraInput.value = '';
    const jpgInput = document.getElementById('add-item-jpg');
    const dataInput = document.getElementById('add-item-data');
    document.getElementById('add-item-period').value = '';

    const periodInput = document.getElementById('add-item-period');
    if (targetContainerId === 'edu-list') {
        periodInput.style.display = 'block';
    } else {
        periodInput.style.display = 'none';
    }

    if (jpgInput && dataInput) {
        if (targetContainerId === 'projects-list') {
            jpgInput.style.display = 'block';
            dataInput.style.display = 'block';
            jpgInput.value = 'project1_report.jpg';
            dataInput.value = 'project1_telemetry_data.csv';
        } else {
            jpgInput.style.display = 'none';
            dataInput.style.display = 'none';
        }
    }

    document.getElementById('add-modal').classList.add('open');
}

function closeAddModal() {
    document.getElementById('add-modal').classList.remove('open');
}

function confirmAddItem() {
    const targetId = document.getElementById('add-target-id').value;
    const heading = document.getElementById('add-item-heading').value.trim();
    const desc = document.getElementById('add-item-desc').value.trim();
    const detailsEl = document.getElementById('add-item-details');
    const details = detailsEl ? detailsEl.value.trim() : '';
    const jpgEl = document.getElementById('add-item-jpg');
    const dataEl = document.getElementById('add-item-data');
    const jpgFile = (jpgEl && jpgEl.value.trim()) ? jpgEl.value.trim() : 'project1_report.jpg';
    const dataFile = (dataEl && dataEl.value.trim()) ? dataEl.value.trim() : 'project1_telemetry_data.csv';
    const safeJpgFile = sanitizeResourceUrl(jpgFile, 'project1_report.jpg');
    const safeDataFile = sanitizeResourceUrl(dataFile, 'project1_telemetry_data.csv');
    const period = document.getElementById('add-item-period').value.trim() || '2026';

    if (!heading || !desc) {
        alert('Please fill in both Title and Short Summary.');
        return;
    }

    const container = document.getElementById(targetId);
    if (!container) return;

    if (targetId === 'edu-list') {
        const box = document.createElement('div');
        box.className = 'box expandable-card';
        box.innerHTML = '<i class="fas fa-graduation-cap"></i><span data-editable="true" contenteditable="true"></span><h3 data-editable="true" contenteditable="true"></h3><p class="card-summary" data-editable="true" contenteditable="true"></p><div class="card-more-details"><p data-editable="true" contenteditable="true"></p></div><div class="toggle-indicator"><span>Click for Brief Details</span> <i class="fas fa-chevron-down"></i></div>';
        box.querySelector('span').textContent = period;
        box.querySelector('h3').textContent = heading;
        box.querySelector('.card-summary').textContent = desc;
        box.querySelector('.card-more-details p').textContent = details || 'Additional details and key achievements.';
        container.prepend(box);
    } else if (targetId === 'projects-list') {
        const card = document.createElement('div');
        card.className = 'card-item expandable-card';
        card.innerHTML = '<h3 data-editable="true" contenteditable="true"></h3><p class="card-summary" data-editable="true" contenteditable="true"></p><div class="card-more-details"><p data-editable="true" contenteditable="true"></p><div class="report-preview-box"></div><div class="project-action-links"><button type="button" class="btn-report"><i class="fas fa-chart-bar"></i> View Visualization (.JPG)</button><a target="_blank" class="btn-report secondary"><i class="fas fa-external-link-alt"></i> Open Main JPG File</a><a target="_blank" download class="btn-report secondary"><i class="fas fa-database"></i> Project Data (.CSV)</a></div></div><div class="toggle-indicator"><span>Click for Brief Details &amp; Report</span> <i class="fas fa-chevron-down"></i></div>';
        card.querySelector('h3').textContent = heading;
        card.querySelector('.card-summary').textContent = desc;
        card.querySelector('.card-more-details p').textContent = details || 'Full project technical workflow and visualization outputs.';

        const preview = card.querySelector('.report-preview-box');
        const img = document.createElement('img');
        img.setAttribute('src', safeJpgFile);
        img.setAttribute('alt', heading + ' Visualization Report');
        preview.appendChild(img);

        const reportTitle = heading + ' - Visualization Report';
        const openReport = (event) => openReportViewer(safeJpgFile, reportTitle, safeDataFile, event);
        img.onclick = openReport;

        const actionLinks = card.querySelectorAll('.project-action-links a');
        const viewButton = card.querySelector('.project-action-links button');
        viewButton.onclick = openReport;
        actionLinks[0].setAttribute('href', safeJpgFile);
        actionLinks[1].setAttribute('href', safeDataFile);
        actionLinks.forEach(link => {
            link.onclick = (event) => event.stopPropagation();
        });
        container.appendChild(card);
    } else {
        const card = document.createElement('div');
        card.className = 'card-item expandable-card';
        card.innerHTML = '<h3 data-editable="true" contenteditable="true"></h3><p class="card-summary" data-editable="true" contenteditable="true"></p><div class="card-more-details"><p data-editable="true" contenteditable="true"></p></div><div class="toggle-indicator"><span>Click for Brief Details</span> <i class="fas fa-chevron-down"></i></div>';
        card.querySelector('h3').textContent = heading;
        card.querySelector('.card-summary').textContent = desc;
        card.querySelector('.card-more-details p').textContent = details || 'Click in Admin Edit Mode to add full technical details.';
        container.appendChild(card);
    }

    initExpandableCards();
    attachDeleteButtons();
    closeAddModal();
}

function saveSiteChanges() {
    document.querySelectorAll('.delete-card-btn').forEach(btn => btn.remove());

    const savedRaw = localStorage.getItem('krishna_portfolio_multipage_v3');
    const siteData = savedRaw ? JSON.parse(savedRaw) : { textFields: {} };

    const profileImg = document.getElementById('profile-img');
    if (profileImg) siteData.profileImg = profileImg.getAttribute('src');

    const skillsList = document.getElementById('skills-list');
    if (skillsList) siteData.skillsHTML = skillsList.innerHTML;

    const eduList = document.getElementById('edu-list');
    if (eduList) siteData.eduHTML = eduList.innerHTML;

    const projectsList = document.getElementById('projects-list');
    if (projectsList) siteData.projectsHTML = projectsList.innerHTML;

    document.querySelectorAll('[id][data-editable="true"]').forEach(el => {
        siteData.textFields[el.id] = el.innerHTML;
    });

    localStorage.setItem('krishna_portfolio_multipage_v3', JSON.stringify(siteData));
    attachDeleteButtons();
    alert('Changes saved across your portfolio!');
}

function loadSiteChanges() {
    const saved = localStorage.getItem('krishna_portfolio_multipage_v3');
    if (saved) {
        try {
            const siteData = JSON.parse(saved);
            const profileImg = document.getElementById('profile-img');
            if (siteData.profileImg && profileImg) {
                profileImg.setAttribute('src', siteData.profileImg);
            }
            const skillsList = document.getElementById('skills-list');
            if (siteData.skillsHTML && skillsList) skillsList.innerHTML = siteData.skillsHTML;

            const eduList = document.getElementById('edu-list');
            if (siteData.eduHTML && eduList) eduList.innerHTML = siteData.eduHTML;

            const projectsList = document.getElementById('projects-list');
            if (siteData.projectsHTML && projectsList) projectsList.innerHTML = siteData.projectsHTML;

            if (siteData.textFields) {
                Object.keys(siteData.textFields).forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.innerHTML = siteData.textFields[id];
                });
            }
        } catch (e) {
            console.error('Error loading portfolio data:', e);
        }
    }

    initExpandableCards();

    if (isEditMode) {
        enableEditMode(false);
    }
}

function resetSiteChanges() {
    if (confirm('Reset all pages back to default content?')) {
        localStorage.removeItem('krishna_portfolio_multipage_v3');
        location.reload();
    }
}

// ============================================================================
// Hidden Contact Me CSV Manager (Connected to data/contact_me.csv, Newest First)
// ============================================================================
const CONTACT_CSV_PATH = 'data/contact_me.csv';
const CONTACT_STORAGE_KEY = 'krishna_contact_submissions_csv_v1';

function escapeCsvCell(value) {
    const str = String(value == null ? '' : value).replace(/\r?\n/g, ' ');
    if (str.includes(',') || str.includes('"')) {
        return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
}

function parseCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    result.push(current.trim());
    return result;
}

function parseContactCsv(csvText) {
    const lines = csvText.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length <= 1) return [];
    return lines.slice(1).map(line => {
        const cols = parseCsvLine(line);
        return {
            timestamp: cols[0] || '',
            name: cols[1] || '',
            email: cols[2] || '',
            phone: cols[3] || '',
            subject: cols[4] || '',
            message: cols[5] || ''
        };
    }).filter(r => r.name || r.email || r.message);
}

function buildContactCsv(records) {
    const header = 'Timestamp,Name,Email,Phone,Subject,Message';
    const sorted = sortContactsNewestFirst(records);
    const rows = sorted.map(r => [
        escapeCsvCell(r.timestamp),
        escapeCsvCell(r.name),
        escapeCsvCell(r.email),
        escapeCsvCell(r.phone),
        escapeCsvCell(r.subject),
        escapeCsvCell(r.message)
    ].join(','));
    return [header, ...rows].join('\n') + '\n';
}

function sortContactsNewestFirst(records) {
    return [...records].sort((a, b) => {
        const ta = new Date(a.timestamp).getTime() || 0;
        const tb = new Date(b.timestamp).getTime() || 0;
        if (tb !== ta) return tb - ta;
        return String(b.timestamp).localeCompare(String(a.timestamp));
    });
}

function getStoredContacts() {
    try {
        const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveStoredContacts(records) {
    const sorted = sortContactsNewestFirst(records);
    localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(sorted));
    return sorted;
}

function mergeUniqueContacts(listA, listB) {
    const map = new Map();
    [...listA, ...listB].forEach(item => {
        const key = `${item.timestamp}|${item.email}|${item.message}`;
        if (!map.has(key)) map.set(key, item);
    });
    return sortContactsNewestFirst(Array.from(map.values()));
}

async function syncContactsFromCsvFile() {
    const badge = document.getElementById('csv-connection-badge');
    let merged = getStoredContacts();

    // 1. Try live Flask backend (contact_server.py) if running
    try {
        const apiRes = await fetch('/api/contacts', {
            headers: { 'X-Admin-Auth': 'krishna@123' }
        });
        if (apiRes.ok) {
            const data = await apiRes.json();
            if (Array.isArray(data.records)) {
                merged = mergeUniqueContacts(data.records, merged);
                saveStoredContacts(merged);
                if (badge) badge.innerHTML = '<i class="fas fa-check-circle"></i> Live Connected: data/contact_me.csv';
                renderHiddenContactsTable(merged);
                return;
            }
        }
    } catch (e) {
        // Local static mode; fall back to fetching data/contact_me.csv directly
    }

    // 2. Try reading static data/contact_me.csv
    try {
        const csvRes = await fetch(CONTACT_CSV_PATH + '?t=' + Date.now());
        if (csvRes.ok) {
            const text = await csvRes.text();
            const fileRecords = parseContactCsv(text);
            merged = mergeUniqueContacts(fileRecords, merged);
            saveStoredContacts(merged);
            if (badge) badge.innerHTML = '<i class="fas fa-link"></i> Connected: data/contact_me.csv (Static Sync)';
        }
    } catch (e) {
        if (badge) badge.innerHTML = '<i class="fas fa-database"></i> Browser Sync Ready (Export to data/contact_me.csv)';
    }

    renderHiddenContactsTable(merged);
}

function renderHiddenContactsTable(records) {
    const tbody = document.getElementById('hidden-contact-tbody');
    const countEl = document.getElementById('hidden-contact-count');
    if (!tbody) return;

    const sorted = sortContactsNewestFirst(records || getStoredContacts());
    if (countEl) countEl.textContent = sorted.length;

    if (sorted.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="contact-empty-row">No contact submissions recorded yet in data/contact_me.csv.</td></tr>';
        return;
    }

    tbody.innerHTML = sorted.map((row, idx) => `
        <tr>
            <td style="white-space:nowrap;">${escapeHtmlText(row.timestamp)}</td>
            <td>${escapeHtmlText(row.name)}</td>
            <td><a href="mailto:${encodeURIComponent(row.email)}" style="color:#63b3ed;">${escapeHtmlText(row.email)}</a></td>
            <td>${escapeHtmlText(row.phone || '-')}</td>
            <td>${escapeHtmlText(row.subject)}</td>
            <td>${escapeHtmlText(row.message)}</td>
            <td>
                <button type="button" class="adjust-btn" onclick="deleteContactRow(${idx})" title="Delete entry">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

async function handleContactSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const now = new Date();
    const pad2 = n => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

    const entry = {
        timestamp,
        name: (document.getElementById('cf-name') || {}).value?.trim() || '',
        email: (document.getElementById('cf-email') || {}).value?.trim() || '',
        phone: (document.getElementById('cf-phone') || {}).value?.trim() || '',
        subject: (document.getElementById('cf-subject') || {}).value?.trim() || '',
        message: (document.getElementById('cf-message') || {}).value?.trim() || ''
    };

    // Always save locally (newest first) so it works offline without a server
    const updated = saveStoredContacts([entry, ...getStoredContacts()]);

    // Also post to contact_server.py if running to write directly into data/contact_me.csv
    let savedToServer = false;
    try {
        const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
        if (res.ok) savedToServer = true;
    } catch (err) {
        // Static browser mode
    }

    const statusEl = document.getElementById('contact-form-status');
    if (statusEl) {
        statusEl.textContent = savedToServer
            ? 'Thank you! Your message has been saved directly to data/contact_me.csv.'
            : 'Thank you! Your message has been recorded successfully.';
    }

    form.reset();
    if (isEditMode) {
        renderHiddenContactsTable(updated);
    }
}

function downloadContactCsv() {
    const records = getStoredContacts();
    const csvContent = buildContactCsv(records);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contact_me.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importContactCsvFile(inputEl) {
    const file = inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const imported = parseContactCsv(ev.target.result);
        const merged = mergeUniqueContacts(imported, getStoredContacts());
        saveStoredContacts(merged);
        renderHiddenContactsTable(merged);
        alert('Synced ' + imported.length + ' record(s) from ' + file.name + ' (sorted newest first).');
    };
    reader.readAsText(file);
}

function deleteContactRow(index) {
    if (!confirm('Remove this submission from the log?')) return;
    const records = sortContactsNewestFirst(getStoredContacts());
    records.splice(index, 1);
    saveStoredContacts(records);
    renderHiddenContactsTable(records);
}

function clearAllContacts() {
    if (!confirm('Clear all stored contact submissions?')) return;
    localStorage.removeItem(CONTACT_STORAGE_KEY);
    renderHiddenContactsTable([]);
}

// Refresh hidden contact table whenever Admin Login unlocks edit mode or page loads in edit mode
const _origEnableEditMode = enableEditMode;
enableEditMode = function(showAlert = false) {
    _origEnableEditMode(showAlert);
    if (document.getElementById('hidden-contact-tbody')) {
        syncContactsFromCsvFile();
    }
};

window.addEventListener('DOMContentLoaded', () => {
    if (isEditMode && document.getElementById('hidden-contact-tbody')) {
        syncContactsFromCsvFile();
    }
});

window.addEventListener('DOMContentLoaded', loadSiteChanges);


// ============================================================================
// Single-Click Adjustable Project Workspace, Reports Hub, On-Demand JPG & Google Sheets
// ============================================================================
const PROJECT_REPOS = {"proj1": {"title": "Piezoelectric Energy Harvesting System", "subtitle": "B.Tech Mega Project \u2014 Voltage (V) & Power (mW) Real-Time Telemetry", "folder": "projects/piezoelectric_energy_harvesting", "readmePath": "projects/piezoelectric_energy_harvesting/README.md", "readmeContent": "# Piezoelectric Energy Harvesting System\n\n## Overview\nB.Tech Mega Project featuring real-time voltage and power generation monitoring using discrete rectifier/amplifier hardware (1N4007 full-bridge rectifier, 10uF capacitor, BC547 transistor, 47 kOhm load) interfaced with an Arduino microcontroller and I2C display.\n\n## Folder Structure\n- `README.md` \u2014 Project overview and documentation\n- `source/arduino_telemetry_monitor.ino` \u2014 Arduino sensor & I2C telemetry firmware\n- `source/project1_telemetry_data.csv` \u2014 Captured voltage (V) and power (mW) telemetry dataset\n- `source/convert_to_jpg.py` \u2014 Optional local Python script to export CSV data to JPG\n\n## Links\n- **GitHub Repository:** https://github.com/Krishna2270/piezoelectric-energy-harvesting\n- **Project Data (.CSV) in Google Sheets:** https://docs.google.com/spreadsheets/d/1aTuS8A-Q9uicj9bgPOUQAvgFsQTt4QvoFV2LKqVx_UQ/edit\n- **Visualization Report:** Generated internally on-demand and opened in JPG format from `projects.html` / `reports.html`.\n", "githubUrl": "https://github.com/Krishna2270/piezoelectric-energy-harvesting", "googleSheetUrl": "https://docs.google.com/spreadsheets/d/1aTuS8A-Q9uicj9bgPOUQAvgFsQTt4QvoFV2LKqVx_UQ/edit", "jpgFilename": "telemetry_report.jpg", "chartType": "line", "chartTitle": "Piezoelectric Energy Harvesting \u2014 Voltage (V) & Power (mW)", "sourceFiles": [{"name": "project1_telemetry_data.csv", "path": "projects/piezoelectric_energy_harvesting/source/project1_telemetry_data.csv", "type": "csv", "content": "Timestamp_Sec,Transistor_Stage,Diode_Rectifier,Capacitor_uF,Load_Resistance_kOhm,Voltage_V,Power_mW\n1,BC547,1N4007,10,47,3.19,2.17\n2,BC547,1N4007,10,47,3.54,2.67\n3,BC547,1N4007,10,47,3.81,3.09\n4,BC547,1N4007,10,47,3.97,3.35\n5,BC547,1N4007,10,47,3.99,3.39\n6,BC547,1N4007,10,47,3.89,3.22\n7,BC547,1N4007,10,47,3.67,2.87\n8,BC547,1N4007,10,47,3.35,2.39\n9,BC547,1N4007,10,47,2.97,1.88\n10,BC547,1N4007,10,47,2.57,1.41\n11,BC547,1N4007,10,47,2.2,1.03\n12,BC547,1N4007,10,47,1.89,0.76\n13,BC547,1N4007,10,47,1.69,0.61\n14,BC547,1N4007,10,47,1.6,0.54\n15,BC547,1N4007,10,47,1.65,0.58\n16,BC547,1N4007,10,47,1.82,0.7\n17,BC547,1N4007,10,47,2.11,0.95\n18,BC547,1N4007,10,47,2.46,1.29\n19,BC547,1N4007,10,47,2.86,1.74\n20,BC547,1N4007,10,47,3.25,2.25\n"}, {"name": "arduino_telemetry_monitor.ino", "path": "projects/piezoelectric_energy_harvesting/source/arduino_telemetry_monitor.ino", "type": "code", "content": "// Piezoelectric Energy Harvesting Telemetry Monitor (Arduino + I2C LCD)\n#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\n\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nconst int SENSOR_PIN = A0;\nconst float LOAD_RESISTANCE_KOHM = 47.0;\n\nvoid setup() {\n  Serial.begin(9600);\n  lcd.init();\n  lcd.backlight();\n  Serial.println(\"Timestamp_Sec,Voltage_V,Power_mW\");\n}\n\nvoid loop() {\n  int raw = analogRead(SENSOR_PIN);\n  float voltage = (raw / 1023.0) * 5.0;\n  float power_mw = (voltage * voltage) / LOAD_RESISTANCE_KOHM * 1000.0;\n\n  lcd.setCursor(0, 0);\n  lcd.print(\"Volt: \"); lcd.print(voltage, 2); lcd.print(\" V   \");\n  lcd.setCursor(0, 1);\n  lcd.print(\"Pow : \"); lcd.print(power_mw, 2); lcd.print(\" mW  \");\n\n  Serial.print(millis() / 1000); Serial.print(\",\");\n  Serial.print(voltage, 2); Serial.print(\",\");\n  Serial.println(power_mw, 2);\n  delay(1000);\n}\n"}, {"name": "convert_to_jpg.py", "path": "projects/piezoelectric_energy_harvesting/source/convert_to_jpg.py", "type": "code", "content": "# Internal Source-to-JPG Converter Script\nimport sys\nimport pandas as pd\nimport matplotlib.pyplot as plt\n\ndef convert_csv_to_jpg(csv_path: str, output_jpg: str, title: str):\n    df = pd.read_csv(csv_path)\n    num_cols = df.select_dtypes(include='number').columns.tolist()\n    x_col = df.columns[0]\n    y_col = num_cols[-1] if num_cols else df.columns[-1]\n\n    fig, ax = plt.subplots(figsize=(10, 5), dpi=150)\n    fig.patch.set_facecolor('#000000')\n    ax.set_facecolor('#0b0b0b')\n    ax.plot(df[x_col].astype(str), df[y_col], color='#f9ca24', marker='o', linewidth=2.2)\n    ax.set_title(title, color='#f9ca24', fontsize=13, fontweight='bold')\n    ax.set_xlabel(x_col, color='#ffffff')\n    ax.set_ylabel(y_col, color='#ffffff')\n    ax.tick_params(colors='#e0e0e0')\n    ax.grid(color='#222222', linestyle='--')\n    plt.xticks(rotation=20, ha='right')\n    plt.tight_layout()\n    fig.savefig(output_jpg, format='jpeg', facecolor='#000000', pil_kwargs={'quality': 95})\n    plt.close(fig)\n    print(f\"Converted {csv_path} -> {output_jpg}\")\n\nif __name__ == \"__main__\":\n    if len(sys.argv) < 3:\n        print(\"Usage: python convert_to_jpg.py <input.csv> <output.jpg> [title]\")\n    else:\n        t = sys.argv[3] if len(sys.argv) > 3 else \"Visualization Report\"\n        convert_csv_to_jpg(sys.argv[1], sys.argv[2], t)\n"}]}, "proj2": {"title": "Enterprise Web & CRUD Database Apps", "subtitle": "Oracle DB & MySQL JDBC \u2014 Transaction Execution Latency Audit", "folder": "projects/enterprise_web_crud", "readmePath": "projects/enterprise_web_crud/README.md", "readmeContent": "# Enterprise Web & CRUD Database Apps\n\n## Overview\nFull-stack enterprise web application suite implementing authenticated CRUD operations across Oracle DB and MySQL JDBC backends using Java, JSP, JDBC, and SQL.\n\n## Folder Structure\n- `README.md` \u2014 Project overview and architecture notes\n- `source/CrudAuditManager.java` \u2014 JDBC transaction & execution latency logger\n- `source/project2_crud_audit_data.csv` \u2014 SQL CRUD transaction audit benchmark dataset\n- `source/convert_to_jpg.py` \u2014 Optional local Python script to export CSV logs to JPG\n\n## Links\n- **GitHub Repository:** https://github.com/Krishna2270/enterprise-crud-apps\n- **Project Data (.CSV) in Google Sheets:** https://docs.google.com/spreadsheets/d/1vRKjIqECyMo5McDiTXvp0XHxEOzxGwH0-nRbrH-sUPE/edit\n- **Visualization Report:** Generated internally on-demand and opened in JPG format from `projects.html` / `reports.html`.\n", "githubUrl": "https://github.com/Krishna2270/enterprise-crud-apps", "googleSheetUrl": "https://docs.google.com/spreadsheets/d/1vRKjIqECyMo5McDiTXvp0XHxEOzxGwH0-nRbrH-sUPE/edit", "jpgFilename": "crud_audit_report.jpg", "chartType": "bar", "chartTitle": "Enterprise CRUD Audit \u2014 SQL Execution Time (ms)", "sourceFiles": [{"name": "project2_crud_audit_data.csv", "path": "projects/enterprise_web_crud/source/project2_crud_audit_data.csv", "type": "csv", "content": "Transaction_ID,Database_Engine,Operation_Type,Module,Execution_Time_ms,Status\nTXN-1001,Oracle_DB,SELECT,User_Authentication,10.4,SUCCESS\nTXN-1002,MySQL_JDBC,INSERT,Inventory_Management,17.8,SUCCESS\nTXN-1003,Oracle_DB,UPDATE,Billing_Records,13.9,SUCCESS\nTXN-1004,MySQL_JDBC,SELECT,Monthly_Report_View,11.2,SUCCESS\nTXN-1005,Oracle_DB,DELETE,Session_Cleanup,9.8,SUCCESS\n"}, {"name": "CrudAuditManager.java", "path": "projects/enterprise_web_crud/source/CrudAuditManager.java", "type": "code", "content": "// Enterprise CRUD Audit Manager (Java + JDBC)\nimport java.sql.*;\n\npublic class CrudAuditManager {\n    public static void logTransaction(Connection conn, String txnId, String dbEngine,\n                                      String opType, String module, double execMs) throws SQLException {\n        String sql = \"INSERT INTO crud_audit_log (transaction_id, database_engine, operation_type, module, execution_time_ms, status) \" +\n                     \"VALUES (?, ?, ?, ?, ?, 'SUCCESS')\";\n        try (PreparedStatement ps = conn.prepareStatement(sql)) {\n            ps.setString(1, txnId);\n            ps.setString(2, dbEngine);\n            ps.setString(3, opType);\n            ps.setString(4, module);\n            ps.setDouble(5, execMs);\n            ps.executeUpdate();\n        }\n    }\n}\n"}, {"name": "convert_to_jpg.py", "path": "projects/enterprise_web_crud/source/convert_to_jpg.py", "type": "code", "content": "# Internal Source-to-JPG Converter Script\nimport sys\nimport pandas as pd\nimport matplotlib.pyplot as plt\n\ndef convert_csv_to_jpg(csv_path: str, output_jpg: str, title: str):\n    df = pd.read_csv(csv_path)\n    num_cols = df.select_dtypes(include='number').columns.tolist()\n    x_col = df.columns[0]\n    y_col = num_cols[-1] if num_cols else df.columns[-1]\n\n    fig, ax = plt.subplots(figsize=(10, 5), dpi=150)\n    fig.patch.set_facecolor('#000000')\n    ax.set_facecolor('#0b0b0b')\n    ax.plot(df[x_col].astype(str), df[y_col], color='#f9ca24', marker='o', linewidth=2.2)\n    ax.set_title(title, color='#f9ca24', fontsize=13, fontweight='bold')\n    ax.set_xlabel(x_col, color='#ffffff')\n    ax.set_ylabel(y_col, color='#ffffff')\n    ax.tick_params(colors='#e0e0e0')\n    ax.grid(color='#222222', linestyle='--')\n    plt.xticks(rotation=20, ha='right')\n    plt.tight_layout()\n    fig.savefig(output_jpg, format='jpeg', facecolor='#000000', pil_kwargs={'quality': 95})\n    plt.close(fig)\n    print(f\"Converted {csv_path} -> {output_jpg}\")\n\nif __name__ == \"__main__\":\n    if len(sys.argv) < 3:\n        print(\"Usage: python convert_to_jpg.py <input.csv> <output.jpg> [title]\")\n    else:\n        t = sys.argv[3] if len(sys.argv) > 3 else \"Visualization Report\"\n        convert_csv_to_jpg(sys.argv[1], sys.argv[2], t)\n"}]}, "proj3": {"title": "100 Days of Python Projects", "subtitle": "Automated Python ETL Pipeline \u2014 Efficiency & Time Savings Benchmark", "folder": "projects/python_analytics_100days", "readmePath": "projects/python_analytics_100days/README.md", "readmeContent": "# 100 Days of Python Projects \u2014 Data Analytics Pipeline\n\n## Overview\nAutomated Python data ingestion, null-value imputation, SQL aggregation, and visualization export pipeline demonstrating over 90% time efficiency gains compared to manual workflows.\n\n## Folder Structure\n- `README.md` \u2014 Project overview and pipeline metrics\n- `source/analytics_pipeline.py` \u2014 Automated ETL and reporting pipeline in Python\n- `source/project3_python_analytics_data.csv` \u2014 Stage-wise pipeline benchmark dataset\n- `source/convert_to_jpg.py` \u2014 Optional local Python script to export pipeline CSV metrics to JPG\n\n## Links\n- **GitHub Repository:** https://github.com/Krishna2270/100-days-of-python-analytics\n- **Project Data (.CSV) in Google Sheets:** https://docs.google.com/spreadsheets/d/1ML8rUF3ye6KzPm5OvHp1rzhklHQ0mOj8--gPgAWvGDk/edit\n- **Visualization Report:** Generated internally on-demand and opened in JPG format from `projects.html` / `reports.html`.\n", "githubUrl": "https://github.com/Krishna2270/100-days-of-python-analytics", "googleSheetUrl": "https://docs.google.com/spreadsheets/d/1ML8rUF3ye6KzPm5OvHp1rzhklHQ0mOj8--gPgAWvGDk/edit", "jpgFilename": "analytics_pipeline_report.jpg", "chartType": "grouped_bar", "chartTitle": "100 Days of Python \u2014 Manual vs Python Automation Time (Min)", "sourceFiles": [{"name": "project3_python_analytics_data.csv", "path": "projects/python_analytics_100days/source/project3_python_analytics_data.csv", "type": "csv", "content": "Pipeline_Stage,Records_Processed,Nulls_Cleaned,Manual_Time_Min,Python_Time_Min,Efficiency_Gain_Pct\nCSV_Ingestion,15000,420,45,4,91.1\nData_Imputation,15000,380,60,6,90.0\nSQL_Aggregation,14620,0,50,5,90.0\nChart_Export_JPG,14620,0,35,3,91.4\n"}, {"name": "analytics_pipeline.py", "path": "projects/python_analytics_100days/source/analytics_pipeline.py", "type": "code", "content": "# 100 Days of Python - Automated Analytics Pipeline\nimport pandas as pd\n\ndef run_pipeline(csv_path: str):\n    df = pd.read_csv(csv_path)\n    avg_gain = df['Efficiency_Gain_Pct'].mean()\n    total_cleaned = df['Nulls_Cleaned'].sum()\n    print(f\"Total Nulls Cleaned: {total_cleaned}\")\n    print(f\"Average Efficiency Gain: {avg_gain:.2f}%\")\n    return df\n\nif __name__ == \"__main__\":\n    run_pipeline(\"project3_python_analytics_data.csv\")\n"}, {"name": "convert_to_jpg.py", "path": "projects/python_analytics_100days/source/convert_to_jpg.py", "type": "code", "content": "# Internal Source-to-JPG Converter Script\nimport sys\nimport pandas as pd\nimport matplotlib.pyplot as plt\n\ndef convert_csv_to_jpg(csv_path: str, output_jpg: str, title: str):\n    df = pd.read_csv(csv_path)\n    num_cols = df.select_dtypes(include='number').columns.tolist()\n    x_col = df.columns[0]\n    y_col = num_cols[-1] if num_cols else df.columns[-1]\n\n    fig, ax = plt.subplots(figsize=(10, 5), dpi=150)\n    fig.patch.set_facecolor('#000000')\n    ax.set_facecolor('#0b0b0b')\n    ax.plot(df[x_col].astype(str), df[y_col], color='#f9ca24', marker='o', linewidth=2.2)\n    ax.set_title(title, color='#f9ca24', fontsize=13, fontweight='bold')\n    ax.set_xlabel(x_col, color='#ffffff')\n    ax.set_ylabel(y_col, color='#ffffff')\n    ax.tick_params(colors='#e0e0e0')\n    ax.grid(color='#222222', linestyle='--')\n    plt.xticks(rotation=20, ha='right')\n    plt.tight_layout()\n    fig.savefig(output_jpg, format='jpeg', facecolor='#000000', pil_kwargs={'quality': 95})\n    plt.close(fig)\n    print(f\"Converted {csv_path} -> {output_jpg}\")\n\nif __name__ == \"__main__\":\n    if len(sys.argv) < 3:\n        print(\"Usage: python convert_to_jpg.py <input.csv> <output.jpg> [title]\")\n    else:\n        t = sys.argv[3] if len(sys.argv) > 3 else \"Visualization Report\"\n        convert_csv_to_jpg(sys.argv[1], sys.argv[2], t)\n"}]}};
const GENERATED_JPG_CACHE = {};

function escapeHtmlText(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escapeHtmlAttribute(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function sanitizeResourceUrl(value, fallback) {
    try {
        const url = new URL(String(value || ''), document.baseURI);
        if (url.protocol === 'http:' || url.protocol === 'https:' ||
            (url.protocol === 'file:' && document.baseURI.startsWith('file:'))) {
            return url.href;
        }
    } catch (_) {}
    return fallback;
}

function buildProjectWorkspace(projId) {
    const proj = PROJECT_REPOS[projId];
    const container = document.getElementById('workspace-' + projId);
    if (!proj || !container || container.dataset.built === 'true') return;

    const safeProjId = escapeHtmlAttribute(projId);
    const safeFolder = escapeHtmlText(proj.folder);
    const safeReadmePath = escapeHtmlAttribute(proj.readmePath);
    const safeReadmeContent = escapeHtmlText(proj.readmeContent);
    const safeGoogleSheetUrl = escapeHtmlAttribute(proj.googleSheetUrl);
    const safeGithubUrl = escapeHtmlAttribute(proj.githubUrl);
    const safeGithubText = escapeHtmlText(proj.githubUrl);

    const sourceTabsHtml = proj.sourceFiles.map((f, idx) =>
        `<button class="source-tab ${idx === 0 ? 'active' : ''}" onclick="selectSourceFile('${safeProjId}', ${idx}, this)">
            <i class="fas ${f.type === 'csv' ? 'fa-table' : 'fa-file-code'}"></i> ${escapeHtmlText(f.name)}
        </button>`
    ).join('');

    const firstFile = proj.sourceFiles[0];
    const safeFirstFilePath = escapeHtmlAttribute(firstFile.path);
    const safeFirstFileName = escapeHtmlAttribute(firstFile.name);

    container.innerHTML = `
        <div class="adjust-toolbar">
            <span><i class="fas fa-sliders-h" style="color:var(--yellow)"></i> Adjustable Files Workspace — <strong>${safeFolder}/</strong></span>
            <div class="adjust-controls">
                <button class="adjust-btn active" onclick="setWorkspaceLayout('${safeProjId}', 'grid', this)"><i class="fas fa-th-large"></i> Grid View</button>
                <button class="adjust-btn" onclick="setWorkspaceLayout('${safeProjId}', 'stacked', this)"><i class="fas fa-bars"></i> Full Width</button>
                <a href="reports.html?project=${safeProjId}" class="adjust-btn" style="text-decoration:none;"><i class="fas fa-chart-bar"></i> Reports Hub</a>
                <button class="adjust-btn" onclick="toggleProjectFolder('${safeProjId}', event)"><i class="fas fa-compress-alt"></i> Collapse</button>
            </div>
        </div>

        <div class="adjustable-grid" id="grid-${safeProjId}">
            <!-- 1. README File -->
            <div class="file-block">
                <h4>
                    <span><i class="fas fa-book"></i> 1. README File</span>
                    <a href="${safeReadmePath}" target="_blank" class="adjust-btn" style="text-decoration:none;"><i class="fas fa-external-link-alt"></i> Open README.md</a>
                </h4>
                <div class="code-viewer">${safeReadmeContent}</div>
            </div>

            <!-- 2. Source Files -->
            <div class="file-block">
                <h4>
                    <span><i class="fas fa-code"></i> 2. Source Files</span>
                    <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
                        <a href="${safeGoogleSheetUrl}" target="_blank" class="adjust-btn active" style="text-decoration:none;">
                            <i class="fas fa-table"></i> Open .CSV in Google Sheets
                        </a>
                        <a id="src-download-${safeProjId}" href="${safeFirstFilePath}" download="${safeFirstFileName}" class="adjust-btn" style="text-decoration:none;">
                            <i class="fas fa-download"></i> Download
                        </a>
                    </div>
                </h4>
                <div class="source-tabs">${sourceTabsHtml}</div>
                <div class="code-viewer" id="src-viewer-${safeProjId}">${escapeHtmlText(firstFile.content)}</div>
            </div>

            <!-- 3. GitHub Link Address -->
            <div class="file-block" style="min-height: 12rem;">
                <h4>
                    <span><i class="fab fa-github"></i> 3. GitHub Link Address</span>
                </h4>
                <div class="github-box">
                    <a href="${safeGithubUrl}" target="_blank" class="gh-url" id="gh-link-${safeProjId}">${safeGithubText}</a>
                    <div style="display:flex; gap:0.8rem; flex-wrap:wrap;">
                        <a href="${safeGithubUrl}" target="_blank" class="adjust-btn active" style="text-decoration:none;"><i class="fab fa-github"></i> Open Repo</a>
                        <button class="adjust-btn" onclick="copyGithubUrl('${safeGithubUrl}', this)"><i class="fas fa-copy"></i> Copy Link</button>
                    </div>
                </div>
            </div>

            <!-- 4. Visualization Report (Open in JPG) & Project Data (.CSV in Google Sheets) -->
            <div class="file-block" style="min-height: 14rem;">
                <h4>
                    <span><i class="fas fa-chart-area"></i> 4. Visualization &amp; Data Reports</span>
                    <span style="font-size:1.15rem; color:#aaa;">No static .JPG in folder</span>
                </h4>
                <p style="font-size:1.3rem; color:#ccc; margin-bottom:1.2rem;">
                    Visualization reports are generated on-demand from the project&rsquo;s CSV source and opened directly in <strong>.JPG</strong> format, while raw <strong>.CSV</strong> data opens in <strong>Google Sheets</strong>.
                </p>
                <div class="viz-actions">
                    <button class="adjust-btn active" onclick="openVisualizationReportInJpg('${safeProjId}', false)">
                        <i class="fas fa-file-image"></i> View Visualization Report (Open in JPG)
                    </button>
                    <button class="adjust-btn" onclick="openVisualizationReportInJpg('${safeProjId}', true)">
                        <i class="fas fa-external-link-alt"></i> Open JPG in New Tab
                    </button>
                    <a href="${safeGoogleSheetUrl}" target="_blank" class="adjust-btn active" style="text-decoration:none;">
                        <i class="fas fa-file-excel"></i> Open Project Data (.CSV) in Google Sheets
                    </a>
                    <a href="reports.html?project=${safeProjId}" class="adjust-btn" style="text-decoration:none;">
                        <i class="fas fa-chart-bar"></i> Open in Reports Page
                    </a>
                </div>
                <div class="convert-status" id="status-${safeProjId}"></div>
            </div>
        </div>
    `;
    container.dataset.built = 'true';
}

function toggleProjectFolder(projId, event) {
    if (document.body.classList.contains('edit-mode')) return;
    if (event) event.stopPropagation();

    const card = document.querySelector(`.project-folder-card[data-project-id="${projId}"]`);
    if (!card) return;

    buildProjectWorkspace(projId);
    const isOpening = !card.classList.contains('active-folder');

    document.querySelectorAll('.project-folder-card.active-folder').forEach(c => {
        if (c !== card) {
            c.classList.remove('active-folder');
            const h = c.querySelector('.hint-text');
            if (h) h.textContent = 'Single-click to open adjustable files, JPG report & Google Sheet';
        }
    });

    card.classList.toggle('active-folder', isOpening);
    const hint = card.querySelector('.hint-text');
    if (hint) {
        hint.textContent = isOpening
            ? 'Workspace open (click Collapse or header to minimize)'
            : 'Single-click to open adjustable files, JPG report & Google Sheet';
    }
}

function setWorkspaceLayout(projId, mode, btn) {
    const grid = document.getElementById('grid-' + projId);
    if (!grid) return;
    grid.classList.toggle('stacked', mode === 'stacked');
    const controls = btn.parentElement.querySelectorAll('.adjust-btn');
    controls.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function selectSourceFile(projId, fileIdx, tabBtn) {
    const proj = PROJECT_REPOS[projId];
    const file = proj.sourceFiles[fileIdx];
    const viewer = document.getElementById('src-viewer-' + projId);
    if (viewer) viewer.textContent = file.content;

    const dl = document.getElementById('src-download-' + projId);
    if (dl) {
        dl.href = file.path;
        dl.download = file.name;
    }

    tabBtn.parentElement.querySelectorAll('.source-tab').forEach(t => t.classList.remove('active'));
    tabBtn.classList.add('active');
}

function copyGithubUrl(url, btn) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
            const orig = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => (btn.innerHTML = orig), 1500);
        });
    }
}

function parseCsvText(csvText) {
    const lines = csvText.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length < 2) return { headers: [], rows: [] };
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = lines.slice(1).map(line => line.split(',').map(v => v.trim()));
    return { headers, rows };
}

function renderCsvToJpgDataUrl(csvText, title, chartType) {
    const { headers, rows } = parseCsvText(csvText);
    if (!rows.length) return null;

    let canvas = document.getElementById('internal-jpg-canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'internal-jpg-canvas';
        canvas.width = 1100;
        canvas.height = 540;
        canvas.style.display = 'none';
        document.body.appendChild(canvas);
    }

    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const numericIndices = [];
    for (let c = 1; c < headers.length; c++) {
        if (rows.every(r => !isNaN(parseFloat(r[c])))) numericIndices.push(c);
    }
    const yIdx1 = numericIndices[numericIndices.length - 1] || 1;
    const yIdx2 = numericIndices.length >= 2 ? numericIndices[numericIndices.length - 2] : null;

    // Pure black background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const pad = { top: 80, right: 60, bottom: 95, left: 85 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    ctx.fillStyle = '#0b0b0b';
    ctx.fillRect(pad.left, pad.top, plotW, plotH);
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad.left, pad.top, plotW, plotH);

    ctx.fillStyle = '#f9ca24';
    ctx.font = 'bold 24px Nunito, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title || 'Visualization Report', W / 2, 42);

    const vals1 = rows.map(r => parseFloat(r[yIdx1]) || 0);
    const vals2 = yIdx2 !== null && chartType !== 'bar' ? rows.map(r => parseFloat(r[yIdx2]) || 0) : null;
    const allVals = vals2 ? vals1.concat(vals2) : vals1;
    const maxVal = Math.max(...allVals) * 1.15 || 10;

    ctx.font = '14px Arial, sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const y = pad.top + plotH - (i / 5) * plotH;
        const val = (maxVal * i / 5).toFixed(1);
        ctx.strokeStyle = '#222222';
        ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + plotW, y); ctx.stroke();
        ctx.fillStyle = '#cccccc';
        ctx.fillText(val, pad.left - 12, y + 5);
    }

    const n = rows.length;
    if (chartType === 'line') {
        const drawLine = (vals, color) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            vals.forEach((v, idx) => {
                const x = pad.left + (idx / Math.max(n - 1, 1)) * plotW;
                const y = pad.top + plotH - (v / maxVal) * plotH;
                if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            });
            ctx.stroke();
            ctx.fillStyle = color;
            vals.forEach((v, idx) => {
                const x = pad.left + (idx / Math.max(n - 1, 1)) * plotW;
                const y = pad.top + plotH - (v / maxVal) * plotH;
                ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
            });
        };
        drawLine(vals1, '#00d2d3');
        if (vals2) drawLine(vals2, '#f9ca24');
    } else {
        const slotW = plotW / n;
        const barW = vals2 ? slotW * 0.34 : slotW * 0.52;
        rows.forEach((r, idx) => {
            const cx = pad.left + slotW * idx + slotW / 2;
            const h1 = (vals1[idx] / maxVal) * plotH;
            ctx.fillStyle = '#f9ca24';
            const x1 = vals2 ? cx - barW - 3 : cx - barW / 2;
            ctx.fillRect(x1, pad.top + plotH - h1, barW, h1);

            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.font = 'bold 13px Arial';
            ctx.fillText(vals1[idx], x1 + barW / 2, pad.top + plotH - h1 - 8);

            if (vals2) {
                const h2 = (vals2[idx] / maxVal) * plotH;
                ctx.fillStyle = '#00d2d3';
                const x2 = cx + 3;
                ctx.fillRect(x2, pad.top + plotH - h2, barW, h2);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(vals2[idx], x2 + barW / 2, pad.top + plotH - h2 - 8);
            }
        });
    }

    ctx.fillStyle = '#dddddd';
    ctx.font = '13px Arial';
    ctx.textAlign = 'center';
    const step = Math.ceil(n / 10);
    rows.forEach((r, idx) => {
        if (idx % step !== 0 && idx !== n - 1) return;
        const x = chartType === 'line'
            ? pad.left + (idx / Math.max(n - 1, 1)) * plotW
            : pad.left + (plotW / n) * idx + (plotW / n) / 2;
        ctx.fillText(String(r[0]).slice(0, 16), x, pad.top + plotH + 26);
    });

    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f9ca24';
    ctx.fillText('■ ' + (vals2 ? headers[yIdx2] : headers[yIdx1]), pad.left, H - 22);
    if (vals2) {
        ctx.fillStyle = '#00d2d3';
        ctx.fillText('■ ' + headers[yIdx1], pad.left + 230, H - 22);
    }
    ctx.fillStyle = '#888888';
    ctx.textAlign = 'right';
    ctx.font = '12px Arial';
    ctx.fillText('Generated internally from CSV source -> JPG', W - pad.right, H - 22);

    return { dataUrl: canvas.toDataURL('image/jpeg', 0.95), recordCount: rows.length };
}

function dataUrlToBlobUrl(dataUrl) {
    const parts = dataUrl.split(',');
    const mime = parts[0].match(/:(.*?);/)[1];
    const binStr = atob(parts[1]);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
}

function getOrGenerateProjectJpg(projId, customCsvText) {
    const proj = PROJECT_REPOS[projId];
    if (!proj) return null;
    if (!customCsvText && GENERATED_JPG_CACHE[projId]) {
        return GENERATED_JPG_CACHE[projId];
    }
    const csvSource = customCsvText || proj.sourceFiles.find(f => f.type === 'csv').content;
    const result = renderCsvToJpgDataUrl(csvSource, proj.chartTitle, proj.chartType);
    if (result && !customCsvText) {
        GENERATED_JPG_CACHE[projId] = result;
    }
    return result;
}

// Generates JPG on-the-fly from CSV source and opens in Lightbox or directly as a .JPG tab
function openVisualizationReportInJpg(projId, openInNewTab) {
    const proj = PROJECT_REPOS[projId];
    const res = getOrGenerateProjectJpg(projId);
    if (!proj || !res) return;

    if (openInNewTab) {
        const blobUrl = dataUrlToBlobUrl(res.dataUrl);
        window.open(blobUrl, '_blank');
        return;
    }

    const lb = document.getElementById('jpg-lightbox');
    if (!lb) {
        const blobUrl = dataUrlToBlobUrl(res.dataUrl);
        window.open(blobUrl, '_blank');
        return;
    }

    document.getElementById('jpg-lightbox-title').textContent = proj.title + ' — Visualization Report (.JPG)';
    document.getElementById('jpg-lightbox-img').src = res.dataUrl;

    const dl = document.getElementById('jpg-lightbox-download');
    if (dl) {
        dl.href = res.dataUrl;
        dl.download = proj.jpgFilename;
    }

    const newTabBtn = document.getElementById('jpg-lightbox-newtab');
    if (newTabBtn) {
        newTabBtn.onclick = () => window.open(dataUrlToBlobUrl(res.dataUrl), '_blank');
    }

    const sheetBtn = document.getElementById('jpg-lightbox-sheet');
    if (sheetBtn) {
        sheetBtn.href = proj.googleSheetUrl;
    }

    lb.classList.add('open');
}

function convertSourceToJpg(projId, silent, customCsvText) {
    const proj = PROJECT_REPOS[projId];
    if (!proj) return;
    const result = getOrGenerateProjectJpg(projId, customCsvText);
    if (!result) return;

    const imgEl = document.getElementById('viz-img-' + projId);
    const dlEl = document.getElementById('viz-download-' + projId);
    if (imgEl) imgEl.src = result.dataUrl;
    if (dlEl) dlEl.href = result.dataUrl;

    const statusEl = document.getElementById('status-' + projId);
    if (statusEl && !silent) {
        statusEl.textContent = '✓ Rendered internally from CSV source to .JPG (' + result.recordCount + ' records).';
    }
}

function handleCustomCsvUpload(projId, inputEl) {
    const file = inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        convertSourceToJpg(projId, false, e.target.result);
    };
    reader.readAsText(file);
}

function handleStandaloneCsvToJpg(inputEl) {
    const file = inputEl.files[0];
    if (!file) return;
    const chartType = (document.getElementById('custom-chart-type') || { value: 'bar' }).value;
    const reader = new FileReader();
    reader.onload = (e) => {
        const title = file.name.replace(/\.csv$/i, '') + ' — Visualization Report';
        const res = renderCsvToJpgDataUrl(e.target.result, title, chartType);
        if (!res) return;
        const preview = document.getElementById('custom-jpg-preview');
        const wrap = document.getElementById('custom-jpg-wrap');
        const dl = document.getElementById('custom-jpg-download');
        const st = document.getElementById('custom-jpg-status');
        if (preview) preview.src = res.dataUrl;
        if (wrap) wrap.style.display = 'block';
        if (dl) {
            dl.href = res.dataUrl;
            dl.download = file.name.replace(/\.csv$/i, '') + '_report.jpg';
        }
        if (st) st.textContent = '✓ Converted ' + file.name + ' (' + res.recordCount + ' rows) internally to JPG.';
    };
    reader.readAsText(file);
}

function openJpgLightbox(projId) {
    openVisualizationReportInJpg(projId, false);
}

function closeJpgLightbox() {
    const lb = document.getElementById('jpg-lightbox');
    if (lb) lb.classList.remove('open');
}

// Initialize reports.html gallery (renders JPG internally from CSV + links directly to Google Sheets)
function renderReportsGallery(filterId) {
    const grid = document.getElementById('reports-gallery-grid');
    if (!grid) return;

    const keys = Object.keys(PROJECT_REPOS).filter(k => !filterId || filterId === 'all' || k === filterId);
    grid.innerHTML = keys.map(projId => {
        const proj = PROJECT_REPOS[projId];
        const csvFile = proj.sourceFiles.find(f => f.type === 'csv');
        const generated = getOrGenerateProjectJpg(projId);
        const imgSrc = generated ? generated.dataUrl : '';
        return `
            <div class="report-card ${filterId === projId ? 'highlighted-report' : ''}" id="report-card-${projId}">
                <div class="report-card-header">
                    <div>
                        <h3>${proj.title}</h3>
                        <p>${proj.subtitle}</p>
                    </div>
                    <span class="folder-badge"><i class="fas fa-file-image"></i> ${proj.jpgFilename}</span>
                </div>

                <div class="viz-preview-wrap">
                    <img id="viz-img-${projId}" src="${imgSrc}" alt="${proj.title} JPG Report"
                         onclick="openVisualizationReportInJpg('${projId}', false)">
                </div>

                <div class="viz-actions">
                    <button class="adjust-btn active" onclick="openVisualizationReportInJpg('${projId}', true)">
                        <i class="fas fa-external-link-alt"></i> Open in JPG
                    </button>
                    <a href="${proj.googleSheetUrl}" target="_blank" class="adjust-btn active" style="text-decoration:none;">
                        <i class="fas fa-table"></i> Open .CSV in Google Sheets
                    </a>
                    <a id="viz-download-${projId}" href="${imgSrc}" download="${proj.jpgFilename}" class="adjust-btn" style="text-decoration:none;">
                        <i class="fas fa-download"></i> Download JPG
                    </a>
                    <a href="${csvFile.path}" download="${csvFile.name}" class="adjust-btn" style="text-decoration:none;">
                        <i class="fas fa-file-csv"></i> Local CSV
                    </a>
                    <a href="projects.html?open=${projId}" class="adjust-btn" style="text-decoration:none;">
                        <i class="fas fa-folder-open"></i> Project Folder
                    </a>
                </div>
                <div class="convert-status" id="status-${projId}"></div>
            </div>
        `;
    }).join('');
}

function filterReports(filterId, btn) {
    document.querySelectorAll('.reports-filter-bar .adjust-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderReportsGallery(filterId);
}

window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);

    const openProj = params.get('open');
    if (openProj && document.querySelector(`.project-folder-card[data-project-id="${openProj}"]`)) {
        toggleProjectFolder(openProj);
    }

    if (document.getElementById('reports-gallery-grid')) {
        const targetProj = params.get('project') || 'all';
        const filterBtn = document.querySelector(`.reports-filter-bar .adjust-btn[data-filter="${targetProj}"]`);
        filterReports(targetProj, filterBtn);
    }
});
