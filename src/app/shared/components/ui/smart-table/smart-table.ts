import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';


import {
  BulkActionEvent,
  PageEvent,
  RowActionEvent,
  SortEvent,
  TableAction,
  TableColumn,
  TableMode,
} from './table-config.model';
import { Pagination } from 'src/app/stores/common.models';

@Component({
  selector: 'app-smart-table',
  imports: [CommonModule, FormsModule],
  templateUrl: './smart-table.html',
  styleUrl: './smart-table.scss',
})
export class SmartTable<T = any> {
  // ============ INPUTS ============

  /** Table mode: client (in-memory) or server (API-driven) */
  mode = input<TableMode>('server');

  /** CLIENT MODE: Full dataset for in-memory operations */
  data = input<T[]>([]);

  /** SERVER MODE: Current page data from API */
  pageData = input<T[]>([]);

  /** SERVER MODE: Pagination info from API */
  pagination = input<Pagination | null>(null);

  /** Column definitions */
  columns = input.required<TableColumn<T>[]>();

  /** Loading state */
  loading = input<boolean>(false);

  /** Enable search bar */
  searchable = input<boolean>(true);

  /** Enable row selection */
  selectable = input<boolean>(false);

  //** Current Selected Row Condition */
  rowSelectable = input<(row: T) => boolean>(() => true);

  /** Row actions (edit, delete, etc.) */
  rowActions = input<TableAction[]>([]);

  /** Search placeholder text */
  searchPlaceholder = input<string>('Search...');

  /** Empty state message */
  emptyMessage = input<string>('No data available');

  /** Page size options */
  pageSizeOptions = input<number[]>([10, 25, 50, 100]);

  // ============ OUTPUTS (Server Mode) ============

  /** Emitted when sort changes (server mode) */
  sortChange = output<SortEvent>();

  /** Emitted when page changes (server mode) */
  pageChange = output<PageEvent>();

  /** Emitted when search changes (server mode) - debounced */
  searchChange = output<string>();

  /** Emitted when row action is clicked */
  rowAction = output<RowActionEvent<T>>();

  /** Emitted when bulk action is performed */
  bulkAction = output<BulkActionEvent<T>>();

  selectedRowsChange = output<Set<number>>();

  // ============ INTERNAL STATE (Client Mode) ============

  protected searchTerm = signal('');
  protected currentPage = signal(0);
  protected pageSize = signal(10);
  protected sortBy = signal<string | null>(null);
  protected sortDirection = signal<'ASC' | 'DESC'>('ASC');
  protected selectedRows = signal<Set<number>>(new Set());

  // Search debounce timer
  private searchDebounceTimer: any;

  // ============ COMPUTED VALUES ============

  /** Visible columns only */
  protected visibleColumns = computed(() =>
    this.columns().filter((col) => col.visible !== false),
  );

  /** CLIENT MODE: Filtered data (after search) */
  private filteredData = computed(() => {
    if (this.mode() === 'server') return [];

    const search = this.searchTerm().toLowerCase().trim();
    if (!search) return this.data();

    return this.data().filter((row) => this.matchesSearch(row, search));
  });

  /** CLIENT MODE: Sorted data */
  private sortedData = computed(() => {
    if (this.mode() === 'server') return [];

    const data = [...this.filteredData()];
    const sortCol = this.sortBy();

    if (!sortCol) return data;

    return data.sort((a, b) => {
      const aVal = this.getNestedValue(a, sortCol);
      const bVal = this.getNestedValue(b, sortCol);

      let comparison = 0;
      if (aVal < bVal) comparison = -1;
      if (aVal > bVal) comparison = 1;

      return this.sortDirection() === 'ASC' ? comparison : -comparison;
    });
  });

  /** Display Selectable Data based on condition */
  isRowSelectable(row: T): boolean {
    return this.rowSelectable()(row);
  }

