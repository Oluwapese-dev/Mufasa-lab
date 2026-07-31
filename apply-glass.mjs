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
  if (!filePath.endsWith('.tsx')) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Replace DialogContent without glass-panel
  content = content.replace(/<DialogContent className="([^"]*)"/g, (match, classes) => {
    if (!classes.includes('glass-panel')) {
      return `<DialogContent className="${classes} glass-panel border-white/20"`;
    }
    return match;
  });

  // Replace custom modals (Card inside fixed inset-0)
  // This is trickier, let's just replace specific Card classes that are known modals
  // Actually, I can just find any <Card className="..."> that has shadow-2xl, and is immediately preceded by <div className="fixed inset-0 ..."> or is inside one.
  // Instead of regex hacking, I'll manually run replace on known files.

  // Let's replace some known non-glass bg-white dark:bg-slate-900 with glass-panel in AlertModal & ConfirmModal
  if (filePath.includes('alert-modal.tsx') || filePath.includes('confirm-modal.tsx')) {
    content = content.replace(/bg-white\/?\d* dark:bg-slate-9\d*\/?\d*/g, 'glass-panel');
    content = content.replace(/backdrop-blur-\w+/g, '');
    content = content.replace(/border-slate-200 dark:border-white\/10/g, 'border-white/20');
    content = content.replace(/border-white\/20 dark:border-white\/10/g, 'border-white/20');
  }
  
  if (filePath.includes('call-center-client.tsx') || filePath.includes('warehouse-client.tsx') || filePath.includes('regions-client.tsx') || filePath.includes('customers-client.tsx') || filePath.includes('driver-client.tsx')) {
    // Just blindly replace any Card in a modal context.
    // They usually have `shadow-2xl` and `max-w-md` etc.
    content = content.replace(/<Card className="([^"]*shadow-2xl[^"]*)"/g, (match, classes) => {
      let newClasses = classes.replace(/bg-white\/?\d* dark:bg-slate-9\d*\/?\d*/g, 'glass-panel').replace(/border-slate-\d+ dark:border-[^ ]+/g, 'border-white/20');
      if (!newClasses.includes('glass-panel')) {
         newClasses += ' glass-panel border-white/20';
      }
      return `<Card className="${newClasses}"`;
    });
    
    // Also update inputs and textareas inside these files to glass design
    // bg-white dark:bg-slate-900 -> bg-white/40 dark:bg-black/20
    content = content.replace(/<Input([^>]*?)className="([^"]*?)"/g, (match, before, classes) => {
        let c = classes;
        if (!c.includes('bg-white/40')) {
             c += ' bg-white/40 dark:bg-black/20';
        }
        return `<Input${before}className="${c}"`;
    });
    content = content.replace(/<Textarea([^>]*?)className="([^"]*?)"/g, (match, before, classes) => {
        let c = classes;
        if (!c.includes('bg-white/40')) {
             c += ' bg-white/40 dark:bg-black/20';
        }
        return `<Textarea${before}className="${c}"`;
    });
  }
  
  // Login client
  if (filePath.includes('login-client.tsx')) {
      content = content.replace(/bg-white dark:bg-slate-950 border-slate-200 dark:border-white\/10/, 'glass-panel border-white/20');
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Updated", filePath);
  }
}

walkDir(path.join(process.cwd(), 'apps', 'web', 'src'), processFile);
