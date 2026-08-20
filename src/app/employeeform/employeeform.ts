import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Employee, EmployeeService } from '../services/employee-service';

@Component({
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-employeeform',
  styleUrl: './employeeform.css',
  templateUrl: './employeeform.html',
})
export class Employeeform implements OnInit {
  
  private readonly formBuilder = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);

  employees: Employee[] = [];
  editingId: string | null = null;
  loading = false;
  errorMessage = '';
  successMessage = '';
  selectedSkills: string[] = [];

  readonly employeeForm = this.formBuilder.nonNullable.group({
    firstName: ['', Validators.required], lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]], phone: ['', Validators.required],
    dob: ['', Validators.required], joiningDate: ['', Validators.required],
    salary: [0, [Validators.required, Validators.min(0)]], experienceYears: [0, [Validators.required, Validators.min(0)]],
    address: ['', Validators.required], zipCode: ['', Validators.required],
    department: ['Engineering', Validators.required], designation: ['', Validators.required],
    employmentType: ['Full-Time', Validators.required], workLocation: ['Bangalore', Validators.required],
    bloodGroup: ['O+', Validators.required], gender: ['Male', Validators.required],
    workMode: ['Hybrid', Validators.required], maritalStatus: ['Single', Validators.required],
    profilePicture: [''], resumeDocument: [''], isActive: [true], skills: [''],
  });

  departments: string[] = [];
  designations: string[] = [];
  employmentTypes: string[] = [];
  workLocations: string[] = [];
  bloodGroups: string[] = [];
  genders: string[] = [];
  workModes: string[] = [];
  maritalStatuses: string[] = [];
  skillsList: string[] = [];

  ngOnInit(): void {
    this.loadEmployees();
    this.loadLookups();
  }

  private loadLookups(): void {
    forkJoin({
      departments: this.employeeService.getDepartments(),
      designations: this.employeeService.getDesignations(),
      employmentTypes: this.employeeService.getEmploymentTypes(),
      workLocations: this.employeeService.getWorkLocations(),
      bloodGroups: this.employeeService.getBloodGroups(),
      genders: this.employeeService.getGenders(),
      workModes: this.employeeService.getWorkModes(),
      maritalStatuses: this.employeeService.getMaritalStatuses(),
      skillsList: this.employeeService.getSkillsList(),
    }).subscribe({
      next: (lookups) => {
        this.departments = lookups.departments.map((item) => item.name);
        this.designations = lookups.designations.map((item) => item.name);
        this.employmentTypes = lookups.employmentTypes.map((item) => item.name);
        this.workLocations = lookups.workLocations.map((item) => item.name);
        this.bloodGroups = lookups.bloodGroups.map((item) => item.name);
        this.genders = lookups.genders.map((item) => item.name);
        this.workModes = lookups.workModes.map((item) => item.name);
        this.maritalStatuses = lookups.maritalStatuses.map((item) => item.name);
        this.skillsList = lookups.skillsList.map((item) => item.name);
      },
      error: () => this.handleError('Unable to load form options. Is json-server running on port 3000?'),
    });
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getEmployees().subscribe({
      next: (employees) => { this.employees = employees; this.loading = false; },
      error: () => this.handleError('Unable to load employees. Is json-server running on port 3000?'),
    });
  }

  editEmployee(employee: Employee): void {
    this.editingId = employee.id ?? null;
    this.selectedSkills = [...(employee.skills ?? [])];
    this.employeeForm.patchValue({ ...employee, skills: (employee.skills ?? []).join(', ') });
    this.clearMessages();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteEmployee(employee: Employee): void {
    if (!employee.id || !window.confirm(`Delete ${employee.firstName} ${employee.lastName}?`)) return;
    this.employeeService.deleteEmployee(employee.id).subscribe({
      next: () => { this.employees = this.employees.filter((item) => item.id !== employee.id); this.successMessage = 'Employee deleted successfully.'; },
      error: () => this.handleError('Unable to delete the employee.'),
    });
  }

  submit(): void {
    if (this.employeeForm.invalid) { this.employeeForm.markAllAsTouched(); return; }
    const value = this.employeeForm.getRawValue();
    const employee = { ...value, skills: value.skills.split(',').map((skill) => skill.trim()).filter(Boolean) };
    const request = this.editingId
      ? this.employeeService.updateEmployee(this.editingId, employee)
      : this.employeeService.createEmployee(employee);
    request.subscribe({
      next: () => { this.successMessage = this.editingId ? 'Employee updated successfully.' : 'Employee created successfully.'; this.resetForm(); this.loadEmployees(); },
      error: () => this.handleError('Unable to save the employee.'),
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.selectedSkills = [];
    this.employeeForm.reset({ department: 'Engineering', employmentType: 'Full-Time', workLocation: 'Bangalore', bloodGroup: 'O+', gender: 'Male', workMode: 'Hybrid', maritalStatus: 'Single', isActive: true, salary: 0, experienceYears: 0 });
  }

  toggleSkill(skill: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedSkills = checked
      ? [...this.selectedSkills, skill]
      : this.selectedSkills.filter((item) => item !== skill);
    this.employeeForm.controls.skills.setValue(this.selectedSkills.join(', '));
  }

  private clearMessages(): void { this.errorMessage = ''; this.successMessage = ''; }
  private handleError(message: string): void { this.loading = false; this.errorMessage = message; this.successMessage = ''; }
}
