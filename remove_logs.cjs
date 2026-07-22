const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach((file) => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk('./src');
let totalRemoved = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    const originalContent = content;
    
    // Remove lines that are just console.log(...); or console.warn(...);
    content = content.replace(/^\s*console\.(log|warn|error)\([^;]*\);?\r?\n/gm, '');
    
    // Fallback for inline console.log e.g. } else { console.log(...) }
    // This regex is slightly risky if console.log is part of a larger line, but we can just target ^\s*console\.log
    if (originalContent !== content) {
        fs.writeFileSync(file, content, 'utf8');
        totalRemoved++;
        console.log(`Cleaned ${file}`);
    }
});

console.log(`Cleaned ${totalRemoved} files.`);

