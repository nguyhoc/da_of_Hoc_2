const form = document.getElementById("registerForm");
// gọi API register
form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    try{
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, confirmPassword })
        });
        const data = await res.json();
        if(!data.success){
            return alert(data.message || 'Đăng ký thất bại');
        }
        alert('Đăng ký thành công. Vui lòng đăng nhập.');
        window.location.href = '/login.html';
    }catch(err){
        console.error(err);
        alert('Lỗi mạng');
    }
});