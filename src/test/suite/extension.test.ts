import * as assert from 'assert';
import * as vscode from 'vscode';
import { caseTypes } from '../../transformCase.js';

const EXT_ID = '96daysleft.case-changer-context';

async function openEditor(content: string): Promise<vscode.TextEditor> {
  const doc = await vscode.workspace.openTextDocument({ content, language: 'plaintext' });
  return vscode.window.showTextDocument(doc);
}

// Opens an editor with the whole document selected.
async function withEditor(content: string): Promise<vscode.TextEditor> {
  const editor = await openEditor(content);
  editor.selection = new vscode.Selection(
    editor.document.positionAt(0),
    editor.document.positionAt(content.length),
  );
  return editor;
}

function select(editor: vscode.TextEditor, ...ranges: [number, number][]): void {
  const doc = editor.document;
  editor.selections = ranges.map(([start, end]) => new vscode.Selection(doc.positionAt(start), doc.positionAt(end)));
}

suite('Extension Test Suite', () => {
  suiteTeardown(async () => {
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  test('extension activates', async () => {
    const ext = vscode.extensions.getExtension(EXT_ID);
    assert.ok(ext, `extension ${EXT_ID} not found`);
    await ext!.activate();
    assert.strictEqual(ext!.isActive, true);
  });

  test('registers a command per case type', async () => {
    const commands = await vscode.commands.getCommands(true);
    for (const value of Object.values(caseTypes)) {
      assert.ok(
        commands.includes(`extension.changeCase.${value}`),
        `missing command extension.changeCase.${value}`,
      );
    }
  });

  test('constant command transforms the selection', async () => {
    const editor = await withEditor('hello world');
    await vscode.commands.executeCommand('extension.changeCase.constant');
    assert.strictEqual(editor.document.getText(), 'HELLO_WORLD');
  });

  test('upper command transforms the selection', async () => {
    const editor = await withEditor('hello world');
    await vscode.commands.executeCommand('extension.changeCase.upper');
    assert.strictEqual(editor.document.getText(), 'HELLO WORLD');
  });

  test('multi-line selection converts each line and keeps indented blank lines', async () => {
    const editor = await withEditor('foo bar\n    \n  baz qux');
    await vscode.commands.executeCommand('extension.changeCase.camel');
    assert.strictEqual(editor.document.getText(), 'fooBar\n    \n  bazQux');
  });

  test('multiple cursors convert each selection, including multi-line ones', async () => {
    const text = 'foo bar\nbaz qux\nkeep me\nlast one';
    const editor = await openEditor(text);
    // Selection 1: first two lines (with the newline after line 2). Selection 2: "last one".
    select(editor, [0, 16], [text.indexOf('last'), text.length]);
    await vscode.commands.executeCommand('extension.changeCase.snake');
    assert.strictEqual(editor.document.getText(), 'foo_bar\nbaz_qux\nkeep me\nlast_one');
  });

  test('empty selection converts the word under the cursor', async () => {
    const editor = await openEditor('first helloWorld last');
    select(editor, [8, 8]);
    await vscode.commands.executeCommand('extension.changeCase.snake');
    assert.strictEqual(editor.document.getText(), 'first hello_world last');
  });

  test('a single undo reverts the whole change', async () => {
    const editor = await openEditor('foo bar\nbaz qux');
    select(editor, [0, 3], [8, 11]);
    await vscode.commands.executeCommand('extension.changeCase.upper');
    assert.strictEqual(editor.document.getText(), 'FOO bar\nBAZ qux');
    await vscode.commands.executeCommand('undo');
    assert.strictEqual(editor.document.getText(), 'foo bar\nbaz qux');
  });
});
