import initSqlJs, { type SqlJsStatic, type SqlValue } from "sql.js";
import type { SqlComparison, SqlQueryQuestion, SqlTestCase } from "./content-schema";

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs();
  }
  return sqlJsPromise;
}

export interface SqlExecutionResult {
  columns: string[];
  rows: SqlValue[][];
}

export interface SqlTestCaseFailure {
  testCase: string;
  reason: string;
}

function normalizeScalar(value: SqlValue, floatTolerance: number): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return `NUM:${String(value)}`;
    if (floatTolerance === 0) return `NUM:${value}`;
    return `NUM:${Math.round(value / Math.max(floatTolerance, 1e-12))}`;
  }
  if (value instanceof Uint8Array) {
    return `BLOB:${Buffer.from(value).toString("hex")}`;
  }
  return `STR:${String(value)}`;
}

function scalarsEqual(a: SqlValue, b: SqlValue, floatTolerance: number): boolean {
  if (a === null || a === undefined) return b === null || b === undefined;
  if (b === null || b === undefined) return false;
  if (typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) <= floatTolerance;
  }
  if (a instanceof Uint8Array && b instanceof Uint8Array) {
    return Buffer.from(a).equals(Buffer.from(b));
  }
  return a === b;
}

function normalizeRowSignature(row: SqlValue[], floatTolerance: number): string {
  return JSON.stringify(row.map((v) => normalizeScalar(v, floatTolerance)));
}

function formatRow(row: SqlValue[]): string {
  return JSON.stringify(
    row.map((v) => (v instanceof Uint8Array ? `<blob:${v.byteLength}>` : v)),
  );
}

/**
 * Compares an actual query result against a test case's expectedColumns/expectedRows
 * using the question's comparison rules. Shared by validate-content and future client grading.
 */
export function compareSqlResult(
  actual: SqlExecutionResult,
  expectedColumns: string[],
  expectedRows: SqlValue[][],
  comparison: SqlComparison,
): string | null {
  if (actual.columns.length !== expectedColumns.length) {
    return `Column count mismatch: got ${actual.columns.length} (${actual.columns.join(", ")}), expected ${expectedColumns.length} (${expectedColumns.join(", ")})`;
  }

  let reorderIndices: number[] | null = null;
  if (comparison.aliasStrict) {
    if (comparison.columnOrderMatters) {
      for (let i = 0; i < expectedColumns.length; i++) {
        if (actual.columns[i] !== expectedColumns[i]) {
          return `Column name mismatch at index ${i}: got "${actual.columns[i]}", expected "${expectedColumns[i]}"`;
        }
      }
    } else {
      const actualIndexByName = new Map(actual.columns.map((c, idx) => [c, idx]));
      reorderIndices = [];
      for (const expectedCol of expectedColumns) {
        const idx = actualIndexByName.get(expectedCol);
        if (idx === undefined) {
          return `Missing expected column "${expectedCol}" (got: ${actual.columns.join(", ")})`;
        }
        reorderIndices.push(idx);
      }
    }
  } else if (!comparison.columnOrderMatters) {
    const actualLower = new Map(actual.columns.map((c, idx) => [c.toLowerCase(), idx]));
    const maybeIndices: number[] = [];
    for (const expectedCol of expectedColumns) {
      const idx = actualLower.get(expectedCol.toLowerCase());
      if (idx === undefined) {
        maybeIndices.length = 0;
        break;
      }
      maybeIndices.push(idx);
    }
    if (maybeIndices.length === expectedColumns.length) {
      reorderIndices = maybeIndices;
    }
  }

  const alignedActualRows = reorderIndices
    ? actual.rows.map((r) => reorderIndices.map((idx) => r[idx]))
    : actual.rows;

  if (comparison.distinctRequired) {
    const uniqueCount = new Set(
      alignedActualRows.map((r) => normalizeRowSignature(r, comparison.floatTolerance)),
    ).size;
    if (uniqueCount !== alignedActualRows.length) {
      return `Result contains duplicate rows, but distinctRequired is true (${alignedActualRows.length} rows, ${uniqueCount} distinct)`;
    }
  }

  if (alignedActualRows.length !== expectedRows.length) {
    return `Row count mismatch: got ${alignedActualRows.length}, expected ${expectedRows.length}`;
  }

  if (comparison.orderMatters) {
    for (let r = 0; r < expectedRows.length; r++) {
      for (let c = 0; c < expectedColumns.length; c++) {
        if (!scalarsEqual(alignedActualRows[r][c], expectedRows[r][c], comparison.floatTolerance)) {
          return `Row ${r} mismatch: got ${formatRow(alignedActualRows[r])}, expected ${formatRow(expectedRows[r])}`;
        }
      }
    }
    return null;
  }

  // Order-insensitive matching supporting float tolerance safely (bucket check fallback to backtracking match).
  const unmatched = alignedActualRows.map((_, i) => i);
  for (let r = 0; r < expectedRows.length; r++) {
    const expRow = expectedRows[r];
    const matchPos = unmatched.findIndex((actualIdx) =>
      expRow.every((val, colIdx) =>
        scalarsEqual(alignedActualRows[actualIdx][colIdx], val, comparison.floatTolerance),
      ),
    );
    if (matchPos === -1) {
      return `Missing expected row ${formatRow(expRow)} in actual result (${alignedActualRows.length} row(s))`;
    }
    unmatched.splice(matchPos, 1);
  }

  return null;
}

export async function runSqlTestCase(
  schemaSql: string,
  testCase: SqlTestCase,
  querySql: string,
): Promise<SqlExecutionResult> {
  const SQL = await getSqlJs();
  const db = new SQL.Database();
  try {
    db.exec("PRAGMA foreign_keys = ON;");
    db.exec(schemaSql);
    db.exec(testCase.seedSql);
    const results = db.exec(querySql);
    if (results.length === 0) {
      return { columns: [], rows: [] };
    }
    const last = results[results.length - 1];
    return { columns: last.columns, rows: last.values };
  } finally {
    db.close();
  }
}

export async function validateSqlQueryQuestion(
  question: SqlQueryQuestion,
): Promise<SqlTestCaseFailure[]> {
  const failures: SqlTestCaseFailure[] = [];

  for (const tc of question.testCases) {
    try {
      const actual = await runSqlTestCase(question.schemaSql, tc, question.solutionSql);
      const err = compareSqlResult(actual, tc.expectedColumns, tc.expectedRows, question.comparison);
      if (err) {
        failures.push({ testCase: tc.name, reason: err });
      }
    } catch (error) {
      failures.push({
        testCase: tc.name,
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return failures;
}
