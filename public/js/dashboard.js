// Demo dashboard script: uses localStorage to show demo files
const FILE_KEY = 'demoFiles';

function fmtSize(size){
  if(!size) return '';
  const kb = size/1024;
  if(kb<1024) return kb.toFixed(1)+' KB';
  return (kb/1024).toFixed(1)+' MB';
}

function decodeName(name){
  if(!name) return '';
  try{
    // try to detect if name is percent-encoded
    if(/%[0-9A-F]{2}/i.test(name)) return decodeURIComponent(name);
    return name;
  }catch(e){
    return name;
  }
}

function render(){
  const token = localStorage.getItem('token');
  if(token){
    // fetch from API
    fetch('/api/files', { headers: { Authorization: 'Bearer ' + token } })
      .then(r=>r.json())
      .then(data=>{
        if(data.success){
          renderListFromServer(data.files);
        } else {
          renderListFromLocal();
        }
      }).catch(()=>renderListFromLocal());
    return;
  }

  renderListFromLocal();
}

function renderListFromLocal(){
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  const container = document.getElementById('files');
  const empty = document.getElementById('emptyMsg');
  container.innerHTML = '';
  if(files.length===0){ empty.hidden = false; return; }
  empty.hidden = true;
  files.forEach((f, idx)=>{
    const card = document.createElement('div');
    card.className = 'file-card';
    card.innerHTML = `
      <div class="file-meta">
        <div class="thumb">${(decodeName(f.filename).charAt(0) || '').toUpperCase()}</div>
        <div style="flex:1">
          <div class="filename">${decodeName(f.filename)}</div>
          <div class="filesize">${fmtSize(f.size)} • ${new Date(f.createdAt).toLocaleString()}</div>
        </div>
      </div>
      <div class="file-actions">
        <button class="btn secondary" data-open="${idx}">Mở</button>
        <button class="btn secondary" data-download="${idx}">Download</button>
        <button class="btn ghost" data-del="${idx}">Xóa</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderListFromServer(files){
  const container = document.getElementById('files');
  const empty = document.getElementById('emptyMsg');
  container.innerHTML = '';
  if(!files || files.length===0){ empty.hidden = false; return; }
  empty.hidden = true;
  files.forEach((f, idx)=>{
    const card = document.createElement('div');
    card.className = 'file-card';
    card.innerHTML = `
      <div class="file-meta">
        <div class="thumb">${(decodeName(f.filename).charAt(0) || '').toUpperCase()}</div>
        <div style="flex:1">
          <div class="filename">${decodeName(f.filename)}</div>
          <div class="filesize">${fmtSize(f.size)} • ${new Date(f.createdAt).toLocaleString()}</div>
        </div>
      </div>
      <div class="file-actions">
        <a class="btn secondary" href="${f.url}" target="_blank">Mở</a>
        <a class="btn secondary" href="/api/files/${f._id}/download">Download</a>
        <button class="btn ghost" data-del="${f._id}">Xóa</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function openFile(idx){
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  const f = files[idx];
  if(!f) return alert('File không tồn tại');
  if(f.type && f.type.startsWith('image')){
    const w = window.open('about:blank');
    w.document.write(`<img src="${f.dataURL}" style="max-width:100%"/>`);
  } else {
    alert('Demo: không hỗ trợ mở định dạng này trong demo');
  }
}

function deleteFile(idx){
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  files.splice(idx,1);
  localStorage.setItem(FILE_KEY, JSON.stringify(files));
  render();
}

function downloadFile(idx){
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  const f = files[idx];
  if(!f) return;
  const a = document.createElement('a');
  a.href = f.dataURL;
  a.download = decodeName(f.filename);
  document.body.appendChild(a);
  a.click();
  a.remove();
}

window.addEventListener('click', (e)=>{
  const token = localStorage.getItem('token');
  if(e.target.dataset.open) openFile(Number(e.target.dataset.open));
  if(e.target.dataset.download) downloadFile(Number(e.target.dataset.download));
  if(e.target.dataset.del){
    const val = e.target.dataset.del;
    if(token && isNaN(Number(val))){
      // server-side id
      deleteFileServer(val);
    } else {
      deleteFile(Number(val));
    }
  }
});

document.getElementById('refresh').addEventListener('click', render);

// search
document.getElementById('search').addEventListener('input', (e)=>{
  const q = e.target.value.toLowerCase();
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  const filtered = files.filter(f=>decodeName(f.filename).toLowerCase().includes(q));
  const container = document.getElementById('files');
  const empty = document.getElementById('emptyMsg');
  container.innerHTML = '';
  if(filtered.length===0){ empty.hidden = false; return; }
  empty.hidden = true;
  filtered.forEach((f, idx)=>{
    const card = document.createElement('div');
    card.className = 'file-card';
    card.innerHTML = `
      <div class="file-meta">
        <div class="thumb">${(decodeName(f.filename).charAt(0) || '').toUpperCase()}</div>
        <div style="flex:1">
          <div class="filename">${decodeName(f.filename)}</div>
          <div class="filesize">${fmtSize(f.size)} • ${new Date(f.createdAt).toLocaleString()}</div>
        </div>
      </div>
      <div class="file-actions">
        <button class="btn secondary" data-open="${idx}">Mở</button>
        <button class="btn ghost" data-del="${idx}">Xóa</button>
      </div>
    `;
    container.appendChild(card);
  });
});

// initial render
render();

function deleteFileServer(id){
  const token = localStorage.getItem('token');
  if(!token) return alert('Vui lòng đăng nhập');
  if(!confirm('Xác nhận xóa file?')) return;
  fetch('/api/files/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + token }
  }).then(r=>r.json()).then(data=>{
    if(data.success){
      alert('Xóa thành công');
      render();
    } else alert(data.message || 'Xóa thất bại');
  }).catch(err=>{ console.error(err); alert('Lỗi mạng'); });
}
