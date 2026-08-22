import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, TemplateRef, ViewChild, inject } from '@angular/core';

import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';

import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { Employee, EmployeeService } from '../services/employee-service';

import { EmployeeModal } from '../employee-modal/employee-modal';

@Component({
  selector: 'app-employeeform',
  standalone: true,
  imports: [CommonModule, NgbModalModule],
  templateUrl: './employeeform.html',
  styleUrl: './employeeform.css',
})
export class Employeeform implements OnInit, OnDestroy {
  private readonly employeeService = inject(EmployeeService);

  private readonly modalService = inject(NgbModal);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly destroy$ = new Subject<void>();

  @ViewChild('confirmTemplate', { static: true })
  private readonly confirmTemplate!: TemplateRef<unknown>;

  @ViewChild('messageTemplate', { static: true })
  private readonly messageTemplate!: TemplateRef<unknown>;

  employees: Employee[] = [];

  loading = false;

  errorMessage = '';

  popupMessage = '';

  popupType: 'success' | 'error' = 'success';

  pendingDeleteEmployee: Employee | null = null;

  private popupTimer?: ReturnType<typeof setTimeout>;

  // =========================================================
  // LIFECYCLE
  // =========================================================

  ngOnInit(): void {
    this.loadEmployees();
  }

  ngOnDestroy(): void {
    this.destroy$.next();

    this.destroy$.complete();

    if (this.popupTimer) {
      clearTimeout(this.popupTimer);
    }
  }

  // =========================================================
  // GET EMPLOYEES
  // =========================================================

  loadEmployees(): void {
    this.loading = true;

    this.errorMessage = '';

    this.employeeService
      .getEmployees()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (employees) => {
          this.employees = employees;

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: () => {
          this.loading = false;

          this.errorMessage = 'Unable to load employees. Please check json-server on port 3000.';

          this.openMessagePopup(this.errorMessage, 'error');
           this.cdr.detectChanges();
        },
      });
  }

  // =========================================================
  // ADD EMPLOYEE MODAL
  // =========================================================

  addEmployee(): void {
    const modalRef = this.modalService.open(EmployeeModal, {
      size: 'xl',
      centered: true,
      scrollable: true,
      backdrop: 'static',
    });

    modalRef.result.then(
      (result) => {
        if (result?.action === 'add') {
          // Required:
          // After Add → GET /employees
          this.loadEmployees();

          this.openMessagePopup('Employee added successfully.', 'success');
        }
      },

      () => {
        // Modal dismissed.
      },
    );
  }

  // =========================================================
  // EDIT EMPLOYEE MODAL
  // =========================================================

  editEmployee(employee: Employee): void {
    const modalRef = this.modalService.open(EmployeeModal, {
      size: 'xl',
      centered: true,
      scrollable: true,
      backdrop: 'static',
    });

    modalRef.componentInstance.employee = employee;

    modalRef.result.then(
      (result) => {
        if (result?.action === 'update') {
          // Required:
          // After Update → GET /employees
          this.loadEmployees();

          this.openMessagePopup('Employee updated successfully.', 'success');
        }
      },

      () => {
        // Modal dismissed.
      },
    );
  }

  // =========================================================
  // DELETE CONFIRMATION
  // =========================================================

  deleteEmployee(employee: Employee): void {
    if (!employee.id) {
      return;
    }

    this.pendingDeleteEmployee = employee;

    const modalRef = this.modalService.open(this.confirmTemplate, {
      centered: true,
      size: 'sm',
      backdrop: 'static',
    });

    modalRef.result.then(
      (confirmed) => {
        if (confirmed === true) {
          this.performDelete(employee);
        }

        this.pendingDeleteEmployee = null;
      },

      () => {
        this.pendingDeleteEmployee = null;
      },
    );
  }

  // =========================================================
  // DELETE API
  // =========================================================

  private performDelete(employee: Employee): void {
    if (!employee.id) {
      return;
    }

    this.employeeService
      .deleteEmployee(employee.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Required:
          // After Delete → GET /employees
          this.loadEmployees();

          this.openMessagePopup('Employee deleted successfully.', 'success');
        },

        error: () => {
          this.errorMessage = 'Unable to delete the employee.';

          this.openMessagePopup(this.errorMessage, 'error');
        },
      });
  }

  // =========================================================
  // SUCCESS / ERROR POPUP
  // =========================================================

  private openMessagePopup(message: string, type: 'success' | 'error'): void {
    this.popupMessage = message;

    this.popupType = type;

    const modalRef = this.modalService.open(this.messageTemplate, {
      centered: true,
      size: 'sm',
    });

    if (this.popupTimer) {
      clearTimeout(this.popupTimer);
    }

    this.popupTimer = setTimeout(() => {
      modalRef.dismiss();
    }, 1800);
  }

  // =========================================================
  // TABLE TRACKING
  // =========================================================

  trackByEmployeeId(index: number, employee: Employee): string | number {
    return employee.id ?? index;
  }
}
