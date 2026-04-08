import { computed, inject } from '@angular/core';

import { mapResponse } from '@ngrx/operators';
import {
    signalStore,
    withComputed,
    withMethods,
    withState,
} from '@ngrx/signals';
import {
    Events,
    on,
    withEventHandlers,
    withReducer,
} from '@ngrx/signals/events';
import { switchMap } from 'rxjs';
import { Student } from './student.model';
import { studentEvents } from './student.event';
import { StudentService } from './student.service';

interface StudentState {
    students: Student[];
    loading: boolean;
    error: unknown;
}

const initialState: StudentState = {
    students: [],
    loading: false,
    error: null,
};

export const StudentStore = signalStore(
    { providedIn: 'root' },

    withState(initialState),

    withComputed((state) => ({})),

    withMethods((store) => ({

    })),

    withReducer(
        on(studentEvents.loadStudents, (state) => ({
            ...state,
            loading: true,
            error: null,
        })),
        on(studentEvents.loadStudentsSuccess, ({ payload }, state) => ({
            ...state,
            students: payload,
            loading: false,
        })),
        on(studentEvents.loadStudentsFailed, ({ payload }, state) => ({
            ...state,
            error: payload.error,
            loading: false,
        })),

        // create Student
        on(studentEvents.createStudent, (state) => ({
            ...state,
            loading: true,
            error: null,
        })),
        on(studentEvents.createStudentSuccess, ({ payload }, state) => ({
            ...state,
            loading: false,
            students: [...state.students, payload],
        })),
        on(studentEvents.createStudentFailed, ({ payload }, state) => ({
            ...state,
            error: payload.error,
            loading: false,
        })),

        // update Student
        on(studentEvents.updateStudent, (state) => ({
            ...state,
            loading: true,
            error: null,
        })),
        on(studentEvents.updateStudentSuccess, ({ payload }, state) => ({
            ...state,
            loading: false,
            students: state.students.map(d =>
                d.id === payload.id ? { ...d, ...payload } : d),
        })),
        on(studentEvents.updateStudentFailed, ({ payload }, state) => ({
            ...state,
            error: payload.error,
            loading: false,
        })),

        // delete Student
        on(studentEvents.deleteStudent, (state) => ({
            ...state,
            loading: true,
            error: null,
        })),
        on(studentEvents.deleteStudentSuccess, ({ payload }, state) => ({
            ...state,
            loading: false,
            students: state.students.filter(s => s.id !== payload.id)  // remove deleted student
        })),
        on(studentEvents.deleteStudentFailed, ({ payload }, state) => ({
            ...state,
            error: payload.error,
            loading: false,
        })),

    ),

    withEventHandlers(

        (store, studentService: StudentService = inject(StudentService), events = inject(Events)) => ({
            loadStudents$: events.on(studentEvents.loadStudents).pipe(
                switchMap(() =>
                    studentService.getAllStudents().pipe(
                        mapResponse({
                            next: (response) => studentEvents.loadStudentsSuccess(response),
                            error: (error) => studentEvents.loadStudentsFailed({ error }),
                        }),
                    ),
                ),
            ),

            // create Student
            createStudent$: events.on(studentEvents.createStudent).pipe(
                switchMap(({ payload }) =>
                    studentService.createStudent(payload).pipe(
                        mapResponse({
                            next: (response) => studentEvents.createStudentSuccess(response),
                            error: (error) => studentEvents.createStudentFailed({ error }),
                        }),
                    ),
                ),
            ),

            // update Student
            updateStudent$: events.on(studentEvents.updateStudent).pipe(
                switchMap(({ payload }) =>
                    studentService.updateStudent(payload.id, payload.request).pipe(
                        mapResponse({
                            next: (response) => studentEvents.updateStudentSuccess(response),
                            error: (error) => studentEvents.updateStudentFailed({ error }),
                        }),
                    ),
                ),
            ),

            // delete Student
            deleteStudent$: events.on(studentEvents.deleteStudent).pipe(
                switchMap(({ payload }) =>
                    studentService.deleteStudent(payload.id).pipe(
                        mapResponse({
                            next: (response) => studentEvents.deleteStudentSuccess({ id: payload.id }),
                            error: (error) => studentEvents.deleteStudentFailed({ error }),
                        }),
                    ),
                ),
            ),
        }),
    ),
);
