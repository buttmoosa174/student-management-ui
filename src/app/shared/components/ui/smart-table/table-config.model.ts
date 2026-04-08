import { TemplateRef } from "@angular/core";
import { Pagination } from "src/app/stores/common.models";


/**
 * Table display mode
 * - client: All data loaded, table handles search/sort/pagination internally
 * - server: Paginated data from API, emits events for parent to handle
 */
export type TableMode = "client" | "server";

/**
 * Column definition for table
 */
export interface TableColumn<T = any> {
  /** Unique key for the column (usually property name) */
  key: string;

  /** Display label for column header */
  label: string;

  /** Whether this column is sortable */
  sortable?: boolean;

  /** Fixed width for column */
  width?: string;

  /** Custom template for cell rendering */
  template?: TemplateRef<any>;

  /** CSS class for cells in this column */
  cellClass?: string | ((row: T) => string);

  /** CSS class for header cell */
  headerClass?: string;

  /** Format function to transform cell value */
  format?: (value: any, row: T) => string;

  /** Whether column is visible */
  visible?: boolean;

  /** Alignment for cell content */
  align?: "left" | "center" | "right";
}

/**
 * Sort event emitted when user clicks sortable column
 */
export interface SortEvent {
  sortBy: string;
  direction: "ASC" | "DESC";
}

/**
 * Page change event
 */
export interface PageEvent {
  page: number;
  size: number;
}

/**
 * Row action event (edit, delete, etc.)
 */
export interface RowActionEvent<T> {
  action: string;
  row: T;
  rowIndex: number;
}

/**
 * Bulk action event (for selected rows)
 */
export interface BulkActionEvent<T> {
  action: string;
  rows: T[];
}

/**
 * Configuration for table actions
 */
export interface TableAction {
  label: string;
  action: string;
  icon?: string;
  class?: string;
  condition?: (row: any) => boolean;
}

/**
 * Configuration for bulk actions
 */
export interface BulkAction {
  label: string;
  action: string;
  icon?: string;
  class?: string;
}

/**
 * Internal table state for client mode
 */
export interface TableState {
  searchTerm: string;
  currentPage: number;
  pageSize: number;
  sortBy: string | null;
  sortDirection: "ASC" | "DESC";
}

/**
 * Combined pagination info (server or computed client)
 */
export type TablePagination = Pagination | null;
