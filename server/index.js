const path = require('path');
const express = require('express');
const cors = require('cors');
const { initDb, db } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// initialize DB and seed games
initDb();

// Serve static frontend from parent folder
const staticFolder = path.resolve(__dirname, '..');
app.use(express.static(staticFolder));

// API endpoints
app.get('/api/ping', (req, res) => res.json({ok:true}));

app.get('/api/entries', (req, res) => {
  db.all('SELECT * FROM entries ORDER BY id ASC', [], (err, rows) => {
    if(err) return res.status(500).json({error: err.message});
    res.json(rows);
  });
});

app.post('/api/entries', (req, res) => {
  const {nama, umur, platform, game, frekuensi, tanggal} = req.body;
  const stmt = db.prepare('INSERT INTO entries (nama,umur,platform,game,frekuensi,tanggal) VALUES (?,?,?,?,?,?)');
  stmt.run([nama, umur, platform, game, frekuensi, tanggal], function(err) {
    if(err) return res.status(500).json({error: err.message});
    db.get('SELECT * FROM entries WHERE id = ?', [this.lastID], (err2, row)=>{
      if(err2) return res.status(500).json({error: err2.message});
      res.status(201).json(row);
    });
  });
});

app.put('/api/entries/:id', (req, res) => {
  const id = Number(req.params.id);
  const {nama, umur, platform, game, frekuensi, tanggal} = req.body;
  db.run('UPDATE entries SET nama=?,umur=?,platform=?,game=?,frekuensi=?,tanggal=? WHERE id=?', [nama,umur,platform,game,frekuensi,tanggal,id], function(err){
    if(err) return res.status(500).json({error: err.message});
    db.get('SELECT * FROM entries WHERE id = ?', [id], (err2,row)=>{
      if(err2) return res.status(500).json({error: err2.message});
      res.json(row);
    });
  });
});

app.delete('/api/entries/:id', (req, res) => {
  const id = Number(req.params.id);
  db.run('DELETE FROM entries WHERE id = ?', [id], function(err){
    if(err) return res.status(500).json({error: err.message});
    res.json({deleted: id});
  });
});

app.get('/api/games', (req, res) => {
  db.all('SELECT name, rating FROM games ORDER BY name', [], (err, rows)=>{
    if(err) return res.status(500).json({error: err.message});
    res.json(rows);
  });
});

// fallback to index for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(staticFolder, 'index.html'));
});

app.listen(PORT, ()=>console.log(`Server started at http://localhost:${PORT}`));
