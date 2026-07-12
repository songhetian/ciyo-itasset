const fs = require('fs');
const path = require('path');

const filesToFix = [
  'src/pages/announcements/__tests__/AnnouncementList.test.tsx',
  'src/pages/dict-types/__tests__/DictTypeList.test.tsx',
  'src/pages/depts/__tests__/DeptList.test.tsx',
  'src/pages/menus/__tests__/MenuList.test.tsx',
  'src/pages/users/__tests__/UserList.test.tsx',
  'src/pages/login-logs/__tests__/LoginLogList.test.tsx',
  'src/pages/oper-logs/__tests__/OperLogList.test.tsx',
  'src/pages/operation-logs/__tests__/OperationLogList.test.tsx',
  'src/pages/accessories/__tests__/AccessoryDetail.test.tsx',
  'src/pages/faults/__tests__/FaultDetail.test.tsx',
  'src/pages/repairs/__tests__/RepairDetail.test.tsx',
  'src/pages/models/__tests__/ModelDetail.test.tsx',
  'src/pages/device-upgrades/__tests__/DeviceUpgradeDetail.test.tsx',
  'src/pages/device-upgrades/__tests__/DeviceUpgradeForm.test.tsx',
  'src/pages/stocktakes/__tests__/StocktakeForm.test.tsx',
  'src/pages/stocktakes/__tests__/StocktakeDetail.test.tsx',
  'src/pages/allocations/__tests__/AllocationDetail.test.tsx',
  'src/pages/allocations/__tests__/AllocationForm.test.tsx',
  'src/pages/applications/__tests__/ApplyForm.test.tsx',
  'src/pages/applications/__tests__/ApplyDetail.test.tsx',
  'src/pages/devices/__tests__/DeviceDetail.test.tsx',
];

const baseDir = '/Users/song/Projects/ciyo-itasset/frontend';

function fixFile(filePath) {
  const fullPath = path.join(baseDir, filePath);
  let content = fs.readFileSync(fullPath, 'utf8');
  
  const hasBrowserRouter = content.includes('BrowserRouter');
  if (hasBrowserRouter) {
    console.log(`SKIP (already has BrowserRouter): ${filePath}`);
    return false;
  }
  
  const hasViMockRouter = content.includes("vi.mock('react-router-dom'");
  
  let modified = false;
  
  if (hasViMockRouter) {
    const oldMockPattern = /vi\.mock\('react-router-dom',\s*\(\)\s*=>\s*\(\s*\{/;
    if (oldMockPattern.test(content)) {
      content = content.replace(
        oldMockPattern,
        "vi.mock('react-router-dom', async () => {\n  const actual = await vi.importActual('react-router-dom');\n  return {\n    ...actual,"
      );
      modified = true;
    }
  }
  
  if (!content.includes("import { BrowserRouter } from 'react-router-dom'")) {
    const importLines = content.split('\n').filter(line => line.startsWith('import '));
    const lastImportLine = importLines[importLines.length - 1];
    if (lastImportLine) {
      content = content.replace(
        lastImportLine,
        lastImportLine + "\nimport { BrowserRouter } from 'react-router-dom';"
      );
      modified = true;
    }
  }
  
  const createElementPattern = /render\(\s*\n?\s*React\.createElement\(/g;
  let match;
  const indices = [];
  while ((match = createElementPattern.exec(content)) !== null) {
    indices.push(match.index);
  }
  
  if (indices.length > 0) {
    console.log(`  Found ${indices.length} React.createElement render calls`);
  }
  
  content = content.replace(
    /render\(\s*React\.createElement\(/g,
    'render(\n      React.createElement(BrowserRouter, null,\n        React.createElement('
  );
  
  const createElementRenderPattern = /render\(\s*\n\s*React\.createElement\(([^)]+)\)\s*\n?\s*\)/g;
  
  let depth = 0;
  let newContent = '';
  let i = 0;
  let inRender = false;
  let renderStart = -1;
  let browserRouterAdded = false;
  
  while (i < content.length) {
    if (!inRender && content.slice(i).startsWith('render(')) {
      inRender = true;
      renderStart = i;
      depth = 0;
      browserRouterAdded = false;
      newContent += content.slice(renderStart, i + 'render('.length);
      i += 'render('.length;
      
      while (i < content.length && (content[i] === ' ' || content[i] === '\n' || content[i] === '\t')) {
        newContent += content[i];
        i++;
      }
      
      if (content.slice(i).startsWith('React.createElement(')) {
        newContent += 'React.createElement(BrowserRouter, null,\n        ';
        browserRouterAdded = true;
      }
      continue;
    }
    
    if (inRender) {
      if (content[i] === '(') depth++;
      if (content[i] === ')') {
        depth--;
        if (depth === 0) {
          if (browserRouterAdded) {
            newContent += '\n      )';
          }
          newContent += content[i];
          inRender = false;
          browserRouterAdded = false;
          i++;
          continue;
        }
      }
      newContent += content[i];
      i++;
      continue;
    }
    
    newContent += content[i];
    i++;
  }
  
  content = newContent;
  
  const jsxRenderPattern = /render\(\s*<([A-Z][a-zA-Z0-9]*)([^>]*)\/?>\s*\)/g;
  const jsxRenderMatches = content.match(jsxRenderPattern);
  if (jsxRenderMatches) {
    console.log(`  Found ${jsxRenderMatches.length} JSX render calls`);
  }
  
  content = content.replace(
    /render\(\s*(<[A-Z][a-zA-Z0-9]*[^>]*?\/?>)\s*\)/g,
    'render(<BrowserRouter>$1</BrowserRouter>)'
  );
  
  const renderWithQueryClientPattern = /function renderWithQueryClient\(ui: React\.ReactElement\) \{[\s\S]*?return render\(\s*<QueryClientProvider[^>]*>\{ui\}<\/QueryClientProvider>\s*\);\s*\}/;
  if (renderWithQueryClientPattern.test(content)) {
    console.log(`  Found renderWithQueryClient function`);
    content = content.replace(
      /(return render\(\s*<QueryClientProvider[^>]*>)(\{ui\})(<\/QueryClientProvider>\s*\))/,
      '$1<BrowserRouter>$2</BrowserRouter>$3'
    );
    modified = true;
  }
  
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`FIXED: ${filePath}`);
  return true;
}

let fixedCount = 0;
for (const file of filesToFix) {
  try {
    if (fixFile(file)) {
      fixedCount++;
    }
  } catch (e) {
    console.log(`ERROR: ${file} - ${e.message}`);
  }
}

console.log(`\nFixed ${fixedCount} files.`);
