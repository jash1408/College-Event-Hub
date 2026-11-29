// Classroom example for Unit II 2.10.
// It is not required to run the React website.
const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'campus_events'
});

// connection.query('SELECT * FROM events', console.log);
module.exports = connection;
