/**
 * 将 patches/ 下的简体中文补丁合并写入 translations/ 目录。
 * 脚本保持幂等，可重复执行并自动创建缺失的内置扩展本地化文件。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const translationsDir = path.join(rootDir, 'translations');
const extensionsTransDir = path.join(translationsDir, 'extensions');

const STANDARD_HEADER = [
  '--------------------------------------------------------------------------------------------',
  'Copyright (c) Microsoft Corporation. All rights reserved.',
  'Licensed under the MIT License. See License.txt in the project root for license information.',
  'Antigravity IDE Simplified Chinese Supplement & Customizations.',
  '--------------------------------------------------------------------------------------------'
];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, '\t') + '\n', 'utf8');
}

// 1. 合并工作台补丁到 translations/main.i18n.json
const mainPath = path.join(translationsDir, 'main.i18n.json');
const mainJson = readJson(mainPath);
const workbenchPatch = readJson(path.join(rootDir, 'patches', 'workbench-zh-cn.json'));

let appliedWorkbenchCount = 0;
for (const [mod, entries] of Object.entries(workbenchPatch)) {
  if (!mainJson.contents[mod]) {
    mainJson.contents[mod] = {};
  }
  for (const [key, value] of Object.entries(entries)) {
    mainJson.contents[mod][key] = value;
    appliedWorkbenchCount++;
  }
}
writeJson(mainPath, mainJson);

// 2. 合并内置扩展补丁到 translations/extensions/*.i18n.json
const extPatch = readJson(path.join(rootDir, 'patches', 'extensions-zh-cn.json'));
let appliedExtCount = 0;
for (const [extId, sections] of Object.entries(extPatch)) {
  const targetPath = path.join(extensionsTransDir, `${extId}.i18n.json`);
  const targetJson = fs.existsSync(targetPath)
    ? readJson(targetPath)
    : { '': STANDARD_HEADER, version: '1.0.0', contents: {} };

  if (!targetJson.contents) {
    targetJson.contents = {};
  }
  for (const [section, entries] of Object.entries(sections)) {
    if (!targetJson.contents[section]) {
      targetJson.contents[section] = {};
    }
    for (const [key, value] of Object.entries(entries)) {
      targetJson.contents[section][key] = value;
      appliedExtCount++;
    }
  }
  writeJson(targetPath, targetJson);
}

console.log(`已合并 ${appliedWorkbenchCount} 条工作台中文翻译与 ${appliedExtCount} 条内置扩展中文翻译。`);
