// Seed script to populate sqlite DB with sample posts and comments
// Usage: node seed_db.js [numPosts] [commentsPerPost]
// Example: node seed_db.js 1000 3

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_FILE = path.join(__dirname,'db.sqlite');
const db = new sqlite3.Database(DB_FILE);

const numPosts = parseInt(process.argv[2]||'1000', 10);
const commentsPerPost = parseInt(process.argv[3]||'2', 10);

// ensure tables exist
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, community TEXT, videoUrl TEXT, author TEXT, createdAt TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, postId INTEGER, author TEXT, text TEXT, audioUrl TEXT, createdAt TEXT)`);
});

function randomFrom(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
const communities = ['Musique','Design','Local','Tech','Sport','Cuisine','Art','Gaming'];

function seed(){
  console.log('Seeding', numPosts, 'posts...');
  const stmt = db.prepare(`INSERT INTO posts (title, community, videoUrl, author, createdAt) VALUES (?, ?, ?, ?, ?)`);
  for(let i=0;i<numPosts;i++){
    const title = 'Vidéo exemple #' + (i+1);
    const community = randomFrom(communities);
    const videoUrl = '/uploads/sample_placeholder.mp4'; // placeholder: replace with actual files if needed
    const author = 'Seeder_'+(Math.floor(Math.random()*1000));
    const createdAt = new Date(Date.now() - Math.floor(Math.random()*1000*60*60*24*30)).toISOString();
    stmt.run(title, community, videoUrl, author, createdAt);
  }
  stmt.finalize(() => {
    console.log('Posts seeded. Adding comments...');
    db.all(`SELECT id FROM posts LIMIT ?`, [numPosts], (err, rows)=>{
      if(err) throw err;
      const cstmt = db.prepare(`INSERT INTO comments (postId, author, text, audioUrl, createdAt) VALUES (?, ?, ?, ?, ?)`);
      rows.forEach(r=>{
        for(let j=0;j<commentsPerPost;j++){
          const author = 'User_'+Math.floor(Math.random()*10000);
          const text = 'Commentaire automatique ' + (j+1);
          const audioUrl = null;
          const createdAt = new Date().toISOString();
          cstmt.run(r.id, author, text, audioUrl, createdAt);
        }
      });
      cstmt.finalize(()=>{ console.log('Comments added.'); db.close(); });
    });
  });
}

seed();
