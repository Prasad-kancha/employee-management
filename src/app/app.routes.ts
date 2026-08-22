import { Routes } from '@angular/router';
import { Employeeform } from './employeeform/employeeform';
//import { EmployeeModal } from './employee-modal/employee-modal';

export const routes: Routes = [
	{ 
		path: '', 
		redirectTo: 'employee', 
		pathMatch: 'full' 
	},
	{ 
		path: 'employee', 
		component: Employeeform 
	},
	// { 
	// 	path: 'employeeform', 
	// 	component: EmployeeModal
	// }, 
	{ 
		path: '**', 
		redirectTo: 'employee' 
	},
];
