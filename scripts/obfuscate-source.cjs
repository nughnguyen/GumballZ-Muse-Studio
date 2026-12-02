'use strict';

const fs = require('node:fs');
const path = require('node:path');
const JavaScriptObfuscator = require('javascript-obfuscator');

const projectRoot = path.resolve(process.argv[2] || process.cwd());

function listScripts(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listScripts(fullPath);
    return /\.(?:c?js)$/i.test(entry.name) ? [fullPath] : [];
  });
}

function obfuscateFile(filePath, target) {
  const source = fs.readFileSync(filePath, 'utf8');
  const result = JavaScriptObfuscator.obfuscate(source, {
    target,
    compact: true,
    identifierNamesGenerator: 'hexadecimal',
    renameGlobals: false,
    renameProperties: false,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    debugProtection: false,
    selfDefending: false,
    stringArray: true,
    stringArrayEncoding: ['base64'],
    stringArrayThreshold: 0.5,
    transformObjectKeys: false,
    unicodeEscapeSequence: false
  });
  fs.writeFileSync(filePath, result.getObfuscatedCode(), 'utf8');
  return result.getObfuscatedCode();
}

const scripts = [
  ...listScripts(path.join(projectRoot, 'desktop')),
  ...listScripts(path.join(projectRoot, 'src')),
  ...listScripts(path.join(projectRoot, 'extension'))
];

for (const filePath of scripts) {
  const relative = path.relative(projectRoot, filePath).replaceAll('\\', '/');
  const isBrowserScript = ['desktop/renderer.js', 'desktop/activation.inline.js'].includes(relative);
  obfuscateFile(filePath, isBrowserScript ? 'browser' : 'node');
}

console.log(`Obfuscated ${scripts.length} JavaScript files in the temporary build copy.`);
