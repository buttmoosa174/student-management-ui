export interface Student {
  id: number;
  course: string;
  email: string;
  name: string;
}

export interface StudentCreateRequest {
  course: string;
  email: string;
  name: string;
}



