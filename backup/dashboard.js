const BASE = 'http://localhost:8181/api';

let allLogs = [];        // 전체 출입기록
let filteredLogs = [];   // 필터 적용된 기록
let currentPage = 1;
const PER_PAGE = 10;     // 한 페이지에 10건

window.addEventListener('DOMContentLoaded', init);

document.getElementById('filterBtn').addEventListener('click', applyFilter);
document.getElementById('resetBtn').addEventListener('click', resetFilter);

// 초기화: 카드 + 출입기록 불러오기
function init() {
    loadCards();
    loadLogs();
}

// 요약 카드 채우기
function loadCards() {
    // 전체 회원 수
    fetch(`${BASE}/members`)
        .then(res => res.json())
        .then(members => {
            document.getElementById('totalMembers').textContent = members.length;
        })
        .catch(err => console.error(err));

    // 오늘 출입 수
    fetch(`${BASE}/entry/summary`)
        .then(res => res.json())
        .then(data => {
            document.getElementById('todayEntries').textContent = data.todayEntries ?? 0;
        })
        .catch(err => console.error(err));
}

// 출입기록 불러오기
function loadLogs() {
    fetch(`${BASE}/entry/logs`)
        .then(res => res.json())
        .then(logs => {
            allLogs = logs;
            filteredLogs = logs;
            // 전체 출입 수 카드도 여기서 채움
            document.getElementById('totalEntries').textContent = logs.length;
            currentPage = 1;
            renderLogs();
        })
        .catch(err => {
            console.error(err);
            alert('출입기록을 불러오지 못했습니다. 서버를 확인하세요.');
        });
}

// 필터 적용 (날짜 + 이름)
function applyFilter() {
    const date = document.getElementById('dateFilter').value;       // YYYY-MM-DD
    const name = document.getElementById('nameFilter').value.trim();

    filteredLogs = allLogs.filter(log => {
        // 날짜 필터: entryTime 앞 10자리(YYYY-MM-DD)와 비교
        const logDate = log.entryTime.substring(0, 10);
        const dateMatch = !date || logDate === date;
        // 이름 필터
        const nameMatch = !name || log.memberName.includes(name);
        return dateMatch && nameMatch;
    });

    currentPage = 1;
    renderLogs();
}

// 필터 초기화
function resetFilter() {
    document.getElementById('dateFilter').value = '';
    document.getElementById('nameFilter').value = '';
    filteredLogs = allLogs;
    currentPage = 1;
    renderLogs();
}

// 표 그리기 (현재 페이지만)
function renderLogs() {
    const tbody = document.getElementById('logList');
    tbody.innerHTML = '';

    if (filteredLogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3">출입기록이 없습니다.</td></tr>';
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    // 현재 페이지에 해당하는 기록만 자르기
    const start = (currentPage - 1) * PER_PAGE;
    const pageLogs = filteredLogs.slice(start, start + PER_PAGE);

    pageLogs.forEach(log => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatDateTime(log.entryTime)}</td>
            <td>${log.memberId}</td>
            <td>${log.memberName}</td>
        `;
        tbody.appendChild(tr);
    });

    renderPagination();
}

// 페이지 버튼 그리기
function renderPagination() {
    const totalPages = Math.ceil(filteredLogs.length / PER_PAGE);
    const pag = document.getElementById('pagination');
    pag.innerHTML = '';

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        if (i === currentPage) btn.className = 'active';
        btn.addEventListener('click', () => {
            currentPage = i;
            renderLogs();
        });
        pag.appendChild(btn);
    }
}

// 날짜 보기 좋게 (2026-06-29T00:20:58 → 2026-06-29 00:20)
function formatDateTime(dt) {
    if (!dt) return '';
    const [date, time] = dt.split('T');
    return `${date} ${time ? time.substring(0, 5) : ''}`;
}