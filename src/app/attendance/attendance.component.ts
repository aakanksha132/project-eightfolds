import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { Subscription } from 'rxjs';
import { CheckInFormDialogComponent } from './checkin-form-dialog.component';
import { CheckoutDialogComponent } from './checkout-dialog.component';
import { AttendanceService, AttendanceRecord } from './attendance.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDialogModule,
    SidebarComponent
  ],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss',
})
export class AttendanceComponent implements OnInit, OnDestroy {
  currentTime: string = '';
  formattedDate: string = '';
  isCheckedIn: boolean = false;
  todayCheckInTime: string = '';
  todayCheckOutTime: string = '';
  isSidebarOpen: boolean = SidebarComponent.isOpen;
  presentStatColorClass: string = '';
  
  chartData: { day: string; time: number; label: string }[] = [];
  maxChartValue: number = 24;

  attendanceRecords: AttendanceRecord[] = [];
  private sidebarSubscription?: Subscription;
  private attendanceSubscription?: Subscription;

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private attendanceService: AttendanceService,
    private cdr: ChangeDetectorRef
  ) {
    this.formattedDate = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date());
  }

  ngOnInit(): void {
    this.updateCurrentTime();
    setInterval(() => this.updateCurrentTime(), 1000);
    this.loadAttendanceData();
    this.checkTodayStatus();
    this.updatePresentStatColor();
    this.attendanceSubscription = this.attendanceService.attendanceRecords$.subscribe(records => {
      this.attendanceRecords = records;
      this.checkTodayStatus();
      this.prepareChartData();
      this.calculateAverageWorkingHours();
      this.updatePresentStatColor();
      this.cdr.markForCheck();
    });
    this.sidebarSubscription = SidebarComponent.stateChange$.subscribe(isOpen => {
      this.isSidebarOpen = isOpen;
    });
    this.isSidebarOpen = SidebarComponent.isOpen;
  }

  ngOnDestroy(): void {
    this.sidebarSubscription?.unsubscribe();
    this.attendanceSubscription?.unsubscribe();
  }

  updateCurrentTime(): void {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    this.currentTime = `${hours}:${minutes}:${seconds}`;
  }

  checkTodayStatus(): void {
    const todayRecord = this.attendanceService.getTodayRecord();
    
    if (todayRecord && todayRecord.checkInTime && todayRecord.checkInTime !== '-') {
      this.isCheckedIn = true;
      this.todayCheckInTime = todayRecord.checkInTime;
      if (todayRecord.checkOutTime && todayRecord.checkOutTime !== '-') {
        this.todayCheckOutTime = todayRecord.checkOutTime;
      } else {
        this.todayCheckOutTime = '';
      }
    } else {
      this.isCheckedIn = false;
      this.todayCheckInTime = '';
      this.todayCheckOutTime = '';
    }
    this.updatePresentStatColor();
  }

  loadAttendanceData(): void {
    this.attendanceService.loadRecords();
    this.attendanceRecords = this.attendanceService.getRecords();
  }

  prepareChartData(): void {
    const last7Days = this.attendanceRecords
      .filter(r => r.status === 'Present' && r.checkInTime && r.checkInTime !== '-')
      .slice(0, 7)
      .reverse();

    this.chartData = last7Days.map(record => {
      let timeInHours = 0;
      if (record.checkInTime && record.checkInTime !== '-') {
        try {
          const timeParts = record.checkInTime.split(':');
          if (timeParts.length === 2) {
            const hours = parseInt(timeParts[0], 10);
            const minutes = parseInt(timeParts[1], 10);
            if (!isNaN(hours) && !isNaN(minutes)) {
              timeInHours = hours + minutes / 60;
            }
          }
        } catch (error) {
          timeInHours = 0;
        }
      }
      return {
        day: this.formatDateShort(record.date),
        time: timeInHours,
        label: record.checkInTime
      };
    });
    if (this.chartData.length > 0) {
      this.maxChartValue = Math.max(...this.chartData.map(d => d.time), 10);
      this.maxChartValue = Math.ceil(this.maxChartValue) + 2;
    }
  }

  formatDateShort(date: Date): string {
    return new Intl.DateTimeFormat('en-US', { 
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    }).format(date);
  }

  getCheckInPercentage(time: number): number {
    return (time / this.maxChartValue) * 100;
  }

  openCheckInForm(): void {
    if (this.isCheckedIn && !this.todayCheckOutTime) {
      this.snackBar.open('You have already checked in today!', 'Close', {
        duration: 3000,
        panelClass: ['warning-snackbar']
      });
      return;
    }
    const dialogRef = this.dialog.open(CheckInFormDialogComponent, {
      width: '500px',
      disableClose: true,
      panelClass: 'checkin-dialog-panel'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.processCheckIn(result);
      }
    });
  }

  processCheckIn(formData: any): void {
    if (!formData || !formData.checkInTime) {
      return; 
    }

    const checkInTime = formData.checkInTime;
    const remarks = formData.remarks || ''; 
    this.isCheckedIn = true;
    this.todayCheckInTime = checkInTime;
    this.todayCheckOutTime = '';
    const today = new Date();
    const todayRecord: AttendanceRecord = {
      date: today,
      day: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(today),
      status: 'Present',
      checkInTime: checkInTime,
      checkOutTime: '-',
      workingHours: '-',
      remarks: remarks
    };
    this.attendanceService.addRecord(todayRecord);
  }
  checkIn(): void {
    this.openCheckInForm();
  }

  checkOut(): void {
    if (!this.isCheckedIn) {
      this.snackBar.open('Please check in first!', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    if (this.todayCheckOutTime && this.todayCheckOutTime !== '-') {
      this.snackBar.open('You have already checked out today!', 'Close', {
        duration: 3000,
        panelClass: ['warning-snackbar']
      });
      return;
    }
    let checkInTime = this.todayCheckInTime;
    
    if (!checkInTime || checkInTime === '-' || checkInTime === 'Not checked in') {
      const today = new Date().toDateString();
      const todayRecord = this.attendanceRecords.find(r => 
        new Date(r.date).toDateString() === today &&
        r.checkInTime &&
        r.checkInTime !== '-'
      );

      if (todayRecord && todayRecord.checkInTime) {
        checkInTime = todayRecord.checkInTime;
      } else {
        this.snackBar.open('Check-in time not found!', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        return;
      }
    }
    const dialogRef = this.dialog.open(CheckoutDialogComponent, {
      width: '500px',
      disableClose: true,
      panelClass: 'checkout-dialog-panel',
      data: {
        checkInTime: checkInTime
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.processCheckOut(result);
      }
    });
  }

  processCheckOut(formData: any): void {
    const checkOutTime = formData.checkOutTime;
    this.todayCheckOutTime = checkOutTime;
    const today = new Date();
    const todayRecord = this.attendanceService.getTodayRecord();

    if (todayRecord) {
      const workingHours = this.attendanceService.calculateWorkingHours(
        todayRecord.checkInTime,
        checkOutTime
      );
      this.attendanceService.updateRecord(today, {
        checkOutTime: checkOutTime,
        workingHours: workingHours
      });
    }

    this.snackBar.open(`Checked out at ${checkOutTime}`, 'Close', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }
  resetTodayRecord(): void {
    this.attendanceService.deleteTodayRecord();
    this.isCheckedIn = false;
    this.todayCheckInTime = '';
    this.todayCheckOutTime = '';
    this.checkTodayStatus();
    this.prepareChartData();
    this.updatePresentStatColor();
    
    this.snackBar.open('Today\'s record has been reset. You can check in again.', 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }


  calculateAverageWorkingHours(): string {
    const presentRecords = this.attendanceRecords.filter(r => 
      r.status === 'Present' && r.workingHours !== '-' && r.workingHours !== '0h'
    );

    if (presentRecords.length === 0) return '0h';

    let totalMinutes = 0;
    presentRecords.forEach(record => {
      const [hours, minutes] = record.workingHours.replace('m', '').split('h').map(s => parseInt(s.trim()) || 0);
      totalMinutes += hours * 60 + minutes;
    });

    const avgMinutes = Math.floor(totalMinutes / presentRecords.length);
    const avgHours = Math.floor(avgMinutes / 60);
    const avgMins = avgMinutes % 60;

    return `${avgHours}h ${avgMins}m`;
  }

  getStats(): { total: number; present: number; absent: number; avgHours: string } {
    const present = this.attendanceRecords.filter(r => r.status === 'Present').length;
    const absent = this.attendanceRecords.filter(r => r.status === 'Absent').length;
    const total = this.attendanceRecords.length;
    const avgHours = this.calculateAverageWorkingHours();

    return { total, present, absent, avgHours };
  }

  getBarColor(time: number): string {
    if (time < 10) {
      return 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)';
    } else if (time < 10.5) {
      return 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)'; 
    } else {
      return 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)'; 
    }
  }

  updatePresentStatColor(): void {
    const today = new Date().toDateString();
    const todayRecord = this.attendanceRecords.find(r => {
      const recordDate = new Date(r.date).toDateString();
      return recordDate === today;
    });
    const checkInTime = todayRecord?.checkInTime || this.todayCheckInTime;
    
    if (!checkInTime || checkInTime === '-' || checkInTime === 'Not checked in') {
      this.presentStatColorClass = '';
      return;
    }
    try {
      const timeParts = checkInTime.trim().split(':');
      if (timeParts.length !== 2) {
        this.presentStatColorClass = '';
        return;
      }
      
      const hours = parseInt(timeParts[0], 10);
      const minutes = parseInt(timeParts[1], 10);
      
      if (isNaN(hours) || isNaN(minutes)) {
        this.presentStatColorClass = '';
        return;
      }
      
      const timeInHours = hours + (minutes / 60);

      if (timeInHours < 10) {
        this.presentStatColorClass = 'present-green'; 
      } else if (timeInHours >= 10 && timeInHours < 10.5) {
        this.presentStatColorClass = 'present-orange'; 
      } else {
        this.presentStatColorClass = 'present-red'; 
      }
    } catch (error) {
      this.presentStatColorClass = '';
    }
  }

  getCheckInColorClass(): string {
    return this.presentStatColorClass;
  }
}
