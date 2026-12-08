/**
 * 验证语言包结构、补丁合并完整性、AI 中文对话规则插件配置以及（若本机存在 IDE 时）工作台全词条覆盖率。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(rootDir, relPath), 'utf8'));
}

test('package.json 清单声明了全部本地化映射与 Antigravity 中文规则插件', () => {
  const pkg = readJson('package.json');
  assert.equal(pkg.name, 'antigravity-ide-zh-cn');
  const loc = pkg.contributes?.localizations?.[0];
  assert.equal(loc?.languageId, 'zh-cn');
  assert.ok(Array.isArray(loc?.translations) && loc.translations.length >= 92);

  for (const item of loc.translations) {
    const absPath = path.join(rootDir, item.path);
    assert.ok(fs.existsSync(absPath), `缺少本地化文件: ${item.path}`);
    const parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    assert.ok(parsed && typeof parsed.contents === 'object', `本地化文件缺少 contents: ${item.path}`);
  }

  const agyPlugins = pkg.contributes?.antigravityPlugins;
  assert.ok(Array.isArray(agyPlugins) && agyPlugins.length === 1);
  const pluginDir = path.join(rootDir, agyPlugins[0].path);
  assert.ok(fs.existsSync(path.join(pluginDir, 'plugin.json')), '缺少插件声明 plugin.json');
  assert.ok(fs.existsSync(path.join(pluginDir, 'rules', 'AGENTS.md')), '缺少全局中文规则 AGENTS.md');
});

test('工作台补丁中的 1,169 条词条全部合并进 translations/main.i18n.json 且非空', () => {
  const mainJson = readJson('translations/main.i18n.json');
  const workbenchPatch = readJson('patches/workbench-zh-cn.json');
  let count = 0;
  for (const [mod, entries] of Object.entries(workbenchPatch)) {
    const targetMod = mainJson.contents?.[mod];
    assert.ok(targetMod, `缺少工作台模块: ${mod}`);
    for (const [key, expected] of Object.entries(entries)) {
      assert.equal(targetMod[key], expected, `词条未合并或不一致: ${mod} :: ${key}`);
      assert.ok(typeof targetMod[key] === 'string' && targetMod[key].trim().length > 0, `空译文: ${mod} :: ${key}`);
      count++;
    }
  }
  assert.equal(count, 1169);
});

test('内置扩展补丁中的 6 个扩展共计 18 条词条全部合入', () => {
  const extPatch = readJson('patches/extensions-zh-cn.json');
  let count = 0;
  for (const [extId, sections] of Object.entries(extPatch)) {
    const transJson = readJson(`translations/extensions/${extId}.i18n.json`);
    for (const [section, entries] of Object.entries(sections)) {
      for (const [key, expected] of Object.entries(entries)) {
        assert.equal(transJson.contents?.[section]?.[key], expected, `扩展词条未合入: ${extId}.${section}.${key}`);
        count++;
      }
    }
  }
  assert.equal(count, 18);
});

test('Antigravity 中文对话插件规则结构与指令内容有效', () => {
  const pluginMeta = readJson('plugins/zh-cn-assistant/plugin.json');
  assert.equal(pluginMeta.name, 'zh-cn-assistant');
  const rulesText = fs.readFileSync(path.join(rootDir, 'plugins/zh-cn-assistant/rules/AGENTS.md'), 'utf8');
  assert.match(rulesText, /简体中文/);
  assert.match(rulesText, /思考摘要/);
  assert.match(rulesText, /ask_question|提问/);
});

test('若存在本机 Antigravity IDE 安装目录，校验工作台词条 100% 覆盖无遗漏', (t) => {
  const nlsKeysPath = 'D:/Antigravity IDE/resources/app/out/nls.keys.json';
  if (!fs.existsSync(nlsKeysPath)) {
    t.skip('非本机 IDE 环境或沙盒禁止访问 D 盘程序目录，跳过外部对照检查');
    return;
  }
  const nlsKeys = JSON.parse(fs.readFileSync(nlsKeysPath, 'utf8'));
  const mainJson = readJson('translations/main.i18n.json');
  let missing = 0;
  for (const [mod, arr] of nlsKeys) {
    const modTrans = mainJson.contents?.[mod];
    for (const k of arr) {
      if (!modTrans || modTrans[k] === undefined) {
        missing++;
      }
    }
  }
  assert.equal(missing, 0, `工作台尚有 ${missing} 条未覆盖词条`);
});
