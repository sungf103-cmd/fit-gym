// 로그인 버튼 클릭 시 동작
document.getElementById('loginBtn').addEventListener('click', login);

// 엔터키로도 로그인되게
document.getElementById('password').addEventListener('keyup', function(e) {
    if(e.key === 'Enter') login(); 
});

function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const messageEl = document.getElementById('message');

    // 입력값 체크
    if(!username || !password) {
        messageEl.className = 'message error';
        messageEl.textContent = '아이디와 비밀번호를 입력해주세요.';
        return;
    }

    // 백엔드 로그인 API 호출
    fetch('http://localhost:8181/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: username, password: password})
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            messageEl.className = 'message success';
            messageEl.textContent = data.name + '님 환영합니다!';
            // 로그인 성공 시 회원관리 화면으로 이동(나중에 만들 예정)
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            messageEl.className = 'message error';
            messageEl.textContent = data.message || '아이디 또는 비밀번호가 올바르지 않습니다.';
        }
    })
    .catch(error => {
        messageEl.className = 'message error';
        messageEl.textContent = '서버 연결에 실패했습니다.';
        console.error('Error:', error);
    });
}