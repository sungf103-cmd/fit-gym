const BASE = 'http://localhost:8181/api';
const MEMBER_API = `${BASE}/members`;

/* =========================================================
   화면 전환 (상단 메뉴)
   ========================================================= */
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const view = btn.dataset.view;

        // 메뉴 active 토글
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // 화면 active 토글
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.getElementById(`view-${view}`).classList.add('active');

        // 화면 들어갈 때 데이터 새로고침
        if (view === 'members') loadMembers();
        if (view === 'entry') loadMemberOptions();
        if (view === 'dashboard') loadDashboard();
    });
});

// 첫 진입: 회원관리 로드
window.addEventListener('DOMContentLoaded', loadMembers);


/* =========================================================
   1) 회원관리
   ========================================================= */
let editMode = false;
let memberPage = 1;
const MEMBER_PER_PAGE = 10;
let allMembers = [];
let filteredMembers = [];

document.getElementById('saveBtn').addEventListener('click', saveMember);
document.getElementById('cancelBtn').addEventListener('click', resetForm);
document.getElementById('searchBtn').addEventListener('click', searchMembers);
document.getElementById('memberResetBtn').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    loadMembers();
});

function loadMembers() {
    fetch(MEMBER_API)
        .then(res => res.json())
        .then(members => {
            allMembers = members;
            filteredMembers = members;
            memberPage = 1;
            renderMembers();
        })
        .catch(err => {
            console.error(err);
            alert('회원 목록을 불러오지 못했습니다. 서버를 확인하세요.');
        });
}

