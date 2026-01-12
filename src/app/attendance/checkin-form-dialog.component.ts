import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-checkin-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './checkin-form-dialog.component.html',
  styleUrls: ['./checkin-form-dialog.component.scss']
})
export class CheckInFormDialogComponent implements OnInit {
  checkInForm!: FormGroup;
  formattedDate: string = '';
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CheckInFormDialogComponent>
  ) {}

  ngOnInit(): void {
    const today = new Date();
    this.formattedDate = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(today);
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${hours}:${minutes}`;
    this.checkInForm = this.fb.group({
      checkInTime: [{ value: currentTime, disabled: true }],
      remarks: ['', [Validators.maxLength(500)]]
    });
  }
  timeValidator(control: any) {
    if (!control.value) {
      return null;
    }
    const timePattern = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timePattern.test(control.value) ? null : { pattern: true };
  }

  onSubmit(): void {
    if (this.checkInForm.valid) {
      this.isSubmitting = true;
      setTimeout(() => {
        const formRawValue = this.checkInForm.getRawValue();
        const formValue = {
          date: new Date(),
          checkInTime: formRawValue.checkInTime,
          remarks: this.checkInForm.value.remarks || ''
        };
        
        this.dialogRef.close(formValue);
      }, 500);
    } else {
      Object.keys(this.checkInForm.controls).forEach(key => {
        this.checkInForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

