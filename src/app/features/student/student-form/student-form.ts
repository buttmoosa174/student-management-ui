import { Component, inject, Input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dispatcher } from '@ngrx/signals/events';
import { SmartInput } from 'src/app/shared/components/ui/smart-input/smart-input';
import { Student, StudentCreateRequest, studentEvents, StudentStore } from 'src/app/stores/student';

@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule, SmartInput],
  templateUrl: './student-form.html',
  styleUrl: './student-form.scss',
})
export class StudentForm {

  private fb = inject(FormBuilder);
  private dispatcher = inject(Dispatcher);
  private store = inject(StudentStore);
  activeModal = inject(NgbActiveModal);

  /** Modal inputs */
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() student?: Student;

  loading = this.store.loading;
  error = this.store.error;

  studentForm = this.fb.group({
    course: ['', Validators.required],
    email: ['', Validators.required],
    name: ['', Validators.required],
  });

  ngOnInit(): void {
    if (this.mode === 'edit' && this.student) {
      this.studentForm.patchValue(this.student);
    }
  }

  onSubmit() {
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return
    }
    if (this.mode === 'edit' && this.student) {
      const request: StudentCreateRequest = {
        ...this.studentForm.value,
      } as StudentCreateRequest;

      this.dispatcher.dispatch(
        studentEvents.updateStudent({ id: this.student.id, request })
      );
    } else {
      const request: StudentCreateRequest = {
        ...this.studentForm.value,
      } as StudentCreateRequest;

      this.dispatcher.dispatch(studentEvents.createStudent(request));
    }
    this.activeModal.close(true);
  }

  onCancel() {
    this.activeModal.dismiss();
  }
}
