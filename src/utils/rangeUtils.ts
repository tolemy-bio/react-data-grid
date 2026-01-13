import type { CellRange, CellRangeInfo } from '../types';

/**
 * Computes the CellRangeInfo for a given cell position within a range.
 * Returns info about whether the cell is in range and which edges it's on.
 */
export function getCellRangeInfo(
  rowIdx: number,
  colIdx: number,
  range: CellRange | undefined | null
): CellRangeInfo {
  if (!range) {
    return {
      isInRange: false,
      isRangeStart: false,
      isRangeEnd: false,
      isTopEdge: false,
      isBottomEdge: false,
      isLeftEdge: false,
      isRightEdge: false
    };
  }

  // Normalize the range bounds (handle selection in any direction)
  const minColIdx = Math.min(range.startIdx, range.endIdx);
  const maxColIdx = Math.max(range.startIdx, range.endIdx);
  const minRowIdx = Math.min(range.startRowIdx, range.endRowIdx);
  const maxRowIdx = Math.max(range.startRowIdx, range.endRowIdx);

  // Check if cell is within range
  const isInRange =
    rowIdx >= minRowIdx &&
    rowIdx <= maxRowIdx &&
    colIdx >= minColIdx &&
    colIdx <= maxColIdx;

  if (!isInRange) {
    return {
      isInRange: false,
      isRangeStart: false,
      isRangeEnd: false,
      isTopEdge: false,
      isBottomEdge: false,
      isLeftEdge: false,
      isRightEdge: false
    };
  }

  return {
    isInRange: true,
    isRangeStart: rowIdx === minRowIdx && colIdx === minColIdx,
    isRangeEnd: rowIdx === maxRowIdx && colIdx === maxColIdx,
    isTopEdge: rowIdx === minRowIdx,
    isBottomEdge: rowIdx === maxRowIdx,
    isLeftEdge: colIdx === minColIdx,
    isRightEdge: colIdx === maxColIdx
  };
}