function renderMembers() {
    const tbody = document.getElementById('memberList');
    tbody.innerHTML = '';

    if (filteredMembers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">회원이 없습니다.</td></tr>';
        document.getElementById('memberPagination').innerHTML = '';
        return;
    }

    const start = (memberPage - 1) * MEMBER_PER_PAGE;
    const pageItems = filteredMembers.slice(start, start + MEMBER_PER_PAGE);

    pageItems.forEach(m => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${m.memberId}</td>
            <td>${m.name}</td>
            <td>${m.phone}</td>
            <td>${m.membershipType}</td>
            <td>${m.startDate}</td>
            <td>${m.expireDate}</td>
            <td>
                <button class="btn-edit">수정</button>
                <button class="btn-delete">삭제</button>
            </td>
        `;
        tr.querySelector('.btn-edit').addEventListener('click', () => fillForm(m));
        tr.querySelector('.btn-delete').addEventListener('click', () => deleteMember(m.memberId));
        tbody.appendChild(tr);
    });

    renderMemberPagination();
}

function renderMemberPagination() {
    const totalPages = Math.ceil(filteredMembers.length / MEMBER_PER_PAGE);
    const pag = document.getElementById('memberPagination');
    pag.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        if (i === memberPage) btn.className = 'active';
        btn.addEventListener('click', () => {
            memberPage = i;
            renderMembers();
        });
        pag.appendChild(btn);
    }
}

function searchMembers() {
    const keyword = document.getElementById('searchInput').value.trim();
    filteredMembers = keyword
        ? allMembers.filter(m => m.name.includes(keyword))
        : allMembers;
    memberPage = 1;
    renderMembers();
}

function saveMember() {
    const member = {
        memberId: document.getElementById('memberId').value.trim(),
        name: document.getElementById('name').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        membershipType: document.getElementById('membershipType').value,
        startDate: document.getElementById('startDate').value,
        expireDate: document.getElementById('expireDate').value
    };
    const msgEl = document.getElementById('formMessage');

    if (!member.memberId || !member.name || !member.phone || !member.startDate || !member.expireDate) {
        msgEl.className = 'message error';
        msgEl.textContent = '모든 항목을 입력해주세요.';
        return;
    }

    const url = editMode ? `${MEMBER_API}/${member.memberId}` : MEMBER_API;
    const method = editMode ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(member)
    })
        .then(res => res.json())
        .then(result => {
            if (result >= 1) {
                msgEl.className = 'message success';
                msgEl.textContent = editMode ? '수정되었습니다.' : '등록되었습니다.';
                resetForm();
                loadMembers();
            } else {
                msgEl.className = 'message error';
                msgEl.textContent = '처리에 실패했습니다.';
            }
        })
        .catch(err => {
            console.error(err);
            msgEl.className = 'message error';
            msgEl.textContent = '서버 연결에 실패했습니다.';
        });
}

function deleteMember(memberId) {
    if (!confirm(memberId + ' 회원을 삭제할까요?')) return;
    fetch(`${MEMBER_API}/${memberId}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(result => {
            if (result >= 1) loadMembers();
            else alert('삭제에 실패했습니다.');
        })
        .catch(err => {
            console.error(err);
            alert('서버 연결에 실패했습니다.');
        });
}

function fillForm(m) {
    document.getElementById('memberId').value = m.memberId;
    document.getElementById('name').value = m.name;
    document.getElementById('phone').value = m.phone;
    document.getElementById('membershipType').value = m.membershipType;
    document.getElementById('startDate').value = m.startDate;
    document.getElementById('expireDate').value = m.expireDate;

    editMode = true;
    document.getElementById('formTitle').textContent = '회원 수정';
    document.getElementById('saveBtn').textContent = '수정';
    document.getElementById('memberId').readOnly = true;
    document.getElementById('cancelBtn').style.display = 'inline-block';
    document.getElementById('formMessage').textContent = '';
}

function resetForm() {
    document.getElementById('memberId').value = '';
    document.getElementById('name').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('membershipType').value = '1개월권';
    document.getElementById('startDate').value = '';
    document.getElementById('expireDate').value = '';

    editMode = false;
    document.getElementById('formTitle').textContent = '회원 등록';
    document.getElementById('saveBtn').textContent = '등록';
    document.getElementById('memberId').readOnly = false;
    document.getElementById('cancelBtn').style.display = 'none';
}


/* =========================================================
   2) QR / 출입
   ========================================================= */
let timerInterval = null;
let currentMemberId = null;

document.getElementById('generateBtn').addEventListener('click', generateQR);
document.getElementById('scanBtn').addEventListener('click', scan);
document.getElementById('copyBtn').addEventListener('click', copyToken);
document.getElementById('scanInput').addEventListener('keyup', function (e) {
    if (e.key === 'Enter') scan();
});

// QR 화면 들어올 때 회원 드롭다운 채우기
function loadMemberOptions() {
    fetch(MEMBER_API)
        .then(res => res.json())
        .then(members => {
            const select = document.getElementById('memberSelect');
            select.innerHTML = '';
            members.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.memberId;
                opt.textContent = `${m.name} (${m.memberId})`;
                select.appendChild(opt);
            });
        })
        .catch(err => console.error(err));
}

function generateQR() {
    const memberId = document.getElementById('memberSelect').value;
    if (!memberId) {
        alert('회원을 먼저 선택하세요.');
        return;
    }
    currentMemberId = memberId;

    fetch(`${BASE}/qr/generate/${memberId}`, { method: 'POST' })
        .then(res => res.json())
        .then(data => {
            showQR(data.tokenValue);
            startTimer(600);
        })
        .catch(err => {
            console.error(err);
            alert('QR 발급에 실패했습니다. 서버를 확인하세요.');
        });
}

function showQR(tokenValue) {
    const qrArea = document.getElementById('qrArea');
    qrArea.innerHTML = '';
    new QRCode(qrArea, { text: tokenValue, width: 180, height: 180 });
    document.getElementById('tokenValue').textContent = tokenValue;
    document.getElementById('qrInfo').style.display = 'block';
}

function startTimer(seconds) {
    if (timerInterval) clearInterval(timerInterval);
    let remaining = seconds;
    updateTimerText(remaining);
    timerInterval = setInterval(() => {
        remaining--;
        updateTimerText(remaining);
        if (remaining <= 0) {
            clearInterval(timerInterval);
            if (currentMemberId) generateQR();
        }
    }, 1000);
}

function updateTimerText(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    document.getElementById('timer').textContent = `${m}:${s}`;
}

