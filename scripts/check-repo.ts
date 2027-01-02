// What only this extension needs. `turbowarp-extension-tools repo check` runs first and checks
// what the whole family shares.
import {execFile} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {promisify} from 'node:util';

interface PackageMetadata {
  name: string;
  packageManager?: string;
  publishConfig?: {access?: string; registry?: string};
}

interface RepoPolicy {
  packageName: string;
  bundle: string;
  manifest: string;
  packedFiles: string[];
  runtimeBehaviorGuard: {
    extensionId: string;
    opcodes: string[];
  };
}

interface PackResult {
  files: {path: string}[];
}

const execFileAsync = promisify(execFile);
const errors: string[] = [];

const packageMetadata = JSON.parse(await readFile('package.json', 'utf8')) as PackageMetadata;
const policy = JSON.parse(await readFile('repo-policy.json', 'utf8')) as RepoPolicy;
const readme = await readFile('README.md', 'utf8');
const readmeJa = await readFile('README.ja.md', 'utf8');
const config = await readFile('src/config.ts', 'utf8');
const manifest = JSON.parse(await readFile(policy.manifest, 'utf8'));
const bundle = await readFile(policy.bundle, 'utf8');

checkPackageMetadata();
checkReadmes();
checkBundle();
checkRuntimeGuard();
checkLegacyNames();
await checkPackContents();

if (errors.length > 0) {
  throw new Error(`Repository policy check failed:\n- ${errors.join('\n- ')}`);
}

process.stdout.write('Repository policy is aligned.\n');

function checkPackageMetadata() {
  if (packageMetadata.name !== policy.packageName) {
    errors.push('package.json name must match repo-policy.json packageName');
  }
  if (packageMetadata.publishConfig?.access !== 'public') {
    errors.push('package.json publishConfig.access must be public');
  }
  if (packageMetadata.publishConfig?.registry !== 'https://registry.npmjs.org/') {
    errors.push('package.json publishConfig.registry must be npmjs');
  }
  if (!/^pnpm@\d+\.\d+\.\d+$/u.test(packageMetadata.packageManager ?? '')) {
    errors.push('package.json packageManager must pin an exact pnpm version');
  }
}

function checkReadmes() {
  if (!readmeJa.includes('[English](README.md)')) {
    errors.push('README.ja.md must link to README.md');
  }
  for (const heading of [
    '## Installation',
    '## Quick start',
    '## Runtime behavior',
    '## Compatibility and network limitations',
    '## Development',
    '## Release',
    '## License'
  ]) {
    if (!readme.includes(heading)) errors.push(`README.md must include ${heading}`);
  }
  if (!readme.includes(policy.bundle)) errors.push(`README.md must document ${policy.bundle}`);
  if (!readmeJa.includes('MPL-2.0')) errors.push('README.ja.md License section must include MPL-2.0');
  if ((readmeJa.match(/<!-- BEGIN GENERATED BLOCKS -->/gu) ?? []).length !== 1) {
    errors.push('README.ja.md must contain exactly one generated block start marker');
  }
  if ((readmeJa.match(/<!-- END GENERATED BLOCKS -->/gu) ?? []).length !== 1) {
    errors.push('README.ja.md must contain exactly one generated block end marker');
  }
}

function checkBundle() {
  if (!bundle.startsWith('// Name: WebRTC Manual Pairing')) {
    errors.push('dist bundle must include the expected TurboWarp metadata header');
  }
  if (!bundle.includes('// License: MPL-2.0')) {
    errors.push('dist bundle must include MPL-2.0 metadata');
  }
}

function checkRuntimeGuard() {
  if (extractConfigValue('id') !== policy.runtimeBehaviorGuard.extensionId) {
    errors.push('src/config.ts extension ID must remain unchanged');
  }
  if (manifest.id !== policy.runtimeBehaviorGuard.extensionId) {
    errors.push('dist extension manifest ID must remain unchanged');
  }
  const actualOpcodes = manifest.blocks.map((block: {opcode: string}) => block.opcode).sort();
  const expectedOpcodes = [...policy.runtimeBehaviorGuard.opcodes].sort();
  if (JSON.stringify(actualOpcodes) !== JSON.stringify(expectedOpcodes)) {
    errors.push('dist extension manifest opcodes must remain unchanged');
  }
}

function checkLegacyNames() {
  const legacy = new RegExp(['tm', 'pose'].join(''), 'iu');
  const legacyScanTargets: [fileName: string, text: string][] = [
    ['README.md', readme],
    ['README.ja.md', readmeJa],
    ['package.json', JSON.stringify(packageMetadata)],
    ['repo-policy.json', JSON.stringify(policy)],
    [policy.bundle, bundle],
    [policy.manifest, JSON.stringify(manifest)]
  ];

  for (const [fileName, text] of legacyScanTargets) {
    if (legacy.test(text)) errors.push(`${fileName} must not contain legacy pose-era naming`);
  }
}

async function checkPackContents() {
  const {stdout} = await execFileAsync('npm', ['pack', '--dry-run', '--ignore-scripts', '--foreground-scripts=false', '--json']);
  const [pack] = JSON.parse(stdout) as PackResult[];
  if (!pack) {
    errors.push('npm pack must report a package');
    return;
  }
  const files = new Set(pack.files.map((file) => file.path));
  const expected = new Set(policy.packedFiles);
  for (const file of expected) {
    if (!files.has(file)) errors.push(`npm pack must include ${file}`);
  }
  for (const file of files) {
    if (!expected.has(file)) errors.push(`npm pack must not include ${file}`);
  }
}

function extractConfigValue(key: string): string {
  const match = config.match(new RegExp(`${key}: '([^']+)'`, 'u'));
  if (!match?.[1]) throw new Error(`src/config.ts must define ${key}`);
  return match[1];
}
