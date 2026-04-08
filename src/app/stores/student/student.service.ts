import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { Observable } from 'rxjs';


import { Student, StudentCreateRequest } from './student.model';
import { environment } from 'src/environments/environment.development';

@Injectable({
    providedIn: 'root',
})
export class StudentService {
    private http = inject(HttpClient);
    private api = environment.apiBaseUrl + '/students';

    getAllStudents(): Observable<Student[]> {
        return this.http.get<Student[]>(this.api);
    }

    createStudent(request: StudentCreateRequest): Observable<Student> {
        return this.http.post<Student>(this.api, request);
    }

    updateStudent(id: number, request: StudentCreateRequest): Observable<Student> {
        return this.http.put<Student>(`${this.api}/${id}`, request);
    }

    deleteStudent(id: number): Observable<void> {
        return this.http.delete<void>(`${this.api}/${id}`);
    }
}
