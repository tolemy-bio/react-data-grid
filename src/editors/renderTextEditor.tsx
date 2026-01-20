import { useRef, useCallback } from 'react';
import { css } from 'ecij';

import type { RenderEditCellProps } from '../types';

const textEditorInternalClassname = css`
  @layer rdg.TextEditor {
    appearance: none;

    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    padding-block: 0;
    padding-inline: 6px;
    border: 2px solid #ccc;
    vertical-align: top;
    color: var(--rdg-color);
    background-color: var(--rdg-background-color);

    font-family: inherit;
    font-size: var(--rdg-font-size);

    &:focus {
      border-color: var(--rdg-selection-color);
      outline: none;
    }

    &::placeholder {
      color: #999;
      opacity: 1;
    }
  }
`;

export const textEditorClassname = `rdg-text-editor ${textEditorInternalClassname}`;

export default function textTextEditor<TRow, TSummaryRow>({
  row,
  column,
  onRowChange,
  onClose
}: RenderEditCellProps<TRow, TSummaryRow>) {
  // Track the original value and which cell we're editing
  const originalValueRef = useRef<string | null>(null);
  const cellKeyRef = useRef<string | null>(null);
  
  const cellValue = row[column.key as keyof TRow];
  const inputValue = cellValue != null ? String(cellValue) : '';
  
  // Create a unique key for this cell to detect when we switch cells
  // Use column.key since row identity might not be stable
  const currentCellKey = column.key;
  
  // Reset original value when switching to a different cell
  if (cellKeyRef.current !== currentCellKey) {
    cellKeyRef.current = currentCellKey;
    originalValueRef.current = inputValue;
  }
  
  const handleRef = useCallback((input: HTMLInputElement | null) => {
    if (input) {
      input.focus();
      input.select();
    }
  }, []);
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const isCtrlOrCmd = event.ctrlKey || event.metaKey;
    
    // Ctrl+Z: Revert to original value (undo all changes in this edit session)
    if (isCtrlOrCmd && event.key === 'z' && !event.shiftKey) {
      event.preventDefault();
      event.stopPropagation();
      // Revert to original value
      if (originalValueRef.current !== null) {
        onRowChange({ ...row, [column.key]: originalValueRef.current });
      }
      return;
    }
    
    // Ctrl+Shift+Z or Ctrl+Y: Redo - prevent propagation to avoid zone-level redo
    // (No in-cell redo since we don't track intermediate states)
    if (isCtrlOrCmd && ((event.key === 'z' && event.shiftKey) || event.key === 'y')) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
  };
  
  return (
    <input
      ref={handleRef}
      className={textEditorClassname}
      value={inputValue}
      onChange={(event) => onRowChange({ ...row, [column.key]: event.target.value })}
      onKeyDown={handleKeyDown}
      onBlur={() => onClose(true, false)}
    />
  );
}
