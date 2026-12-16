import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function wrap(sourceFile, outputFile, exportName) {
  const fullSource = path.join(root, sourceFile);
  if (!fs.existsSync(fullSource)) {
    console.error(`${sourceFile} not found at:`, fullSource);
    process.exitCode = 1;
    return;
  }
  const content = fs.readFileSync(fullSource, 'utf-8');
  const escaped = content
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${');
  const wrapped = `export const ${exportName} = \`${escaped}\`;`;
  fs.writeFileSync(path.join(root, outputFile), wrapped);
  console.log(`Created ${outputFile}`);
}

wrap('public/app.js', 'src/ui/client-built.js', 'CLIENT_SCRIPT');
wrap('public/tools-app.js', 'src/ui/tools-client-built.js', 'TOOLS_CLIENT_SCRIPT');
