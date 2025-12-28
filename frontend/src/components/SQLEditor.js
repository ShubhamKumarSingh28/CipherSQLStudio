import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import './SQLEditor.scss';

const SQLEditor = ({ 
  value, 
  onChange, 
  onExecute, 
  loading = false,
  height = '300px' 
}) => {
  const editorRef = useRef(null);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Configure SQL language
    monaco.languages.setMonarchTokensProvider('sql', {
      tokenizer: {
        root: [
          [/\b(SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|OUTER|ON|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|TABLE|INDEX|VIEW|DATABASE|SCHEMA)\b/i, 'keyword'],
          [/\b(AND|OR|NOT|IN|EXISTS|BETWEEN|LIKE|IS|NULL|TRUE|FALSE)\b/i, 'operator'],
          [/\b(COUNT|SUM|AVG|MIN|MAX|DISTINCT|AS)\b/i, 'function'],
          [/'([^'\\]|\\.)*'/, 'string'],
          [/"([^"\\]|\\.)*"/, 'string'],
          [/\d+/, 'number'],
          [/--.*$/, 'comment'],
          [/\/\*[\s\S]*?\*\//, 'comment']
        ]
      }
    });

    // Add keyboard shortcut for execution (Ctrl+Enter or Cmd+Enter)
    editor.addAction({
      id: 'execute-query',
      label: 'Execute Query',
      keybindings: [
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter
      ],
      run: () => {
        if (onExecute && !loading) {
          onExecute();
        }
      }
    });

    // Focus the editor
    editor.focus();
  };

  const handleEditorChange = (newValue) => {
    if (onChange) {
      onChange(newValue || '');
    }
  };

  useEffect(() => {
    // Auto-resize editor on window resize
    const handleResize = () => {
      if (editorRef.current) {
        editorRef.current.layout();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="sql-editor">
      <div className="sql-editor__header">
        <h3 className="sql-editor__title">SQL Query Editor</h3>
        <div className="sql-editor__actions">
          <button
            className="btn btn--primary sql-editor__execute-btn"
            onClick={onExecute}
            disabled={loading || !value?.trim()}
          >
            {loading ? (
              <>
                <span className="sql-editor__spinner"></span>
                Executing...
              </>
            ) : (
              <>
                ▶ Execute Query
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className="sql-editor__container">
        <Editor
          height={height}
          defaultLanguage="sql"
          value={value}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            wordWrap: 'on',
            contextmenu: true,
            selectOnLineNumbers: true,
            glyphMargin: false,
            folding: false,
            lineDecorationsWidth: 10,
            lineNumbersMinChars: 3,
            renderLineHighlight: 'line',
            scrollbar: {
              vertical: 'auto',
              horizontal: 'auto',
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8
            }
          }}
        />
      </div>
      
      <div className="sql-editor__footer">
        <span className="sql-editor__hint">
          💡 Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> (or <kbd>Cmd</kbd> + <kbd>Enter</kbd> on Mac) to execute
        </span>
      </div>
    </div>
  );
};

export default SQLEditor;