const fs = require('fs');
const path = require('path');

const baseDir = '/Users/song/Projects/ciyo-itasset/frontend';

function getAllTestFiles() {
  const pagesDir = path.join(baseDir, 'src/pages');
  const result = [];
  
  function walkDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (entry.name.endsWith('.test.tsx')) {
        result.push(fullPath);
      }
    }
  }
  
  walkDir(pagesDir);
  return result;
}

function needsBrowserRouter(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return !content.includes('BrowserRouter');
}

function addImport(content, importStatement) {
  if (content.includes(importStatement)) {
    return content;
  }
  
  const lines = content.split('\n');
  let lastImportIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('import ')) {
      lastImportIdx = i;
    }
  }
  
  if (lastImportIdx >= 0) {
    lines.splice(lastImportIdx + 1, 0, importStatement);
  }
  
  return lines.join('\n');
}

function fixViMockRouter(content) {
  const pattern = /vi\.mock\('react-router-dom',\s*\(\)\s*=>\s*\(\s*\{/;
  if (pattern.test(content)) {
    return content.replace(
      pattern,
      "vi.mock('react-router-dom', async () => {\n  const actual = await vi.importActual('react-router-dom');\n  return {\n    ...actual,"
    );
  }
  return content;
}

function fixRenderCalls(content) {
  const lines = content.split('\n');
  const result = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    const match1 = trimmed.match(/^render\(React\.createElement\((.+)\)\);?$/);
    if (match1) {
      const indent = line.match(/^(\s*)/)[1];
      result.push(indent + 'render(');
      result.push(indent + '  React.createElement(BrowserRouter, null,');
      result.push(indent + '    React.createElement(' + match1[1] + ')');
      result.push(indent + '  )');
      result.push(indent + ');');
      continue;
    }
    
    const match2 = trimmed.match(/^render\(<([A-Z][a-zA-Z0-9]*)([^>]*)\/?>\);?$/);
    if (match2 && !trimmed.includes('BrowserRouter')) {
      const indent = line.match(/^(\s*)/)[1];
      const componentName = match2[1];
      const props = match2[2];
      let jsx;
      if (trimmed.includes('/>')) {
        jsx = `<${componentName}${props} />`;
      } else {
        jsx = `<${componentName}${props}></${componentName}>`;
      }
      result.push(indent + `render(<BrowserRouter>${jsx}</BrowserRouter>);`);
      continue;
    }
    
    result.push(line);
  }
  
  return result.join('\n');
}

function fixRenderWithQueryClient(content) {
  if (!content.includes('renderWithQueryClient')) {
    return content;
  }
  
  return content.replace(
    /(<QueryClientProvider[^>]*>)(\{ui\})(<\/QueryClientProvider>)/,
    '$1<BrowserRouter>$2</BrowserRouter>$3'
  );
}

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (content.includes('BrowserRouter')) {
    return false;
  }
  
  const hasViMockRouter = content.includes("vi.mock('react-router-dom'");
  
  if (hasViMockRouter) {
    content = fixViMockRouter(content);
  }
  
  content = addImport(content, "import { BrowserRouter } from 'react-router-dom';");
  content = fixRenderWithQueryClient(content);
  content = fixRenderCalls(content);
  
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

const allFiles = getAllTestFiles();
const filesToFix = allFiles.filter(f => needsBrowserRouter(f));

console.log('Total test files: ' + allFiles.length);
console.log('Files needing BrowserRouter: ' + filesToFix.length);
console.log('');

let fixedCount = 0;
for (const file of filesToFix) {
  const relPath = path.relative(baseDir, file);
  try {
    if (fixFile(file)) {
      console.log('FIXED: ' + relPath);
      fixedCount++;
    }
  } catch (e) {
    console.log('ERROR: ' + relPath + ' - ' + e.message);
  }
}

console.log('');
console.log('Fixed ' + fixedCount + ' files.');
