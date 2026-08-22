import { CommonModule } from '@angular/common';

import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, inject } from '@angular/core';

import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { NgbActiveModal, NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';

import { Subject, forkJoin } from 'rxjs';

import { takeUntil } from 'rxjs/operators';

import { Employee, EmployeeService } from '../services/employee-service';

@Component({
  selector: 'app-employee-modal',

  standalone: true,

  imports: [CommonModule, ReactiveFormsModule, NgbModalModule],

  templateUrl: './employee-modal.html',

  styleUrl: './employee-modal.css',
})
export class EmployeeModal implements OnInit, OnDestroy {
  private readonly formBuilder = inject(FormBuilder);

  private readonly employeeService = inject(EmployeeService);

  private readonly modalService = inject(NgbModal);

  readonly activeModal = inject(NgbActiveModal);

  private readonly destroy$ = new Subject<void>();

  // =========================================================
  // EDIT EMPLOYEE
  // =========================================================

  employee: Employee | null = null;

  // =========================================================
  // LOOKUP DATA
  // =========================================================

  departments: string[] = [];

  designations: string[] = [];

  employmentTypes: string[] = [];

  workLocations: string[] = [];

  bloodGroups: string[] = [];

  genders: string[] = [];

  workModes: string[] = [];

  maritalStatuses: string[] = [];

  skillsList: string[] = [];

  // =========================================================
  // FORM STATE
  // =========================================================

  selectedSkills: string[] = [];

  submitting = false;

  errorMessage = '';

  // =========================================================
  // FORM
  // IMPORTANT:
  // initialized in ngOnInit(), not constructor
  // =========================================================

  employeeForm!: FormGroup;

  @ViewChild('errorTemplate', { static: true })
  private readonly errorTemplate!: TemplateRef<unknown>;

  // =========================================================
  // GETTERS
  // =========================================================

  get isEditMode(): boolean {
    return !!this.employee?.id;
  }

  get formTitle(): string {
    return this.isEditMode ? 'Edit Employee' : 'Add Employee';
  }

  // =========================================================
  // NG ON INIT
  // =========================================================

  ngOnInit(): void {
    this.initializeForm();

    this.loadLookups();

    if (this.employee?.id) {
      this.loadEmployee(this.employee.id);
    }
  }

  // =========================================================
  // NG ON DESTROY
  // =========================================================

  ngOnDestroy(): void {
    this.destroy$.next();

    this.destroy$.complete();
  }

  // =========================================================
  // FORM INITIALIZATION
  // =========================================================

  private initializeForm(): void {
    this.employeeForm = this.formBuilder.nonNullable.group({
      firstName: ['', Validators.required],

      lastName: ['', Validators.required],

      email: ['', [Validators.required, Validators.email]],

      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],

      dob: ['', Validators.required],

      joiningDate: ['', Validators.required],

      salary: [0, [Validators.required, Validators.min(0)]],

      experienceYears: [0, [Validators.required, Validators.min(0)]],

      address: ['', Validators.required],

      zipCode: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],

      department: ['', Validators.required],

      designation: ['', Validators.required],

      employmentType: ['', Validators.required],

      workLocation: ['', Validators.required],

      bloodGroup: ['', Validators.required],

      gender: ['', Validators.required],

      workMode: ['', Validators.required],

      maritalStatus: ['', Validators.required],

      profilePicture: [''],

      resumeDocument: [''],

      isActive: [true],

      skills: ['', Validators.required],
    });
  }

  // =========================================================
  // LOOKUP APIS
  // =========================================================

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
    })
      .pipe(takeUntil(this.destroy$))

      .subscribe({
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

        error: () => {
          this.errorMessage = 'Unable to load form options. Please check json-server.';

          this.openErrorPopup(this.errorMessage);
        },
      });
  }

  // =========================================================
  // GET EMPLOYEE BY ID FOR EDIT
  // =========================================================

  private loadEmployee(id: string): void {
    this.employeeService

      .getEmployee(id)

      .pipe(takeUntil(this.destroy$))

      .subscribe({
        next: (employee) => {
          this.employee = employee;

          this.selectedSkills = [...(employee.skills ?? [])];

          this.employeeForm.patchValue({
            firstName: employee.firstName,

            lastName: employee.lastName,

            email: employee.email,

            phone: employee.phone,

            dob: employee.dob,

            joiningDate: employee.joiningDate,

            salary: employee.salary,

            experienceYears: employee.experienceYears,

            address: employee.address,

            zipCode: employee.zipCode,

            department: employee.department,

            designation: employee.designation,

            employmentType: employee.employmentType,

            workLocation: employee.workLocation,

            bloodGroup: employee.bloodGroup,

            gender: employee.gender,

            workMode: employee.workMode,

            maritalStatus: employee.maritalStatus,

            profilePicture: employee.profilePicture,

            resumeDocument: employee.resumeDocument,

            isActive: employee.isActive,

            skills: this.selectedSkills.join(', '),
          });
        },

        error: () => {
          this.errorMessage = 'Unable to load employee details.';

          this.openErrorPopup(this.errorMessage);
        },
      });
  }

  // =========================================================
  // VALIDATION
  // =========================================================

  isFieldInvalid(controlName: string): boolean {
    const control = this.employeeForm.get(controlName);

    return !!control && control.invalid && control.touched;
  }

  // =========================================================
  // SKILLS
  // =========================================================

  toggleSkill(skill: string, event: Event): void {
    const input = event.target as HTMLInputElement;

    const checked = input.checked;

    if (checked) {
      if (!this.selectedSkills.includes(skill)) {
        this.selectedSkills = [...this.selectedSkills, skill];
      }
    } else {
      this.selectedSkills = this.selectedSkills.filter((item) => item !== skill);
    }

    this.employeeForm.controls['skills'].setValue(this.selectedSkills.join(', '));

    this.employeeForm.controls['skills'].markAsTouched();
  }
  
  isSkillSelected(skill: string): boolean {
  return this.selectedSkills.includes(skill);
}


  // =========================================================
  // ADD / UPDATE
  // =========================================================

  submit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();

      return;
    }

    this.submitting = true;

    this.errorMessage = '';

    const value = this.employeeForm.getRawValue();

    const employeeData: Omit<Employee, 'id'> = {
      firstName: value.firstName,

      lastName: value.lastName,

      email: value.email,

      phone: value.phone,

      dob: value.dob,

      joiningDate: value.joiningDate,

      salary: value.salary,

      experienceYears: value.experienceYears,

      address: value.address,

      zipCode: value.zipCode,

      department: value.department,

      designation: value.designation,

      employmentType: value.employmentType,

      workLocation: value.workLocation,

      bloodGroup: value.bloodGroup,

      gender: value.gender,

      workMode: value.workMode,

      maritalStatus: value.maritalStatus,

      profilePicture: value.profilePicture,

      resumeDocument: value.resumeDocument,

      isActive: value.isActive,

      skills: this.selectedSkills,
    };

    const isUpdate = !!this.employee?.id;

    const request = isUpdate
      ? this.employeeService.updateEmployee(this.employee!.id!, employeeData)
      : this.employeeService.createEmployee(employeeData);

    request

      .pipe(takeUntil(this.destroy$))

      .subscribe({
        next: () => {
          this.submitting = false;

          const action = isUpdate ? 'update' : 'add';

          // Completely clear
          // the form before closing.
          this.resetForm();

          // Return result to parent.
          this.activeModal.close({
            action,
          });
        },

        error: (error) => {
          console.error('Employee save error:', error);

          this.submitting = false;

          this.errorMessage = isUpdate ? 'Unable to update employee.' : 'Unable to add employee.';

          this.openErrorPopup(this.errorMessage);
        },
      });
  }

  // =========================================================
  // COMPLETE FORM RESET
  // =========================================================

  resetForm(): void {
    if (!this.employeeForm) {
      return;
    }

    this.employee = null;

    this.selectedSkills = [];

    this.employeeForm.reset({
      firstName: '',

      lastName: '',

      email: '',

      phone: '',

      dob: '',

      joiningDate: '',

      salary: 0,

      experienceYears: 0,

      address: '',

      zipCode: '',

      department: '',

      designation: '',

      employmentType: '',

      workLocation: '',

      bloodGroup: '',

      gender: '',

      workMode: '',

      maritalStatus: '',

      profilePicture: '',

      resumeDocument: '',

      isActive: true,

      skills: '',
    });

    this.employeeForm.markAsPristine();

    this.employeeForm.markAsUntouched();
  }

  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {
    this.resetForm();

    this.activeModal.dismiss('cancel');
  }

  // =========================================================
  // ERROR POPUP
  // =========================================================

  private openErrorPopup(message: string): void {
    this.errorMessage = message;

    this.modalService.open(this.errorTemplate, {
      centered: true,
      size: 'sm',
    });
  }
}
