const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.resolve(__dirname, 'data.sqlite');
let db = new sqlite3.Database(DB_PATH);

function initDb(){
  const gamesDataPath = path.resolve(__dirname, '..', 'data', 'games.json');
  const peminatDataPath = path.resolve(__dirname, '..', 'data', 'peminat-seed.json');
  
  db.serialize(()=>{
    db.run(`CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT,
      umur INTEGER,
      platform TEXT,
      game TEXT,
      frekuensi TEXT,
      tanggal TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      rating REAL
    )`);

    // seed games from data/games.json if table empty
    db.get('SELECT COUNT(1) as c FROM games', (err,row)=>{
      if(err) return console.error('count games err', err.message);
      if(row.c === 0){
        try{
          const content = fs.readFileSync(gamesDataPath,'utf8');
          const list = JSON.parse(content);
          const stmt = db.prepare('INSERT OR IGNORE INTO games (name,rating) VALUES (?,?)');
          list.forEach(g=>stmt.run([g.name,g.rating]));
          stmt.finalize(()=>console.log('✓ Seeded games table'));
        }catch(e){
          console.error('Failed to seed games', e.message);
        }
      }
    });

    // seed entries from data/peminat-seed.json if table empty
    db.get('SELECT COUNT(1) as c FROM entries', (err,row)=>{
      if(err) return console.error('count entries err', err.message);
      if(row.c === 0){
        try{
          const content = fs.readFileSync(peminatDataPath,'utf8');
          const list = JSON.parse(content);
          const stmt = db.prepare('INSERT INTO entries (nama,umur,platform,game,frekuensi,tanggal) VALUES (?,?,?,?,?,?)');
          list.forEach(e=>stmt.run([e.nama,e.umur,e.platform,e.game,e.frekuensi,e.tanggal]));
          stmt.finalize(()=>console.log(`✓ Seeded ${list.length} peminat entries`));
        }catch(e){
          console.error('Failed to seed peminat', e.message);
        }
      }
    });
  });
}

module.exports = { initDb, db };
