import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface CheckoutDialogData {
  checkInTime: string;
}

@Component({
  selector: 'app-checkout-dialog',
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
  templateUrl: './checkout-dialog.component.html',
  styleUrls: ['./checkout-dialog.component.scss']
})
export class CheckoutDialogComponent implements OnInit {
  checkoutForm!: FormGroup;
  formattedDate: string = '';
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CheckoutDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CheckoutDialogData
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
    this.checkoutForm = this.fb.group({
      checkInTime: [{ value: this.data.checkInTime || '', disabled: true }],
      checkOutTime: [{ value: currentTime, disabled: true }]
    });
  }

  onSubmit(): void {
    this.isSubmitting = true;
    setTimeout(() => {
      const formRawValue = this.checkoutForm.getRawValue();
      const formValue = {
        checkInTime: this.data.checkInTime,
        checkOutTime: formRawValue.checkOutTime
      };
      
      this.dialogRef.close(formValue);
    }, 500);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

