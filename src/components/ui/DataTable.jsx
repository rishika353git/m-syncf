/**
 * Reusable data table: aligned columns, row hover, optional expand, badges.
 * Matches dashboard design system (dark theme, spacing 16/24px).
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { theme } from '../../theme';

const COLUMN_GAP = 24;
const ROW_PADDING_V = 16;
const ROW_PADDING_H = 24;

export function DataTable({
  columns,
  rows,
  getRowKey,
  renderExpand,
  emptyMessage = 'No data',
}) {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <div style={styles.wrap}>
      {/* Header */}
      <div style={styles.headerRow}>
        {columns.map((col) => (
          <div
            key={col.key}
            style={{
              ...styles.headerCell,
              flex: col.flex ?? (col.width ? `0 0 ${col.width}` : 1),
              minWidth: col.minWidth ?? 0,
            }}
          >
            {col.label}
          </div>
        ))}
        {renderExpand && <div style={{ ...styles.headerCell, flex: '0 0 40px', minWidth: 40 }} />}
      </div>

      {/* Rows */}
      {!rows || rows.length === 0 ? (
        <div style={styles.empty}>{emptyMessage}</div>
      ) : (
        rows.map((row, index) => {
          const key = getRowKey ? getRowKey(row) : row.id ?? index;
          const isExpanded = expandedId === key;
          const hasExpand = renderExpand && renderExpand(row);
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.02 }}
              style={styles.rowWrap}
            >
              <motion.div
                style={{
                  ...styles.row,
                  cursor: hasExpand ? 'pointer' : 'default',
                }}
                whileHover={{ background: theme.dark.surfaceHover }}
                transition={{ duration: 0.15 }}
                onClick={hasExpand ? () => setExpandedId(isExpanded ? null : key) : undefined}
              >
                {columns.map((col) => (
                  <div
                    key={col.key}
                    style={{
                      ...styles.cell,
                      flex: col.flex ?? (col.width ? `0 0 ${col.width}` : 1),
                      minWidth: col.minWidth ?? 0,
                      overflow: 'hidden',
                    }}
                    title={col.truncate && row[col.key] ? String(row[col.key]) : undefined}
                  >
                    {col.render ? col.render(row[col.key], row) : (
                      <span style={col.truncate ? styles.truncate : {}}>
                        {row[col.key] != null && row[col.key] !== '' ? String(row[col.key]) : '—'}
                      </span>
                    )}
                  </div>
                ))}
                {renderExpand && (
                  <div style={styles.expandIcon}>
                    {hasExpand ? (isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />) : null}
                  </div>
                )}
              </motion.div>
              <AnimatePresence>
                {isExpanded && hasExpand && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={styles.expandContent}
                  >
                    {renderExpand(row)}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })
      )}
    </div>
  );
}

const styles = {
  wrap: {
    borderTop: `1px solid ${theme.dark.border}`,
  },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    padding: `${ROW_PADDING_V}px ${ROW_PADDING_H}px`,
    gap: COLUMN_GAP,
    background: 'rgba(0,0,0,0.2)',
    borderBottom: `2px solid ${theme.dark.border}`,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
    color: theme.dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  headerCell: {
    overflow: 'hidden',
  },
  rowWrap: {
    borderBottom: `1px solid ${theme.dark.border}`,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    padding: `${ROW_PADDING_V}px ${ROW_PADDING_H}px`,
    gap: COLUMN_GAP,
    fontSize: theme.typography.fontSize.sm,
    color: theme.dark.text,
    transition: 'background 0.15s ease',
  },
  cell: {
    overflow: 'hidden',
  },
  truncate: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  expandIcon: {
    flex: '0 0 40px',
    minWidth: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: theme.dark.textMuted,
  },
  expandContent: {
    padding: theme.spacing[4],
    background: 'rgba(0,0,0,0.15)',
    borderTop: `1px solid ${theme.dark.border}`,
    fontSize: theme.typography.fontSize.sm,
    color: theme.dark.textSecondary,
    lineHeight: 1.5,
    overflow: 'hidden',
  },
  empty: {
    padding: theme.spacing[8],
    textAlign: 'center',
    color: theme.dark.textMuted,
    fontSize: theme.typography.fontSize.sm,
  },
};
