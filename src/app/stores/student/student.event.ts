import { type } from '@ngrx/signals';
import { eventGroup } from '@ngrx/signals/events';
import { Student, StudentCreateRequest } from './student.model';

export const studentEvents = eventGroup({
  source: 'Student API',
  events: {
    // Load Student Events
    loadStudents: type<void>(),
    loadStudentsSuccess: type<Student[]>(),
    loadStudentsFailed: type<{ error: unknown }>(),

    // Create Student Events
    createStudent: type<StudentCreateRequest>(),
    createStudentSuccess: type<Student>(),
    createStudentFailed: type<{ error: unknown }>(),

    //update Student Events
    updateStudent: type<{ id: number; request: StudentCreateRequest }>(),
    updateStudentSuccess: type<Student>(),
    updateStudentFailed: type<{ error: unknown }>(),

    // Delete Student Events
    deleteStudent: type<{ id: number }>(),
    deleteStudentSuccess: type<{ id: number }>(),
    deleteStudentFailed: type<{ error: unknown }>(),
  },
});
