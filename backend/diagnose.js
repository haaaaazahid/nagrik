const mysql = require('mysql2/promise');

const passwords = ['', 'root', 'rootpassword', 'strongpassword', 'nagrik'];
const dbName = 'nagrik_db';

async function diagnose() {
  console.log('🔍 Starting MySQL Connection Diagnosis...\n');
  
  for (const password of passwords) {
    try {
      console.log(`📡 Trying root@localhost with password: "${password}"...`);
      const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: password
      });
      
      console.log('✅ SUCCESS! Connection established.');
      
      try {
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        console.log(`📁 Database "${dbName}" verified/created.`);
      } catch (dbErr) {
        console.log(`⚠️ Could not create database: ${dbErr.message}`);
      }
      
      console.log('\n==========================================');
      console.log('🎉 FOUND THE CORRECT SETTINGS!');
      console.log(`Update your backend/.env with:`);
      console.log(`DB_USER=root`);
      console.log(`DB_PASSWORD=${password}`);
      console.log('==========================================');
      
      await connection.end();
      return;
    } catch (err) {
      console.log(`❌ FAILED: ${err.message}\n`);
    }
  }
  
  console.log('❌ All common passwords failed.');
  console.log('Please ensure MySQL is running on localhost:3306 and check your custom credentials.');
}

diagnose();
