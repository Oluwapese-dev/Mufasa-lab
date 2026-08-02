const fs = require('fs');
const glob = require('glob');

const files = glob.sync('apps/web/src/app/(dashboard)/**/page.tsx');
let updatedCount = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('export const metadata') || content.includes('export const generateMetadata')) {
    continue;
  }
  
  if (content.includes('"use client"') || content.includes("'use client'")) {
      console.log('Skipping client component: ' + file);
      continue;
  }

  // Derive title from path
  const parts = file.replace(/\\/g, '/').split('src/app/(dashboard)/')[1].split('/page.tsx')[0].split('/');
  
  let titleParts = parts.filter(p => !p.startsWith('[')).map(p => {
    return p.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  });
  
  if (titleParts.length === 0 || titleParts[0] === '') {
    titleParts = ['Dashboard'];
  } else {
    titleParts.reverse(); // So it's 'Abandoned Carts | Call Center'
  }
  
  const title = titleParts.join(' | ') + ' | Mufasa CRM';

  const metadataInjection = `\nexport const metadata = {\n  title: '${title}'\n};\n`;

  // Find the last import statement
  const lines = content.split('\n');
  let lastImportIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('import ')) {
      lastImportIdx = i;
    }
  }

  lines.splice(lastImportIdx + 1, 0, metadataInjection);
  fs.writeFileSync(file, lines.join('\n'));
  console.log('Updated: ' + file + ' with title ' + title);
  updatedCount++;
}

console.log('Total files updated: ' + updatedCount);
