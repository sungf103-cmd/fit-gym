const API_URL = 'http://localhost:8181/api/members';

let editMode = false; // false = 등록 모드, true = 수정 모드

// 페이지가 열리면 회원 목록 불러오기
window.addEventListener('DOMContentLoaded', loadMembers);

// 버튼 이벤트 연결
document.getElementById('saveBtn').addEventListener('click', saveMember);
document.getElementById('cancelBtn').addEventListener('click', resetForm);
document.getElementById('searchBtn').addEventListener('click', searchMembers);
document.getElementById('resetBtn').addEventListener('click', loadMembers);


// 1. 회원 목록 조회 (GET)
function loadMembers() {
    document.getElementById('searchInput').value = '';
    fetch(API_URL)
        .then(res => res.json())
        .then(members => renderMembers(members))
        .catch(err => {
            console.error(err);
            alert('회원 목록을 불러오지 못했습니다. 서버가 켜져 있는지 확인하세요.');
        });
}

// 표 그리기
function renderMembers(members) {
    const tbody = document.getElementById('memberList');
    tbody.innerHTML = '';

    if (members.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">회원이 없습니다.</td></tr>';
        return;
    }

    members.forEach(m => {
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
}

// 2. 검색 (이름으로 필터)
function searchMembers() {
    const keyword = document.getElementById('searchInput').value.trim();
    if (!keyword) {
        loadMembers();
        return;
    }
    fetch(API_URL)
        .then(res => res.json())
        .then(members => {
            const filtered = members.filter(m => m.name.includes(keyword));
            renderMembers(filtered);
        })
        .catch(err => console.error(err));
}

// 3. 등록 또는 수정 (POST / PUT)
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

    const url = editMode ? `${API_URL}/${member.memberId}` : API_URL;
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

// 4. 삭제 (DELETE)
function deleteMember(memberId) {
    if (!confirm(memberId + ' 회원을 삭제할까요?')) return;

    fetch(`${API_URL}/${memberId}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(result => {
            if (result >= 1) {
                loadMembers();
            } else {
                alert('삭제에 실패했습니다.');
            }
        })
        .catch(err => {
            console.error(err);
            alert('서버 연결에 실패했습니다.');
        });
}

// 수정 버튼: 폼에 회원 정보 채우고 수정 모드로 전환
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
    window.scrollTo(0, document.body.scrollHeight);
}

// 폼 초기화 (등록 모드로 복귀)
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