function copyToken() {
    const token = document.getElementById('tokenValue').textContent;
    navigator.clipboard.writeText(token)
        .then(() => alert('토큰이 복사되었습니다.'))
        .catch(() => {
            document.getElementById('scanInput').value = token;
        });
}

function scan() {
    const tokenValue = document.getElementById('scanInput').value.trim();
    const resultEl = document.getElementById('scanResult');

    if (!tokenValue) {
        resultEl.className = 'scan-result deny';
        resultEl.innerHTML = '<p>토큰값을 입력하세요.</p>';
        return;
    }

    fetch(`${BASE}/entry/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenValue: tokenValue })
    })
        .then(res => res.json())
        .then(data => {
            const msg = data.message || '';
            const allowed = msg.includes('승인');
            resultEl.className = allowed ? 'scan-result allow' : 'scan-result deny';
            resultEl.innerHTML = `<p>${msg}</p>`;
        })
        .catch(err => {
            console.error(err);
            resultEl.className = 'scan-result deny';
            resultEl.innerHTML = '<p>서버 연결에 실패했습니다.</p>';
        });
}


/* =========================================================
   3) 대시보드
   ========================================================= */
let allLogs = [];
let filteredLogs = [];
let logPage = 1;
const LOG_PER_PAGE = 10;

document.getElementById('filterBtn').addEventListener('click', applyLogFilter);
document.getElementById('logResetBtn').addEventListener('click', resetLogFilter);

function loadDashboard() {
    // 카드: 전체 회원
    fetch(MEMBER_API)
        .then(res => res.json())
        .then(members => {
            document.getElementById('totalMembers').textContent = members.length;
        })
        .catch(err => console.error(err));

    // 카드: 오늘 출입
    fetch(`${BASE}/entry/summary`)
        .then(res => res.json())
        .then(data => {
            document.getElementById('todayEntries').textContent = data.todayEntries ?? 0;
        })
        .catch(err => console.error(err));

    // 출입기록 + 전체 출입 카드
    fetch(`${BASE}/entry/logs`)
        .then(res => res.json())
        .then(logs => {
            allLogs = logs;
            filteredLogs = logs;
            document.getElementById('totalEntries').textContent = logs.length;
            logPage = 1;
            renderLogs();
        })
        .catch(err => {
            console.error(err);
            alert('출입기록을 불러오지 못했습니다. 서버를 확인하세요.');
        });
}

function applyLogFilter() {
    const date = document.getElementById('dateFilter').value;
    const name = document.getElementById('nameFilter').value.trim();

    filteredLogs = allLogs.filter(log => {
        const logDate = log.entryTime.substring(0, 10);
        const dateMatch = !date || logDate === date;
        const nameMatch = !name || log.memberName.includes(name);
        return dateMatch && nameMatch;
    });

    logPage = 1;
    renderLogs();
}

function resetLogFilter() {
    document.getElementById('dateFilter').value = '';
    document.getElementById('nameFilter').value = '';
    filteredLogs = allLogs;
    logPage = 1;
    renderLogs();
}

function renderLogs() {
    const tbody = document.getElementById('logList');
    tbody.innerHTML = '';

    if (filteredLogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3">출입기록이 없습니다.</td></tr>';
        document.getElementById('logPagination').innerHTML = '';
        return;
    }

    const start = (logPage - 1) * LOG_PER_PAGE;
    const pageLogs = filteredLogs.slice(start, start + LOG_PER_PAGE);

    pageLogs.forEach(log => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatDateTime(log.entryTime)}</td>
            <td>${log.memberId}</td>
            <td>${log.memberName}</td>
        `;
        tbody.appendChild(tr);
    });

    renderLogPagination();
}

function renderLogPagination() {
    const totalPages = Math.ceil(filteredLogs.length / LOG_PER_PAGE);
    const pag = document.getElementById('logPagination');
    pag.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        if (i === logPage) btn.className = 'active';
        btn.addEventListener('click', () => {
            logPage = i;
            renderLogs();
        });
        pag.appendChild(btn);
    }
}

function formatDateTime(dt) {
    if (!dt) return '';
    const [date, time] = dt.split('T');
    return `${date} ${time ? time.substring(0, 5) : ''}`;
}