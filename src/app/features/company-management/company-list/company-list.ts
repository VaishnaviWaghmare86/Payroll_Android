import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyService, Company } from '../../../core/services/company.service';
import { EmployeeService } from '../../employees/services/employee.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './company-list.html',
  styleUrl: './company-list.scss',
})
export class CompanyList implements OnInit {
  companies: Company[] = [];
  loading = false;
  error = '';
  
  // Search & Filters
  searchQuery: string = '';
  
  // Metrics
  totalEmployeesCount: number = 0;
  get totalCompanies(): number { return this.companies.length; }
  get activeCompanies(): number { return this.companies.filter(c => c.status === 'active').length; }
  get inactiveCompanies(): number { return this.companies.filter(c => c.status !== 'active').length; }
  get totalEmployees(): number { return this.totalEmployeesCount; }
  
  // Computed property for filtered companies
  get filteredCompanies(): Company[] {
    if (!this.searchQuery) return this.companies;
    const lowerQuery = this.searchQuery.toLowerCase();
    return this.companies.filter(c => 
      c.name?.toLowerCase().includes(lowerQuery) || 
      c.email?.toLowerCase().includes(lowerQuery) ||
      c.phone?.toLowerCase().includes(lowerQuery)
    );
  }
  
  newCompany: Partial<Company> = { name: '', email: '', status: 'active', phone: '', address: '' };
  showModal = false;
  isEditMode = false;

  constructor(
    private companyService: CompanyService,
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCompanies();
    this.loadEmployeesCount();
  }

  loadEmployeesCount(): void {
    this.employeeService.getAll({ page: 1, limit: 1 }).subscribe({
      next: (res) => {
        this.totalEmployeesCount = res.data.pagination.total;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Failed to load employee count')
    });
  }

  loadCompanies(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.companyService.getCompanies().subscribe({
      next: (res) => {
        this.companies = res.data.companies || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Failed to load companies';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openModal(): void {
    this.isEditMode = false;
    this.showModal = true;
    this.newCompany = { name: '', email: '', status: 'active', phone: '', address: '' };
    this.cdr.detectChanges();
  }
  
  editCompany(company: Company): void {
    this.isEditMode = true;
    this.showModal = true;
    this.newCompany = { ...company };
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.showModal = false;
    this.cdr.detectChanges();
  }

  saveCompany(): void {
    if (!this.newCompany.name || !this.newCompany.email) return;
    
    const obs$ = this.isEditMode && this.newCompany.id 
      ? this.companyService.updateCompany(this.newCompany.id, this.newCompany as Partial<Company>)
      : this.companyService.createCompany(this.newCompany as Company);
      
    obs$.subscribe({
      next: () => {
        this.loadCompanies();
        this.closeModal();
      },
      error: (err) => {
        this.error = `Failed to ${this.isEditMode ? 'update' : 'create'} company`;
        this.cdr.detectChanges();
      }
    });
  }

  deleteCompany(id: string): void {
    if(confirm('Are you sure you want to delete this company?')) {
      this.companyService.deleteCompany(id).subscribe({
        next: () => this.loadCompanies(),
        error: () => {
          this.error = 'Failed to delete company';
          this.cdr.detectChanges();
        }
      });
    }
  }
  
  // Helper to generate avatars
  getInitials(name: string): string {
    if (!name) return 'C';
    return name.substring(0, 2).toUpperCase();
  }
}
