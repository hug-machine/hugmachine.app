import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, 'src');

function fixImportsInFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const relativePath = path.relative(srcDir, filePath);
  const fileDir = path.dirname(relativePath);
  
  // Replace @/ imports with relative paths
  const fixedContent = content.replace(/from '@\/([^']+)'/g, (match, importPath) => {
    const targetPath = path.join(srcDir, importPath);
    const relativeTo = path.dirname(filePath);
    let relativeImport = path.relative(relativeTo, targetPath);
    
    // Normalize path separators for cross-platform compatibility
    relativeImport = relativeImport.replace(/\\/g, '/');
    
    // Add ./ prefix if needed
    if (!relativeImport.startsWith('.')) {
      relativeImport = './' + relativeImport;
    }
    
    return `from '${relativeImport}'`;
  });
  
  if (content !== fixedContent) {
    fs.writeFileSync(filePath, fixedContent);
    console.log(`Fixed imports in: ${relativePath}`);
  }
}

function walkDirectory(dir) {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      walkDirectory(fullPath);
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      fixImportsInFile(fullPath);
    }
  }
}

console.log('Fixing imports...');
walkDirectory(srcDir);
console.log('Done!');