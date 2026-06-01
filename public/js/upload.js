// Demo upload script: stores files in localStorage so UI works without backend
const FILE_KEY = 'demoFiles';
const drop = document.getElementById('drop');
const fileInput = document.getElementById('fileInput');
const btnUpload = document.getElementById('btnUpload');
const btnClear = document.getElementById('btnClear');
const preview = document.getElementById('preview');

let pendingFiles = [];

function readFiles(files){
  const arr = Array.from(files);
  arr.forEach(f=>{
    pendingFiles.push(f);
    const reader = new FileReader();
    reader.onload = (ev)=>{
      const dataURL = ev.target.result;
      const stored = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
      stored.unshift({
        filename: f.name,
        size: f.size,
        type: f.type,
        dataURL,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(FILE_KEY, JSON.stringify(stored));
      renderPreview();
    };
    reader.readAsDataURL(f);
  });
}

function renderPreview(){
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  preview.innerHTML = '';
  files.slice(0,8).forEach((f, idx)=>{
    const item = document.createElement('div');
    item.className = 'item';
    item.innerHTML = `
      ${f.type && f.type.startsWith('image') ? `<img src="${f.dataURL}"/>` : `<div class="file-icon">${f.filename[0].toUpperCase()}</div>`}
      <div class="meta">
        <div class="filename">${f.filename}</div>
        <div class="filesize">${(f.size/1024).toFixed(1)} KB</div>
      </div>
      <div class="item-actions">
        <button class="btn secondary" data-download="${idx}">Download</button>
        <button class="btn ghost" data-remove="${idx}">Xóa</button>
      </div>
    `;
    preview.appendChild(item);
  });
}

function downloadPreviewFile(idx){
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  const file = files[idx];
  if(!file) return;
  const a = document.createElement('a');
  a.href = file.dataURL;
  a.download = file.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function removePreviewFile(idx){
  const files = JSON.parse(localStorage.getItem(FILE_KEY) || '[]');
  files.splice(idx,1);
  localStorage.setItem(FILE_KEY, JSON.stringify(files));
  renderPreview();
}

// Drag/drop
['dragenter','dragover'].forEach(evt=>drop.addEventListener(evt,(e)=>{e.preventDefault();drop.classList.add('active')}));
['dragleave','drop'].forEach(evt=>drop.addEventListener(evt,(e)=>{e.preventDefault();drop.classList.remove('active')}));

drop.addEventListener('drop',(e)=>{
  const files = e.dataTransfer.files;
  if(files.length) readFiles(files);
});

drop.addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',(e)=>{ if(e.target.files.length) readFiles(e.target.files); });

btnUpload.addEventListener('click',()=>{
  const token = localStorage.getItem('token');
  if(!token){
    if(pendingFiles.length === 0){
      return alert('Chọn hoặc kéo tệp trước khi upload. Hiện tại file sẽ được lưu demo cục bộ.');
    }
    return alert('Vui lòng đăng nhập để upload lên server. Hiện tại file được lưu demo cục bộ.');
  }

  if(pendingFiles.length === 0){
    return alert('Chọn hoặc kéo tệp lên trước khi upload.');
  }

  const fd = new FormData();
  fd.append('file', pendingFiles[0]);

  fetch('/api/files', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + token },
    body: fd
  }).then(r=>r.json()).then(data=>{
    if(!data.success) return alert(data.message || 'Upload thất bại');
    alert('Upload thành công');
    pendingFiles = [];
    renderPreview();
  }).catch(err=>{ console.error(err); alert('Lỗi khi upload'); });
});

btnClear.addEventListener('click',()=>{
  pendingFiles = [];
  localStorage.removeItem(FILE_KEY);
  renderPreview();
});

preview.addEventListener('click',(e)=>{
  if(e.target.dataset.download){
    downloadPreviewFile(Number(e.target.dataset.download));
  }
  if(e.target.dataset.remove){
    removePreviewFile(Number(e.target.dataset.remove));
  }
});

// initial
renderPreview();
