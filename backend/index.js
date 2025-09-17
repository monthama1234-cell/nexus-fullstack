// Simple Express backend with Socket.IO (prototype)
// Endpoints:
// GET  /api/posts            -> list posts
// POST /api/posts            -> upload new post (multipart form: file, title, community)
// POST /api/posts/:id/comments -> add comment {author,text,audioUrl}
// static: serves uploaded files under /uploads
//
// Realtime: Socket.IO broadcasts 'new_comment' events to clients subscribed to a post room.

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const http = require('http');

const app = express();
const server = http.createServer(app);

// Socket.IO
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);
  socket.on('join_post', (postId) => {
    socket.join('post_' + postId);
  });
  socket.on('leave_post', (postId) => {
    socket.leave('post_' + postId);
  });
  socket.on('disconnect', () => {
    // console.log('Socket disconnected', socket.id);
  });
});

app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname,'uploads')));

if(!fs.existsSync(path.join(__dirname,'uploads'))){ fs.mkdirSync(path.join(__dirname,'uploads')); }

// Setup sqlite
const DB_FILE = path.join(__dirname,'db.sqlite');
const db = new sqlite3.Database(DB_FILE);
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, community TEXT, videoUrl TEXT, author TEXT, createdAt TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, postId INTEGER, author TEXT, text TEXT, audioUrl TEXT, createdAt TEXT)`);
});

// Multer
const storage = multer.diskStorage({
  destination: (req,file,cb)=> cb(null, path.join(__dirname,'uploads')),
  filename: (req,file,cb)=> cb(null, Date.now() + '-' + file.originalname.replace(/\s/g,'_'))
});
const upload = multer({ storage });

app.get('/api/posts', (req,res)=>{
  db.all(`SELECT * FROM posts ORDER BY createdAt DESC LIMIT 100`, [], (err, rows)=>{
    if(err) return res.status(500).json({error:err.message});
    // fetch comments per post
    const ids = rows.map(r=>r.id);
    if(ids.length===0) return res.json([]);
    db.all(`SELECT * FROM comments WHERE postId IN (${ids.map(()=>'?').join(',')}) ORDER BY createdAt ASC`, ids, (err2, comments)=>{
      if(err2) return res.status(500).json({error:err2.message});
      const map = {};
      rows.forEach(r=> map[r.id]= {...r, comments: []});
      comments.forEach(c=> map[c.postId].comments.push(c));
      res.json(Object.values(map));
    });
  });
});

app.post('/api/posts', upload.single('file'), (req,res)=>{
  const file = req.file;
  const title = req.body.title || '';
  const community = req.body.community || 'General';
  const author = req.body.author || 'web-user';
  if(!file) return res.status(400).json({error:'file required'});
  const videoUrl = '/uploads/' + path.basename(file.path);
  const createdAt = new Date().toISOString();
  db.run(`INSERT INTO posts (title, community, videoUrl, author, createdAt) VALUES (?, ?, ?, ?, ?)`, [title,community,videoUrl,author,createdAt], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({id: this.lastID, title, community, videoUrl, author, createdAt});
  });
});

app.post('/api/posts/:id/comments', (req,res)=>{
  const postId = parseInt(req.params.id);
  const author = req.body.author || 'web-user';
  const text = req.body.text || '';
  const audioUrl = req.body.audioUrl || null;
  const createdAt = new Date().toISOString();
  db.run(`INSERT INTO comments (postId, author, text, audioUrl, createdAt) VALUES (?, ?, ?, ?, ?)`, [postId, author, text, audioUrl, createdAt], function(err){
    if(err) return res.status(500).json({error:err.message});
    const comment = {id: this.lastID, postId, author, text, audioUrl, createdAt};
    // Broadcast via Socket.IO to post room
    io.to('post_' + postId).emit('new_comment', comment);
    res.json(comment);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, ()=> console.log('Backend (with Socket.IO) running on', PORT));
