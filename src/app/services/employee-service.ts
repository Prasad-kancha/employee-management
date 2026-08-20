import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Employee {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  joiningDate: string;
  salary: number;
  experienceYears: number;
  address: string;
  zipCode: string;
  department: string;
  designation: string;
  employmentType: string;
  workLocation: string;
  bloodGroup: string;
  gender: string;
  workMode: string;
  maritalStatus: string;
  profilePicture: string;
  resumeDocument: string;
  isActive: boolean;
  skills: string[];
}

export interface LookupOption {
  id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })

export class EmployeeService {

  private readonly http = inject(HttpClient);
  
  private readonly apiUrl = 'http://localhost:3000/employees';

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  getDepartments(): Observable<LookupOption[]> { return this.getLookupOptions('departments'); }
  getDesignations(): Observable<LookupOption[]> { return this.getLookupOptions('designations'); }
  getEmploymentTypes(): Observable<LookupOption[]> { return this.getLookupOptions('employmentTypes'); }
  getWorkLocations(): Observable<LookupOption[]> { return this.getLookupOptions('workLocations'); }
  getBloodGroups(): Observable<LookupOption[]> { return this.getLookupOptions('bloodGroups'); }
  getGenders(): Observable<LookupOption[]> { return this.getLookupOptions('genders'); }
  getWorkModes(): Observable<LookupOption[]> { return this.getLookupOptions('workModes'); }
  getMaritalStatuses(): Observable<LookupOption[]> { return this.getLookupOptions('maritalStatuses'); }
  getSkillsList(): Observable<LookupOption[]> { return this.getLookupOptions('skillsList'); }

  getEmployee(id: string): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${id}`);
  }

  createEmployee(employee: Omit<Employee, 'id'>): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, employee);
  }

  updateEmployee(id: string, employee: Omit<Employee, 'id'>): Observable<Employee> {
    return this.http.put<Employee>(`${this.apiUrl}/${id}`, employee);
  }

  deleteEmployee(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private getLookupOptions(resource: string): Observable<LookupOption[]> {
    return this.http.get<LookupOption[]>(`http://localhost:3000/${resource}`);
  }
}
