const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.jsx') || file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.js')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('d:/Inam/src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  content = content.replace(/\+92/g, '+91');
  content = content.replace(/Pakistan/g, 'India');
  content = content.replace(/PAKISTAN/g, 'INDIA');
  content = content.replace(/Pakistani/g, 'Indian');
  content = content.replace(/PAKISTANI/g, 'INDIAN');
  content = content.replace(/wa\.me\/92/g, 'wa.me/91');
  content = content.replace(/tel:\+92/g, 'tel:+91');
  
  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated: ' + file);
  }
});
