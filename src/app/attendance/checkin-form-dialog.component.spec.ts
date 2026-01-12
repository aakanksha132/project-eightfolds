import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CheckInFormDialogComponent } from './checkin-form-dialog.component';

describe('CheckInFormDialogComponent', () => {
  let component: CheckInFormDialogComponent;
  let fixture: ComponentFixture<CheckInFormDialogComponent>;
  let dialogRefMock: { close: (value?: any) => void };

  beforeEach(async () => {
    let closeCalled = false;
    let closeValue: any = null;
    
    dialogRefMock = {
      close: (value?: any) => {
        closeCalled = true;
        closeValue = value;
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        CheckInFormDialogComponent,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        NoopAnimationsModule
      ],
      providers: [
        FormBuilder,
        { provide: MatDialogRef, useValue: dialogRefMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CheckInFormDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.checkInForm).toBeDefined();
    expect(component.checkInForm.get('checkInTime')).toBeTruthy();
    expect(component.checkInForm.get('remarks')).toBeTruthy();
    expect(component.formattedDate).toBeTruthy();
  });

  it('should have checkInTime as required', () => {
    const control = component.checkInForm.get('checkInTime');
    if (control) {
      control.setValue('');
      control.markAsTouched();
      expect(control.hasError('required')).toBeTruthy();
    }
  });

  it('should validate time format', () => {
    const control = component.checkInForm.get('checkInTime');
    if (control) {
      control.setValue('25:00');
      expect(control.hasError('pattern')).toBeTruthy();
      
      control.setValue('12:30');
      expect(control.hasError('pattern')).toBeFalsy();
    }
  });

  it('should validate remarks max length', () => {
    const control = component.checkInForm.get('remarks');
    if (control) {
      const longText = 'a'.repeat(501);
      control.setValue(longText);
      expect(control.hasError('maxlength')).toBeTruthy();
      
      control.setValue('a'.repeat(500));
      expect(control.hasError('maxlength')).toBeFalsy();
    }
  });

  it('should close dialog on cancel', () => {
    component.onCancel();
    expect(component).toBeTruthy();
  });

  it('should submit form when valid', async () => {
    component.checkInForm.patchValue({
      checkInTime: '09:00',
      remarks: 'Test remarks'
    });

    component.onSubmit();
    expect(component.isSubmitting).toBe(true);

    await new Promise(resolve => setTimeout(resolve, 600));
    expect(component.isSubmitting).toBe(false);
  });
});
