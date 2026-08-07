import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

function processFile(filePath) {
  if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Mass replace flat opaque tailwind backgrounds with glass-card
  content = content.replace(/bg-white(?:\/\d+)? dark:bg-slate-9\d*(?:\/\d+)?/g, 'glass-card');
  
  // Clean up any double glass-card classes if they accidentally merged
  content = content.replace(/glass-card\s+glass-card/g, 'glass-card');

  // Replace default tailwind borders with vera transparent borders where appropriate
  content = content.replace(/border-slate-200 dark:border-white\/10/g, 'border-white/20');

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Updated", filePath);
  }
}

walkDir(path.join(process.cwd(), 'apps', 'web', 'src'), processFile);
