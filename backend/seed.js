// Seed script to populate DB with example posts
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname,'db.sqlite'));
db.serialize(()=>{
  for(let i=1;i<=20;i++){
    db.run(`INSERT INTO posts (title, community, videoUrl, author, createdAt) VALUES (?,?,?,?,?)`,
      ["Video "+i,"General","/uploads/sample.mp4","seed-user",new Date().toISOString()]);
  }
});
console.log("Seeded 20 posts. Add a sample video at backend/uploads/sample.mp4 for testing.");
db.close();