  /** Display data (paginated for client mode, direct for server mode) */
  protected displayData = computed(() => {
    if (this.mode() === 'server') {
      return this.pageData();
    }

    // Client mode: slice for pagination
    const sorted = this.sortedData();
    const start = this.currentPage() * this.pageSize();
    const end = start + this.pageSize();
    return sorted.slice(start, end);
  });

  /** Effective pagination (server from input, client computed) */
  protected effectivePagination = computed<Pagination | null>(() => {
    if (this.mode() === 'server') {
      return this.pagination();
    }

    // Client mode: compute pagination
    const filtered = this.filteredData();
    const totalElements = filtered.length;
    const totalPages = Math.ceil(totalElements / this.pageSize());
    const currentPage = this.currentPage();

    return {
      pageNumber: currentPage,
      pageSize: this.pageSize(),
      totalElements,
      totalPages,
      first: currentPage === 0,
      last: currentPage >= totalPages - 1,
      empty: totalElements === 0,
    };
  });

  /** Whether all visible rows are selected */
  protected allSelected(): boolean {
    const data = this.displayData();

    // Only consider selectable rows
    const selectableIndices = data
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => this.isRowSelectable(row))
      .map(({ index }) => index);

    if (selectableIndices.length === 0) return false;

    // Check if all selectable rows are currently selected
    return selectableIndices.every((i) => this.selectedRows().has(i));
  }

  /** Page numbers for pagination */
  protected pageNumbers = computed(() => {
    const pag = this.effectivePagination();
    if (!pag) return [];

    const totalPages = pag.totalPages;
    const current = pag.pageNumber + 1;
    const pages: (number | null)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (current > 3) {
        pages.push(null); // Ellipsis
      }

      const start = Math.max(2, current - 1);
      const end = Math.min(totalPages - 1, current + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (current < totalPages - 2) {
        pages.push(null); // Ellipsis
      }

      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  });

  // ============ CONSTRUCTOR ============

  constructor() {
    // Reset page when data changes in client mode
    effect(() => {
      if (this.mode() === 'client') {
        this.data(); // Track dependency
        this.currentPage.set(0);
      }
    });
  }

  // ============ SEARCH METHODS ============

  protected onSearchInput(value: string): void {
    if (this.mode() === 'client') {
      this.searchTerm.set(value);
      this.currentPage.set(0); // Reset to first page
    } else {
      // Server mode: debounce and emit
      clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = setTimeout(() => {
        this.searchChange.emit(value);
      }, 400);
    }
  }

  private matchesSearch(row: T, search: string): boolean {
    return this.visibleColumns().some((col) => {
      const value = this.getNestedValue(row, col.key);
      return String(value).toLowerCase().includes(search);
    });
  }

  // ============ SORT METHODS ============

  protected onSort(column: TableColumn<T>): void {
    if (!column.sortable) return;

    if (this.mode() === 'client') {
      // Client mode: update internal state
      if (this.sortBy() === column.key) {
        this.sortDirection.set(this.sortDirection() === 'ASC' ? 'DESC' : 'ASC');
      } else {
        this.sortBy.set(column.key);
        this.sortDirection.set('ASC');
      }
    } else {
      // Server mode: emit event
      const direction =
        this.sortBy() === column.key && this.sortDirection() === 'ASC'
          ? 'DESC'
          : 'ASC';

      this.sortBy.set(column.key);
      this.sortDirection.set(direction);

      this.sortChange.emit({
        sortBy: column.key,
        direction,
      });
    }
  }

  protected getSortIcon(column: TableColumn<T>): string {
    if (!column.sortable || this.sortBy() !== column.key) return '';
    return this.sortDirection() === 'ASC' ? '↑' : '↓';
  }

  // ============ PAGINATION METHODS ============

  protected onPageSizeChange(size: string): void {
    const newSize = parseInt(size, 10);

    if (this.mode() === 'client') {
      this.pageSize.set(newSize);
      this.currentPage.set(0);
    } else {
      this.pageChange.emit({ page: 0, size: newSize });
    }
  }

  protected onPageChange(page: number): void {
    if (this.mode() === 'client') {
      this.currentPage.set(page);
    } else {
      this.pageChange.emit({
        page,
        size: this.effectivePagination()?.pageSize || 10,
      });
    }
  }

  protected goToFirstPage(): void {
    this.onPageChange(0);
  }

  protected goToPreviousPage(): void {
    const pag = this.effectivePagination();
    if (pag && !pag.first) {
      this.onPageChange(pag.pageNumber - 1);
    }
  }

  protected goToNextPage(): void {
    const pag = this.effectivePagination();
    if (pag && !pag.last) {
      this.onPageChange(pag.pageNumber + 1);
    }
  }

  protected goToLastPage(): void {
    const pag = this.effectivePagination();
    if (pag) {
      this.onPageChange(pag.totalPages - 1);
    }
  }

  // ============ ROW ACTION METHODS ============

  protected onRowAction(action: string, row: T, rowIndex: number): void {
    this.rowAction.emit({ action, row, rowIndex });
  }

  protected shouldShowAction(action: TableAction, row: T): boolean {
    return !action.condition || action.condition(row);
  }

  // ============ SELECTION METHODS ============

  // Select Bulk Row Record
  protected toggleSelectAll(): void {

    const data = this.displayData();

    // Get only selectable rows with their indices
    const selectableRows = data
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => this.isRowSelectable(row));

    if (this.allSelected()) {
      // Deselect all selectable rows
      const newSelected = new Set(this.selectedRows());
      selectableRows.forEach(({ index }) => newSelected.delete(index));
      this.selectedRows.set(newSelected);
      this.bulkAction.emit({ action: 'deselectAll', rows: this.displayData() });

      const deselectedRowsData = selectableRows.map(({ row }) => row);
      this.bulkAction.emit({ action: 'deselectAll', rows: deselectedRowsData });

    } else {
      // Select all selectable rows
      const newSelected = new Set(this.selectedRows());
      selectableRows.forEach(({ index }) => newSelected.add(index));
      this.selectedRows.set(newSelected);

      const selectedRowsData = selectableRows.map(({ row }) => row);
      this.bulkAction.emit({ action: 'selectAll', rows: selectedRowsData });
    }

    // Emit updated selected rows
    this.selectedRowsChange.emit(this.selectedRows());
  }

  // Select Single Row Record
  protected toggleSelectRow(index: number): void {
    const selected = new Set(this.selectedRows());
    if (selected.has(index)) {
      selected.delete(index);
    } else {
      selected.add(index);
    }
    this.selectedRows.set(selected);

    const rowData = this.displayData()[index];

    this.bulkAction.emit({
      action: selected.has(index) ? 'select' : 'deselect',
      rows: [rowData],
    });

    this.selectedRowsChange.emit(this.selectedRows());
  }

  protected isRowSelected(index: number): boolean {
    return this.selectedRows().has(index);
  }

  // ============ UTILITY METHODS ============

  protected getCellValue(row: T, column: TableColumn<T>): string {
    const value = this.getNestedValue(row, column.key);

    if (column.format) {
      return column.format(value, row);
    }

    return value !== null && value !== undefined ? String(value) : '';
  }

  protected getCellClass(row: T, column: TableColumn<T>): string {
    if (typeof column.cellClass === 'function') {
      return column.cellClass(row);
    }
    return column.cellClass || '';
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc?.[part], obj);
  }

  protected getPageRange(): string {
    const pag = this.effectivePagination();
    if (!pag || pag.totalElements === 0) return '0-0 of 0';

    const start = pag.pageNumber * pag.pageSize + 1;
    const end = Math.min(
      (pag.pageNumber + 1) * pag.pageSize,
      pag.totalElements,
    );

    return `${start}-${end} of ${pag.totalElements}`;
  }

  // Expose Math for template
  protected Math = Math;
}
