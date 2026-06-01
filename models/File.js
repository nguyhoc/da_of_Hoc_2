const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILES_FILE = path.join(DATA_DIR, 'files.json');

function readFiles(){
    try{ return JSON.parse(fs.readFileSync(FILES_FILE,'utf8')||'[]'); }catch(e){ return []; }
}

function writeFiles(files){
    fs.writeFileSync(FILES_FILE, JSON.stringify(files, null, 2));
}

module.exports = {
    async find(query){
        const files = readFiles();
        if(!query || Object.keys(query).length===0) return files;
        return files.filter(f => {
            return Object.keys(query).every(k => String(f[k]) === String(query[k]));
        });
    },

    async create(payload){
        const files = readFiles();
        const file = {
            _id: randomUUID(),
            filename: payload.filename,
            url: payload.url,
            public_id: payload.public_id || null,
            size: payload.size || 0,
            userId: payload.userId || null,
            createdAt: new Date().toISOString()
        };
        files.push(file);
        writeFiles(files);
        return file;
    },

    async findById(id){
        const files = readFiles();
        return files.find(f => f._id === id) || null;
    },

    async deleteById(id){
        const files = readFiles();
        const idx = files.findIndex(f => f._id === id);
        if(idx === -1) return null;
        const [removed] = files.splice(idx,1);
        writeFiles(files);
        return removed;
    }
};
