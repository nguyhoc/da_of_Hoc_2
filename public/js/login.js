const form = document.getElementById("loginForm");
// thực hiện gọi API để đăng nhập
form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try{
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if(!data.success){
            return alert(data.message || 'Đăng nhập thất bại');
        }
        // lưu token và chuyển hướng
        localStorage.setItem('token', data.token);
        window.location.href = '/dashboard';
    }catch(err){
        console.error(err);
        alert('Lỗi mạng');
    }
});