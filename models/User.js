const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

function readUsers(){
    try{ return JSON.parse(fs.readFileSync(USERS_FILE,'utf8')||'[]'); }catch(e){ return []; }
}

function writeUsers(users){
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

module.exports = {
    async findOne(query){
        const users = readUsers();
        return users.find(u => {
            return Object.keys(query).every(k => String(u[k]) === String(query[k]));
        }) || null;
    },

    async create(payload){
        const users = readUsers();
        const user = {
            id: randomUUID(),
            username: payload.username,
            email: payload.email,
            password: payload.password,
            createdAt: new Date().toISOString()
        };
        users.push(user);
        writeUsers(users);
        return user;
    }
};