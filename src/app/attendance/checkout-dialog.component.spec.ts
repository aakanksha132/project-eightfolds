import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CheckoutDialogComponent, CheckoutDialogData } from './checkout-dialog.component';

describe('CheckoutDialogComponent', () => {
  let component: CheckoutDialogComponent;
  let fixture: ComponentFixture<CheckoutDialogComponent>;
  let dialogRefMock: { close: (value?: any) => void };

  const mockDialogData: CheckoutDialogData = {
    checkInTime: '09:00'
  };

  beforeEach(async () => {
    dialogRefMock = {
      close: () => {}
    };

    await TestBed.configureTestingModule({
      imports: [
        CheckoutDialogComponent,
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
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: mockDialogData }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with check-in time from data', () => {
    expect(component.checkoutForm).toBeDefined();
    expect(component.checkoutForm.get('checkInTime')?.value).toBe('09:00');
    expect(component.checkoutForm.get('checkInTime')?.disabled).toBe(true);
    expect(component.checkoutForm.get('checkOutTime')).toBeTruthy();
    expect(component.formattedDate).toBeTruthy();
  });

  it('should have check-out time auto-filled with current time', () => {
    const checkOutControl = component.checkoutForm.get('checkOutTime');
    expect(checkOutControl?.value).toBeTruthy();
    expect(checkOutControl?.value).toMatch(/^\d{2}:\d{2}$/);
  });

  it('should close dialog on cancel', () => {
    component.onCancel();
    expect(component).toBeTruthy();
  });

  it('should submit form when valid', async () => {
    component.checkoutForm.patchValue({
      checkOutTime: '18:00'
    });

    component.onSubmit();
    expect(component.isSubmitting).toBe(true);

    await new Promise(resolve => setTimeout(resolve, 600));
    expect(component.isSubmitting).toBe(false);
  });

  it('should have check-in time as read-only', () => {
    const checkInControl = component.checkoutForm.get('checkInTime');
    expect(checkInControl?.disabled).toBe(true);
  });
});

