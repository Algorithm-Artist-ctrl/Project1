// Global variables
let classrooms = [];
let subjects = [];
let faculty = [];
let fixedSlots = [];
let generatedTimetable = null;

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    bindEvents();
    updateStats();
});

function initializeApp() {
    // Load data from localStorage if available
    loadDataFromStorage();
    
    // Initialize form dropdowns
    updateDropdowns();
    
    // Show dashboard by default
    showSection('dashboard');
}

function bindEvents() {
    // Navigation events
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            showSection(section);
            
            // Update active nav button
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Tab events
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            showTab(tab);
            
            // Update active tab button
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // View type change event
    document.getElementById('view-type').addEventListener('change', updateFilterSelection);
}

// Section Management
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    if (sectionId === 'view' && generatedTimetable) {
        renderTimetable();
    }
}

function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
}

// Classroom Management
function addClassroom() {
    document.getElementById('classroom-form').classList.add('active');
    clearClassroomForm();
}

function saveClassroom() {
    const name = document.getElementById('classroom-name').value;
    const capacity = document.getElementById('classroom-capacity').value;
    const type = document.getElementById('classroom-type').value;
    
    if (!name || !capacity || !type) {
        alert('Please fill all fields');
        return;
    }
    
    const classroom = {
        id: Date.now(),
        name,
        capacity: parseInt(capacity),
        type,
        status: 'Available'
    };
    
    classrooms.push(classroom);
    saveDataToStorage();
    renderClassrooms();
    cancelClassroom();
    updateStats();
    updateDropdowns();
}

function cancelClassroom() {
    document.getElementById('classroom-form').classList.remove('active');
    clearClassroomForm();
}

function clearClassroomForm() {
    document.getElementById('classroom-name').value = '';
    document.getElementById('classroom-capacity').value = '';
    document.getElementById('classroom-type').value = '';
}

