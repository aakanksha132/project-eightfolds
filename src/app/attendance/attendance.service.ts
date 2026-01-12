import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';

export interface AttendanceRecord {
  date: Date;
  day: string;
  status: 'Present' | 'Absent';
  checkInTime: string;
  checkOutTime: string;
  workingHours: string;
  remarks?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private readonly STORAGE_KEY = 'attendanceRecords';
  private attendanceRecordsSubject = new BehaviorSubject<AttendanceRecord[]>([]);
  public attendanceRecords$: Observable<AttendanceRecord[]> = this.attendanceRecordsSubject.asObservable();
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      this.loadRecords();
    }
  }

  /**
   * Get all attendance records
   * @returns Array of attendance records
   */
  getRecords(): AttendanceRecord[] {
    return this.attendanceRecordsSubject.value;
  }
  loadRecords(): void {
    if (!this.isBrowser) {
      this.attendanceRecordsSubject.next([]);
      return;
    }
    try {
      const storedData = localStorage.getItem(this.STORAGE_KEY);
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        const records: AttendanceRecord[] = parsedData.map((record: any) => ({
          ...record,
          date: new Date(record.date)
        }));
        const validatedRecords = this.validateAndMarkAbsent(records);
        const sortedRecords = this.sortRecords(validatedRecords);
        this.attendanceRecordsSubject.next(sortedRecords);
        this.saveToStorage(sortedRecords);
        return;
      }
    } catch (error) {
      console.error('Error loading attendance data from localStorage:', error);
    }
    this.attendanceRecordsSubject.next([]);
  }

  /**
   * Validate records and mark as Absent if check-in is not done
   * @param records - Array of attendance records to validate
   * @returns Array of validated records with Absent status where applicable
   */
  private validateAndMarkAbsent(records: AttendanceRecord[]): AttendanceRecord[] {
    return records.map(record => {
      if (!record.checkInTime || record.checkInTime === '' || record.checkInTime === '-') {
        return {
          ...record,
          status: 'Absent',
          checkInTime: '-',
          checkOutTime: '-',
          workingHours: '-'
        };
      }
      return record;
    });
  }

  /**
   * Add a new attendance record
   * If a record for the same date exists, it will be replaced
   * @param record - Attendance record to add
   */
  addRecord(record: AttendanceRecord): void {
    const currentRecords = this.getRecords();
    const filteredRecords = currentRecords.filter(r => 
      r.date.toDateString() !== record.date.toDateString()
    );
    filteredRecords.unshift(record);
    const sortedRecords = this.sortRecords(filteredRecords);

    this.attendanceRecordsSubject.next(sortedRecords);
    this.saveToStorage(sortedRecords);
  }

  /**
   * Update an existing attendance record
   * @param date - Date of the record to update
   * @param updates - Partial record with fields to update
   */
  updateRecord(date: Date, updates: Partial<AttendanceRecord>): void {
    const currentRecords = [...this.getRecords()]; 
    const dateString = date.toDateString();
    
    const recordIndex = currentRecords.findIndex(r => 
      r.date.toDateString() === dateString
    );

    if (recordIndex !== -1) {
      const updatedRecords = [...currentRecords];
      updatedRecords[recordIndex] = {
        ...updatedRecords[recordIndex],
        ...updates
      };
      const sortedRecords = this.sortRecords(updatedRecords);

      this.attendanceRecordsSubject.next(sortedRecords);
      this.saveToStorage(sortedRecords);
    }
  }

  /**
   * Sort records by date in descending order (most recent first)
   * Returns a new array (does not mutate input)
   * @param records - Array of records to sort
   * @returns New sorted array
   */
  private sortRecords(records: AttendanceRecord[]): AttendanceRecord[] {
    return [...records].sort((a, b) => 
      b.date.getTime() - a.date.getTime()
    );
  }

  /**
   * Get today's attendance record
   * @returns Today's record or null if not found
   */
  getTodayRecord(): AttendanceRecord | null {
    const today = new Date().toDateString();
    return this.getRecords().find(r => 
      r.date.toDateString() === today
    ) || null;
  }

  /**
   * Save records to localStorage
   * @param records - Array of records to save (optional, defaults to current records)
   */
  saveToStorage(records?: AttendanceRecord[]): void {
    if (!this.isBrowser) {
      return;
    }

    try {
      const recordsToSave = records || this.getRecords();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(recordsToSave));
    } catch (error) {
      console.error('Error saving attendance data:', error);
    }
  }

  clearRecords(): void {
    if (!this.isBrowser) {
      this.attendanceRecordsSubject.next([]);
      return;
    }

    try {
      localStorage.removeItem(this.STORAGE_KEY);
      this.attendanceRecordsSubject.next([]);
    } catch (error) {
      console.error('Error clearing attendance data:', error);
    }
  }

  deleteTodayRecord(): void {
    const today = new Date().toDateString();
    const currentRecords = this.getRecords();
    
    const filteredRecords = currentRecords.filter(r => 
      r.date.toDateString() !== today
    );

    this.attendanceRecordsSubject.next(filteredRecords);
    this.saveToStorage(filteredRecords);
  }

  /**
   * Calculate working hours between check-in and check-out times
   * @param checkIn - Check-in time in HH:MM format
   * @param checkOut - Check-out time in HH:MM format
   * @returns Working hours in "Xh Ym" format or "-" if invalid
   */
  calculateWorkingHours(checkIn: string, checkOut: string): string {
    if (!checkIn || !checkOut || checkIn === '-' || checkOut === '-') {
      return '-';
    }
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(checkIn.trim()) || !timeRegex.test(checkOut.trim())) {
      return '-';
    }

    const [inHours, inMinutes] = checkIn.split(':').map(Number);
    const [outHours, outMinutes] = checkOut.split(':').map(Number);
    if (isNaN(inHours) || isNaN(inMinutes) || isNaN(outHours) || isNaN(outMinutes)) {
      return '-';
    }

    const checkInMinutes = inHours * 60 + inMinutes;
    const checkOutMinutes = outHours * 60 + outMinutes;
    const durationMinutes = checkOutMinutes - checkInMinutes;

    if (durationMinutes < 0) return 'Invalid';

    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    return `${hours}h ${minutes}m`;
  }

}

