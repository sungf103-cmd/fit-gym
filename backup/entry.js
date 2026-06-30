const BASE = 'http://localhost:8181/api';

let timerInterval = null;     // 카운트다운 타이머
let currentMemberId = null;   // 현재 발급 중인 회원

window.addEventListener('DOMContentLoaded', loadMembers);

document.getElementById('generateBtn').addEventListener('click', generateQR);
document.getElementById('scanBtn').addEventListener('click', scan);
document.getElementById('copyBtn').addEventListener('click', copyToken);

// 스캔 입력칸에서 엔터로도 출입 확인
document.getElementById('scanInput').addEventListener('keyup', function (e) {
    if (e.key === 'Enter') scan();
});


// 회원 목록을 드롭다운에 채우기
function loadMembers() {
    fetch(`${BASE}/members`)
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
        .catch(err => {
            console.error(err);
            alert('회원 목록을 불러오지 못했습니다. 서버를 확인하세요.');
        });
}

// QR 발급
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
            // data.tokenValue 가 발급된 토큰
            showQR(data.tokenValue);
            startTimer(600); // 10분 = 600초
        })
        .catch(err => {
            console.error(err);
            alert('QR 발급에 실패했습니다. 서버를 확인하세요.');
        });
}

// QR 이미지 그리기
function showQR(tokenValue) {
    const qrArea = document.getElementById('qrArea');
    qrArea.innerHTML = ''; // 이전 QR 지우기

    new QRCode(qrArea, {
        text: tokenValue,
        width: 180,
        height: 180
    });

    // 토큰값 표시
    document.getElementById('tokenValue').textContent = tokenValue;
    document.getElementById('qrInfo').style.display = 'block';
}

// 카운트다운 (0이 되면 자동 재발급)
function startTimer(seconds) {
    if (timerInterval) clearInterval(timerInterval);

    let remaining = seconds;
    updateTimerText(remaining);

    timerInterval = setInterval(() => {
        remaining--;
        updateTimerText(remaining);

        if (remaining <= 0) {
            clearInterval(timerInterval);
            // 만료 → 같은 회원으로 자동 재발급
            if (currentMemberId) generateQR();
        }
    }, 1000);
}

function updateTimerText(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    document.getElementById('timer').textContent = `${m}:${s}`;
}

// 토큰 복사 (스캔 칸에 바로 넣기 편하게)
function copyToken() {
    const token = document.getElementById('tokenValue').textContent;
    navigator.clipboard.writeText(token)
        .then(() => alert('토큰이 복사되었습니다.'))
        .catch(() => {
            // 클립보드가 안 되면 스캔 입력칸에 바로 넣어줌
            document.getElementById('scanInput').value = token;
        });
}

// 출입 처리 (스캔)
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
            // 메시지에 "승인"이 들어있으면 출입 허용으로 판단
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