import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { Subscription } from 'rxjs';
import { AttendanceService, AttendanceRecord } from '../attendance/attendance.service';
import * as ExcelJS from 'exceljs';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    SidebarComponent
  ],
  templateUrl: './report.component.html',
  styleUrl: './report.component.scss',
})
export class ReportComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['date', 'day', 'status', 'checkInTime', 'remarks', 'checkOutTime', 'workingHours'];
  dataSource = new MatTableDataSource<AttendanceRecord>([]);
  attendanceRecords: AttendanceRecord[] = [];
  filteredRecords: AttendanceRecord[] = [];
  isSidebarOpen: boolean = SidebarComponent.isOpen;
  private sidebarSubscription?: Subscription;
  private startDateSubscription?: Subscription;
  private endDateSubscription?: Subscription;
  private attendanceSubscription?: Subscription;

  startDateFilter = new FormControl<Date | null>(null);
  endDateFilter = new FormControl<Date | null>(null);

  constructor(private attendanceService: AttendanceService) {}

  ngOnInit(): void {
    this.loadAttendanceData();
    this.attendanceSubscription = this.attendanceService.attendanceRecords$.subscribe(records => {
      this.attendanceRecords = records;
      this.applyFilter();
    });
    this.sidebarSubscription = SidebarComponent.stateChange$.subscribe(isOpen => {
      this.isSidebarOpen = isOpen;
    });
    this.isSidebarOpen = SidebarComponent.isOpen;
    this.startDateSubscription = this.startDateFilter.valueChanges.subscribe(() => {
      this.applyFilter();
    });

    this.endDateSubscription = this.endDateFilter.valueChanges.subscribe(() => {
      this.applyFilter();
    });
  }

  ngOnDestroy(): void {
    this.sidebarSubscription?.unsubscribe();
    this.startDateSubscription?.unsubscribe();
    this.endDateSubscription?.unsubscribe();
    this.attendanceSubscription?.unsubscribe();
  }

  loadAttendanceData(): void {
    this.attendanceService.loadRecords();
    this.attendanceRecords = this.attendanceService.getRecords();
    this.filteredRecords = [...this.attendanceRecords];
    this.dataSource.data = this.filteredRecords;
  }

  applyFilter(): void {
    const startDate = this.startDateFilter.value;
    const endDate = this.endDateFilter.value;

    if (!startDate && !endDate) {
      this.filteredRecords = [...this.attendanceRecords];
    } else {
      this.filteredRecords = this.attendanceRecords.filter(record => {
        const recordDate = new Date(record.date);
        recordDate.setHours(0, 0, 0, 0);

        let matchesStart = true;
        let matchesEnd = true;

        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          matchesStart = recordDate >= start;
        }

        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          matchesEnd = recordDate <= end;
        }

        return matchesStart && matchesEnd;
      });
    }

    this.dataSource.data = this.filteredRecords;
  }


  formatDateForTable(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  }

  getStatusClass(status: string): string {
    return status === 'Present' ? 'status-present' : 'status-absent';
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return new Date(date).toDateString() === today.toDateString();
  }

  async downloadReport(): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Attendance Report');
    const headers = ['Date', 'Day', 'Status', 'Check-in Time', 'Remarks', 'Check-out Time', 'Working Hours'];
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true, size: 12 };
    headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };
    this.filteredRecords.forEach(record => {
      const row = worksheet.addRow([
        this.formatDateForTable(record.date),
        record.day,
        record.status,
        record.checkInTime || '-',
        record.remarks || '-',
        record.checkOutTime || '-',
        record.workingHours || '-'
      ]);
      row.alignment = { vertical: 'middle' };
    });
    worksheet.columns = [
      { width: 30}, 
      { width: 20 }, 
      { width: 20 }, 
      { width: 30 }, 
      { width: 30 }, 
      { width: 30}, 
      { width: 30}  
    ];
    headerRow.height = 25;
    let filename = 'attendance-report';
    if (this.startDateFilter.value || this.endDateFilter.value) {
      const startStr = this.startDateFilter.value 
        ? new Date(this.startDateFilter.value).toISOString().split('T')[0] 
        : 'all';
      const endStr = this.endDateFilter.value 
        ? new Date(this.endDateFilter.value).toISOString().split('T')[0] 
        : 'all';
      filename = `attendance-report-${startStr}-to-${endStr}`;
    } else {
      filename = 'attendance-report-all';
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.xlsx`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  refreshReport(): void {
    this.startDateFilter.setValue(null);
    this.endDateFilter.setValue(null);
    this.filteredRecords = [...this.attendanceRecords];
    this.dataSource.data = this.filteredRecords;
  }
}
