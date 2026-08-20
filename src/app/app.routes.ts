import { Routes } from '@angular/router';
import { Employeeform } from './employeeform/employeeform';

export const routes: Routes = [
	{ 
		path: '', 
		redirectTo: 'employee', 
		pathMatch: 'full' 
	},
	{ 
		path: 'employees', 
		component: Employeeform 
	},
	{ 
		path: 'employee', 
		component: Employeeform 
	}, 
	{ 
		path: '**', 
		redirectTo: 'employee' 
	},
];
