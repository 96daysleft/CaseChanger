import * as vscode from 'vscode';
import { transformCase, caseTypes, CaseType } from './transformCase.js';

const extensionNamespace = 'extension.changeCase';

function changeTextCase(editor: vscode.TextEditor, edit: vscode.TextEditorEdit, caseType: CaseType): void {
  const document = editor.document;

  for (const selection of editor.selections) {
    // With no selection, act on the word under the cursor.
    const range = selection.isEmpty
      ? document.getWordRangeAtPosition(selection.active)
      : selection;
    if (!range) {
      continue;
    }

    const text = document.getText(range);
    const transformed = transformCase(text, caseType);
    if (transformed !== text) {
      edit.replace(range, transformed);
    }
  }
}

export function activate(context: vscode.ExtensionContext): void {
  for (const caseType of Object.values(caseTypes)) {
    context.subscriptions.push(
      vscode.commands.registerTextEditorCommand(
        `${extensionNamespace}.${caseType}`,
        (editor, edit) => changeTextCase(editor, edit, caseType),
      ),
    );
  }
}

export function deactivate(): void {}
