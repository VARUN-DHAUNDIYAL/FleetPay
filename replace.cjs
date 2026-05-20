const fs = require('fs');
const path = require('path');

const walk = (dir, done) => {
  let results = [];
  fs.readdir(dir, (err, list) => {
    if (err) return done(err);
    let pending = list.length;
    if (!pending) return done(null, results);
    list.forEach(file => {
      file = path.resolve(dir, file);
      fs.stat(file, (err, stat) => {
        if (stat && stat.isDirectory()) {
          if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('dist') && !file.includes('server-dist')) {
            walk(file, (err, res) => {
              results = results.concat(res);
              if (!--pending) done(null, results);
            });
          } else {
            if (!--pending) done(null, results);
          }
        } else {
          if (/\.(tsx|ts|jsx|js|html|css|json|md)$/.test(file) && !file.endsWith('package-lock.json')) {
            results.push(file);
          }
          if (!--pending) done(null, results);
        }
      });
    });
  });
};

walk(__dirname, (err, results) => {
  if (err) throw err;
  results.forEach(file => {
    if (file.includes('replace.cjs')) return;
    let content = fs.readFileSync(file, 'utf8');
    let newContent = content
      .replace(/text-indigo-([0-9]{3})/g, "text-sky-$1")
      .replace(/bg-indigo-([0-9]{3})/g, "bg-sky-$1")
      .replace(/border-indigo-([0-9]{3})/g, "border-sky-$1")
      .replace(/ring-indigo-([0-9]{3})/g, "ring-sky-$1")
      .replace(/#4F46E5/gi, "#0EA5E9") 
      .replace(/#3730A3/gi, "#0284C7") 
      .replace(/#6366F1/gi, "#38BDF8") 
      .replace(/#4338CA/gi, "#0369A1")
      .replace(/#E0E7FF/gi, "#E0F2FE");

    if (content !== newContent) {
      fs.writeFileSync(file, newContent, 'utf8');
      console.log('Updated ' + file);
    }
  });
});
