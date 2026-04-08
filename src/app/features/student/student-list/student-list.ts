import { Component, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Dispatcher } from '@ngrx/signals/events';
import { SmartTable } from 'src/app/shared/components/ui/smart-table/smart-table';
import { RowActionEvent, TableAction, TableColumn } from 'src/app/shared/components/ui/smart-table/table-config.model';
import { Student, studentEvents, StudentStore } from 'src/app/stores/student';
import { StudentForm } from '../student-form/student-form';

@Component({
  selector: 'app-student-list',
  imports: [SmartTable],
  templateUrl: './student-list.html',
  styleUrl: './student-list.scss',
})
export class StudentList {

  private dispatcher = inject(Dispatcher);
  private store = inject(StudentStore);
  private modalService = inject(NgbModal);

  students = this.store.students;

  loading = this.store.loading;

  leaveRequests: any[] = [];

  // -------------------- Table Configuration --------------------
  Columns: TableColumn<any>[] = [
    { key: 'course', label: 'Course' },
    { key: 'email', label: 'Email' },
    { key: 'name', label: 'Name' }
  ];

  openEditModal(student: Student) {
    const modalRef = this.modalService.open(StudentForm, {
      backdrop: 'static',
    });

    modalRef.componentInstance.mode = 'edit';
    modalRef.componentInstance.student = student;

    modalRef.result.then(() => {
      this.refreshData();
    }).catch(() => { });
  }
  
  openDeleteModal(student: Student) {
    if (confirm('Are you sure you want to delete this student?')) {
      this.dispatcher.dispatch(studentEvents.deleteStudent({ id: student.id }));
    }
  }
  

  onRowAction(event: RowActionEvent<Student>) {
    if (event.action === 'edit') {
      this.openEditModal(event.row);
    }
    if (event.action === 'delete') {
      this.openDeleteModal(event.row);
    }
  }

  refreshData() {
    this.dispatcher.dispatch(studentEvents.loadStudents());
  }

  ngOnInit(): void {
    this.refreshData();
  }

  openCreateModal(): void {
    const modalRef = this.modalService.open(StudentForm, {
      backdrop: 'static',
    });

    modalRef.componentInstance.mode = 'create';

    modalRef.result.then(() => {
      this.refreshData();
    }).catch(() => { });
  }

  rowActions: TableAction[] = [
    {
      action: 'edit',
      label: 'Edit',
      icon: 'fa fa-edit',
      class: 'btn btn-xs btn-outline-info'
    },
    {
      action: 'delete',
      label: 'Delete',
      icon: 'fa fa-trash',
      class: 'btn btn-xs btn-outline-danger'
    }
  ];

}