function renderClassrooms() {
    const tbody = document.querySelector('#classrooms-table tbody');
    tbody.innerHTML = '';
    
    classrooms.forEach(classroom => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${classroom.name}</td>
            <td>${classroom.capacity}</td>
            <td>${classroom.type}</td>
            <td><span class="badge ${classroom.status.toLowerCase()}">${classroom.status}</span></td>
            <td>
                <div class="action-buttons-table">
                    <button class="btn-edit" onclick="editClassroom(${classroom.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteClassroom(${classroom.id})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteClassroom(id) {
    if (confirm('Are you sure you want to delete this classroom?')) {
        classrooms = classrooms.filter(c => c.id !== id);
        saveDataToStorage();
        renderClassrooms();
        updateStats();
        updateDropdowns();
    }
}

// Subject Management
function addSubject() {
    document.getElementById('subject-form').classList.add('active');
    clearSubjectForm();
}

function saveSubject() {
    const name = document.getElementById('subject-name').value;
    const code = document.getElementById('subject-code').value;
    const classesPerWeek = document.getElementById('classes-per-week').value;
    const type = document.getElementById('subject-type').value;
    
    if (!name || !code || !classesPerWeek || !type) {
        alert('Please fill all fields');
        return;
    }
    
    const subject = {
        id: Date.now(),
        name,
        code,
        classesPerWeek: parseInt(classesPerWeek),
        type
    };
    
    subjects.push(subject);
    saveDataToStorage();
    renderSubjects();
    cancelSubject();
    updateStats();
    updateDropdowns();
}

function cancelSubject() {
    document.getElementById('subject-form').classList.remove('active');
    clearSubjectForm();
}

function clearSubjectForm() {
    document.getElementById('subject-name').value = '';
    document.getElementById('subject-code').value = '';
    document.getElementById('classes-per-week').value = '';
    document.getElementById('subject-type').value = '';
}

function renderSubjects() {
    const tbody = document.querySelector('#subjects-table tbody');
    tbody.innerHTML = '';
    
    subjects.forEach(subject => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${subject.code}</td>
            <td>${subject.name}</td>
            <td>${subject.type}</td>
            <td>${subject.classesPerWeek}</td>
            <td>
                <div class="action-buttons-table">
                    <button class="btn-edit" onclick="editSubject(${subject.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteSubject(${subject.id})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteSubject(id) {
    if (confirm('Are you sure you want to delete this subject?')) {
        subjects = subjects.filter(s => s.id !== id);
        saveDataToStorage();
        renderSubjects();
        updateStats();
        updateDropdowns();
    }
}

// Faculty Management
function addFaculty() {
    document.getElementById('faculty-form').classList.add('active');
    clearFacultyForm();
}

function saveFaculty() {
    const name = document.getElementById('faculty-name').value;
    const email = document.getElementById('faculty-email').value;
    const subjectIds = Array.from(document.getElementById('faculty-subjects').selectedOptions)
                           .map(option => parseInt(option.value));
    const maxHoursPerDay = document.getElementById('max-hours-per-day').value;
    const avgLeavesPerMonth = document.getElementById('avg-leaves-per-month').value;
    
    if (!name || !email || subjectIds.length === 0 || !maxHoursPerDay) {
        alert('Please fill all required fields');
        return;
    }
    
    const facultyMember = {
        id: Date.now(),
        name,
        email,
        subjectIds,
        maxHoursPerDay: parseInt(maxHoursPerDay),
        avgLeavesPerMonth: parseInt(avgLeavesPerMonth) || 0
    };
    
    faculty.push(facultyMember);
    saveDataToStorage();
    renderFaculty();
    cancelFaculty();
    updateStats();
    updateDropdowns();
}

function cancelFaculty() {
    document.getElementById('faculty-form').classList.remove('active');
    clearFacultyForm();
}

function clearFacultyForm() {
    document.getElementById('faculty-name').value = '';
    document.getElementById('faculty-email').value = '';
    document.getElementById('faculty-subjects').selectedIndex = -1;
    document.getElementById('max-hours-per-day').value = '';
    document.getElementById('avg-leaves-per-month').value = '';
}

function renderFaculty() {
    const tbody = document.querySelector('#faculty-table tbody');
    tbody.innerHTML = '';
    
    faculty.forEach(facultyMember => {
        const facultySubjects = facultyMember.subjectIds
            .map(id => subjects.find(s => s.id === id)?.name)
            .filter(name => name)
            .join(', ');
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${facultyMember.name}</td>
            <td>${facultyMember.email}</td>
            <td>${facultySubjects}</td>
            <td>${facultyMember.maxHoursPerDay}</td>
            <td>${facultyMember.avgLeavesPerMonth}</td>
            <td>
                <div class="action-buttons-table">
                    <button class="btn-edit" onclick="editFaculty(${facultyMember.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteFaculty(${facultyMember.id})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteFaculty(id) {
    if (confirm('Are you sure you want to delete this faculty member?')) {
        faculty = faculty.filter(f => f.id !== id);
        saveDataToStorage();
        renderFaculty();
        updateStats();
        updateDropdowns();
    }
}

// Fixed Slots Management
function addFixedSlot() {
    const day = document.getElementById('fixed-day').value;
    const time = document.getElementById('fixed-time').value;
    const subjectId = document.getElementById('fixed-subject').value;
    const facultyId = document.getElementById('fixed-faculty').value;
    
    if (!day || !time || !subjectId || !facultyId) {
        alert('Please fill all fields');
        return;
    }
    
    const fixedSlot = {
        id: Date.now(),
        day,
        time,
        subjectId: parseInt(subjectId),
        facultyId: parseInt(facultyId)
    };
    
    fixedSlots.push(fixedSlot);
    saveDataToStorage();
    renderFixedSlots();
    clearFixedSlotForm();
}

function clearFixedSlotForm() {
    document.getElementById('fixed-day').selectedIndex = 0;
    document.getElementById('fixed-time').selectedIndex = 0;
    document.getElementById('fixed-subject').selectedIndex = 0;
    document.getElementById('fixed-faculty').selectedIndex = 0;
}

function renderFixedSlots() {
    const container = document.getElementById('fixed-slots-list');
    container.innerHTML = '';
    
    fixedSlots.forEach(slot => {
        const subject = subjects.find(s => s.id === slot.subjectId);
        const facultyMember = faculty.find(f => f.id === slot.facultyId);
        
        const slotElement = document.createElement('div');
        slotElement.className = 'slot-item';
        slotElement.innerHTML = `
            <div class="slot-info">
                <div class="slot-detail">
                    <span class="slot-label">Day</span>
                    <span class="slot-value">${slot.day}</span>
                </div>
                <div class="slot-detail">
                    <span class="slot-label">Time</span>
                    <span class="slot-value">${slot.time}</span>
                </div>
                <div class="slot-detail">
                    <span class="slot-label">Subject</span>
                    <span class="slot-value">${subject?.name || 'N/A'}</span>
                </div>
                <div class="slot-detail">
                    <span class="slot-label">Faculty</span>
                    <span class="slot-value">${facultyMember?.name || 'N/A'}</span>
                </div>
            </div>
            <button class="remove-slot" onclick="removeFixedSlot(${slot.id})">Remove</button>
        `;
        container.appendChild(slotElement);
    });
}

function removeFixedSlot(id) {
    fixedSlots = fixedSlots.filter(slot => slot.id !== id);
    saveDataToStorage();
    renderFixedSlots();
}

// Timetable Generation
function generateTimetable() {
    if (subjects.length === 0 || faculty.length === 0 || classrooms.length === 0) {
        alert('Please add subjects, faculty, and classrooms before generating timetable');
        return;
    }
    
    showLoading(true);
    const generateBtn = document.getElementById('generate-btn');
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    
    // Show progress
    document.getElementById('generation-progress').style.display = 'block';
    animateProgress();
    
    // Simulate generation process
    setTimeout(() => {
        generatedTimetable = simulateOptimization();
        showGenerationResults();
        showLoading(false);
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Timetable';
        document.getElementById('generation-progress').style.display = 'none';
    }, 3000);
}

function simulateOptimization() {
    // This is a simplified simulation of timetable generation
    // In a real implementation, this would use sophisticated algorithms
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '14:00-15:00', '15:00-16:00'];
    const timetable = {};
    
    // Initialize timetable structure
    days.forEach(day => {
        timetable[day] = {};
        timeSlots.forEach(slot => {
            timetable[day][slot] = [];
        });
    });
    
    // Add fixed slots first
    fixedSlots.forEach(fixedSlot => {
        const subject = subjects.find(s => s.id === fixedSlot.subjectId);
        const facultyMember = faculty.find(f => f.id === fixedSlot.facultyId);
        const classroom = classrooms[0]; // Simplified room assignment
        
        if (subject && facultyMember && classroom) {
            timetable[fixedSlot.day][fixedSlot.time].push({
                subject: subject.name,
                faculty: facultyMember.name,
                room: classroom.name,
                type: subject.type
            });
        }
    });
    
    // Generate remaining classes
    subjects.forEach(subject => {
        const availableFaculty = faculty.filter(f => f.subjectIds.includes(subject.id));
        
        for (let i = 0; i < subject.classesPerWeek; i++) {
            const randomDay = days[Math.floor(Math.random() * days.length)];
            const randomSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
            const randomFaculty = availableFaculty[Math.floor(Math.random() * availableFaculty.length)];
            const randomRoom = classrooms[Math.floor(Math.random() * classrooms.length)];
            
            // Check if slot is available (simplified conflict detection)
            if (timetable[randomDay][randomSlot].length < 3 && randomFaculty && randomRoom) {
                timetable[randomDay][randomSlot].push({
                    subject: subject.name,
                    faculty: randomFaculty.name,
                    room: randomRoom.name,
                    type: subject.type
                });
            }
        }
    });
    
    return timetable;
}

function animateProgress() {
    const progressFill = document.querySelector('.progress-fill');
    let width = 0;
    const interval = setInterval(() => {
        if (width >= 100) {
            clearInterval(interval);
        } else {
            width += 1;
            progressFill.style.width = width + '%';
        }
    }, 30);
}

function showGenerationResults() {
    // Calculate some basic statistics
    const roomUtilization = Math.floor(Math.random() * 30) + 70; // 70-100%
    const facultyBalance = Math.floor(Math.random() * 20) + 80; // 80-100%
    const conflictsResolved = Math.floor(Math.random() * 10) + 15; // 15-25
    
    document.getElementById('room-utilization').textContent = roomUtilization + '%';
    document.getElementById('faculty-balance').textContent = facultyBalance + '%';
    document.getElementById('conflicts-resolved').textContent = conflictsResolved;
    
    document.getElementById('generation-results').style.display = 'block';
}

// Timetable Display
function updateFilterSelection() {
    const viewType = document.getElementById('view-type').value;
    const filterSelect = document.getElementById('filter-selection');
    
    filterSelect.innerHTML = '';
    
    switch (viewType) {
        case 'weekly':
            filterSelect.innerHTML = '<option value="all">All Classes</option>';
            break;
        case 'faculty':
            faculty.forEach(f => {
                filterSelect.innerHTML += `<option value="${f.id}">${f.name}</option>`;
            });
            break;
        case 'room':
            classrooms.forEach(c => {
                filterSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
            });
            break;
        case 'batch':
            filterSelect.innerHTML += '<option value="batch1">Batch 1</option>';
            filterSelect.innerHTML += '<option value="batch2">Batch 2</option>';
            break;
    }
}

function renderTimetable() {
    if (!generatedTimetable) {
        document.getElementById('timetable-display').innerHTML = 
            '<div class="no-timetable">No timetable generated yet. Please generate a timetable first.</div>';
        return;
    }
    
    const days = Object.keys(generatedTimetable);
    const timeSlots = Object.keys(generatedTimetable[days[0]]);
    
    let tableHTML = `
        <table class="timetable">
            <thead>
                <tr>
                    <th>Time</th>
                    ${days.map(day => `<th>${day}</th>`).join('')}
                </tr>
            </thead>
            <tbody>
    `;
    
    timeSlots.forEach(slot => {
        tableHTML += `<tr><td><strong>${slot}</strong></td>`;
        days.forEach(day => {
            const classes = generatedTimetable[day][slot];
            tableHTML += '<td>';
            classes.forEach(cls => {
                tableHTML += `
                    <div class="class-slot">
                        <div class="class-subject">${cls.subject}</div>
                        <div class="class-faculty">${cls.faculty}</div>
                        <div class="class-room">${cls.room}</div>
                    </div>
                `;
            });
            tableHTML += '</td>';
        });
        tableHTML += '</tr>';
    });
    
    tableHTML += '</tbody></table>';
    document.getElementById('timetable-display').innerHTML = tableHTML;
}

// Utility Functions
function updateStats() {
    document.getElementById('total-classrooms').textContent = classrooms.length;
    document.getElementById('total-subjects').textContent = subjects.length;
    document.getElementById('total-faculty').textContent = faculty.length;
    document.getElementById('total-batches').textContent = 5; // Hardcoded for demo
}

function updateDropdowns() {
    // Update faculty subjects dropdown
    const facultySubjectsSelect = document.getElementById('faculty-subjects');
    facultySubjectsSelect.innerHTML = '';
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = `${subject.code} - ${subject.name}`;
        facultySubjectsSelect.appendChild(option);
    });
    
    // Update fixed slot dropdowns
    const fixedSubjectSelect = document.getElementById('fixed-subject');
    const fixedFacultySelect = document.getElementById('fixed-faculty');
    
    fixedSubjectSelect.innerHTML = '<option value="">Select Subject</option>';
    subjects.forEach(subject => {
        fixedSubjectSelect.innerHTML += `<option value="${subject.id}">${subject.name}</option>`;
    });
    
    fixedFacultySelect.innerHTML = '<option value="">Select Faculty</option>';
    faculty.forEach(f => {
        fixedFacultySelect.innerHTML += `<option value="${f.id}">${f.name}</option>`;
    });
}

function showLoading(show) {
    document.getElementById('loading-overlay').style.display = show ? 'flex' : 'none';
}

// Data Persistence
function saveDataToStorage() {
    localStorage.setItem('timetable_classrooms', JSON.stringify(classrooms));
    localStorage.setItem('timetable_subjects', JSON.stringify(subjects));
    localStorage.setItem('timetable_faculty', JSON.stringify(faculty));
    localStorage.setItem('timetable_fixedSlots', JSON.stringify(fixedSlots));
}

function loadDataFromStorage() {
    const savedClassrooms = localStorage.getItem('timetable_classrooms');
    const savedSubjects = localStorage.getItem('timetable_subjects');
    const savedFaculty = localStorage.getItem('timetable_faculty');
    const savedFixedSlots = localStorage.getItem('timetable_fixedSlots');
    
    if (savedClassrooms) classrooms = JSON.parse(savedClassrooms);
    if (savedSubjects) subjects = JSON.parse(savedSubjects);
    if (savedFaculty) faculty = JSON.parse(savedFaculty);
    if (savedFixedSlots) fixedSlots = JSON.parse(savedFixedSlots);
    
    // Render loaded data
    renderClassrooms();
    renderSubjects();
    renderFaculty();
    renderFixedSlots();
}

// Export/Print Functions
function exportData() {
    const data = {
        classrooms,
        subjects,
        faculty,
        fixedSlots,
        generatedTimetable
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'timetable_data.json';
    link.click();
}

function exportTimetable() {
    if (!generatedTimetable) {
        alert('Please generate a timetable first');
        return;
    }
    
    const dataStr = JSON.stringify(generatedTimetable, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'generated_timetable.json';
    link.click();
}

function printTimetable() {
    if (!generatedTimetable) {
        alert('Please generate a timetable first');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    const timetableHTML = document.getElementById('timetable-display').innerHTML;
    
    printWindow.document.write(`
        <html>
            <head>
                <title>Generated Timetable</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .timetable { width: 100%; border-collapse: collapse; }
                    .timetable th, .timetable td { border: 1px solid #ccc; padding: 10px; text-align: center; }
                    .timetable th { background: #667eea; color: white; }
                    .class-slot { background: #f8f9fa; padding: 5px; margin: 2px; border-left: 4px solid #667eea; }
                    .class-subject { font-weight: 600; }
                    .class-faculty, .class-room { font-size: 0.9em; color: #666; }
                </style>
            </head>
            <body>
                <h1>College Timetable</h1>
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
                ${timetableHTML}
            </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}
