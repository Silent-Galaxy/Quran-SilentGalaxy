import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 200;
const ALLOWED_EXTS = new Set(['.html', '.css', '.js', '.mjs', '.md', '.puml']);
const IGNORE_DIRS = new Set(['.git', 'node_modules']);
const REQUIRED_PATHS = [
    'index.html',
    'ReadMe.md',
    'docs/STANDARDS.md',
    'docs/TASKS.md',
    'docs/ARCHITECTURE.md',
    'src/main.js',
    'src/model',
    'src/view',
    'src/controller',
    'src/language'
];

function collectFiles(dir, acc = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (IGNORE_DIRS.has(entry.name)) continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            collectFiles(fullPath, acc);
        } else if (ALLOWED_EXTS.has(path.extname(entry.name))) {
            acc.push(fullPath);
        }
    }
    return acc;
}

function runChecks() {
    const root = process.cwd();
    let hasError = false;

    for (const req of REQUIRED_PATHS) {
        if (!fs.existsSync(path.join(root, req))) {
            console.error(`[FAIL] Missing required MVCL path: ${req}`);
            hasError = true;
        }
    }

    const files = collectFiles(root).sort();
    for (const file of files) {
        const rel = path.relative(root, file).replaceAll('\\', '/');
        const content = fs.readFileSync(file, 'utf8');
        const lines = content.split(/\r?\n/).length;
        const status = lines <= MAX_LINES ? 'OK' : 'FAIL';
        if (lines > MAX_LINES) hasError = true;
        console.log(`[${status}] ${rel.padEnd(44)} ${String(lines).padStart(4)} / ${MAX_LINES} lines`);
    }

    if (hasError) {
        console.error('\nStandards check FAILED.');
        process.exit(1);
    }
    console.log(`\nAll ${files.length} files comply with MVCL standards (<= ${MAX_LINES} lines).`);
}

runChecks();