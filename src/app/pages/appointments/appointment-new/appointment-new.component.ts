import {
    Component,
    OnInit
} from '@angular/core';
import {
    AbstractControl,
    FormBuilder,
    FormGroup,
    ValidationErrors,
    Validators
} from '@angular/forms';
import {
    ActivatedRoute,
    Router
} from '@angular/router';

type AppointmentMode = 'create' | 'edit' | 'reschedule';

type Option<T = any> = { label: string; value: T };

@Component({
  selector: 'app-appointment-new',
  templateUrl: './appointment-new.component.html',
  styleUrls: ['./appointment-new.component.scss'], // optional if you have it
})
export class AppointmentNewComponent implements OnInit {
  // ✅ IMPORTANT: union includes 'reschedule' to fix NG7
  mode: AppointmentMode = 'create';

  appointmentForm!: FormGroup;

  isSaving = false;

  minDate = new Date();

  appointmentTypes: Option<string>[] = [
    { label: 'Whole Blood', value: 'whole_blood' },
    { label: 'Platelets', value: 'platelets' },
    { label: 'Plasma', value: 'plasma' },
  ];

  timeSlots: Option<string>[] = this.buildTimeSlots('08:00', '17:00', 30);
  endTimeSlots: Option<string>[] = this.timeSlots;

  private readonly allowedModes = new Set<AppointmentMode>([
    'create',
    'edit',
    'reschedule',
  ]);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.mode = this.parseMode(
      this.route.snapshot.queryParamMap.get('mode') ??
        this.route.snapshot.paramMap.get('mode'),
    );

    this.buildForm();

    // Example: if edit/reschedule route provides id
    const appointmentId =
      this.route.snapshot.queryParamMap.get('id') ??
      this.route.snapshot.paramMap.get('id');

    if (appointmentId) {
      this.appointmentForm.patchValue({ appointmentId });
      // If you have mock data loader, call it here.
      // this.loadMockAppointment(appointmentId);
    }

    // Keep end-time dropdown DRY: filter based on start time
    this.appointmentForm.get('startTime')?.valueChanges.subscribe((v) => {
      this.endTimeSlots = this.filterEndSlots(v);
      // If endTime is now invalid (before start), clear it
      const end = this.appointmentForm.get('endTime')?.value;
      if (end && !this.isAfter(end, v)) {
        this.appointmentForm.get('endTime')?.setValue(null);
      }
      this.appointmentForm.updateValueAndValidity({ emitEvent: false });
    });

    // Also update validator on endTime changes
    this.appointmentForm.get('endTime')?.valueChanges.subscribe(() => {
      this.appointmentForm.updateValueAndValidity({ emitEvent: false });
    });
  }

  private buildForm(): void {
    this.appointmentForm = this.fb.group(
      {
        appointmentId: [{ value: '', disabled: this.mode === 'create' }],
        donorId: ['', [Validators.required, Validators.minLength(3)]],
        donorName: ['', [Validators.required, Validators.minLength(2)]],
        appointmentType: [null, [Validators.required]],
        isFirstTime: [false],

        date: [null, [Validators.required]],
        startTime: [null, [Validators.required]],
        endTime: [null, [Validators.required]],

        status: [{ value: 'pending', disabled: true }],
        notes: [''],
      },
      { validators: [this.timeRangeValidator] },
    );

    // If create: no id/status fields shown by design; keep defaults
    if (this.mode === 'create') {
      this.appointmentForm.get('appointmentId')?.disable({ emitEvent: false });
      this.appointmentForm.get('status')?.disable({ emitEvent: false });
    } else {
      // edit/reschedule: show ID + status fields
      this.appointmentForm.get('appointmentId')?.enable({ emitEvent: false });
      this.appointmentForm.get('status')?.disable({ emitEvent: false }); // read-only UI
    }
  }

  // ─────────────────────────────────────────────
  // Template helpers
  // ─────────────────────────────────────────────

  isFieldInvalid(name: string): boolean {
    const c = this.appointmentForm.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  getFieldError(name: string): string {
    const c = this.appointmentForm.get(name);
    if (!c || !c.errors) return 'Invalid value';

    if (c.errors['required']) return 'This field is required';
    if (c.errors['minlength']) return `Minimum ${c.errors['minlength'].requiredLength} characters`;
    return 'Invalid value';
  }

  // ─────────────────────────────────────────────
  // Actions
  // ─────────────────────────────────────────────

  onCancel(): void {
    // adjust to your route
    this.router.navigate(['/appointments']);
  }

  onSave(): void {
    this.appointmentForm.markAllAsTouched();

    if (this.appointmentForm.invalid) return;

    this.isSaving = true;

    // Get full value including disabled controls (appointmentId/status)
    const payload = this.appointmentForm.getRawValue();

    // ✅ mock save: replace with service call later
    setTimeout(() => {
      this.isSaving = false;

      // Example: navigate back to list after save
      this.router.navigate(['/appointments'], {
        queryParams: { saved: '1', mode: this.mode },
      });
      // console.log('Saved payload:', payload);
    }, 500);
  }

  // ─────────────────────────────────────────────
  // Validators
  // ─────────────────────────────────────────────

  private timeRangeValidator = (
    group: AbstractControl,
  ): ValidationErrors | null => {
    const start = group.get('startTime')?.value;
    const end = group.get('endTime')?.value;
    if (!start || !end) return null;

    // end must be strictly after start
    if (!this.isAfter(end, start)) return { timeRange: true };
    return null;
  };

  // ─────────────────────────────────────────────
  // Mode + slots utilities
  // ─────────────────────────────────────────────

  private parseMode(v: string | null | undefined): AppointmentMode {
    if (!v) return 'create';
    const m = v as AppointmentMode;
    return this.allowedModes.has(m) ? m : 'create';
  }

  private buildTimeSlots(
    startHHmm: string,
    endHHmm: string,
    stepMinutes: number,
  ): Option<string>[] {
    const toMin = (t: string) => {
      const [h, m] = t.split(':').map((x) => Number(x));
      return h * 60 + m;
    };
    const pad2 = (n: number) => String(n).padStart(2, '0');
    const fmt = (mins: number) => {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      const hhmm = `${pad2(h)}:${pad2(m)}`;
      return { value: hhmm, label: this.to12Hour(hhmm) };
    };

    const start = toMin(startHHmm);
    const end = toMin(endHHmm);

    const out: Option<string>[] = [];
    for (let cur = start; cur <= end; cur += stepMinutes) {
      out.push(fmt(cur));
    }
    return out;
  }

  private filterEndSlots(startValue: string | null): Option<string>[] {
    if (!startValue) return this.timeSlots;
    return this.timeSlots.filter((s) => this.isAfter(s.value, startValue));
  }

  private isAfter(aHHmm: string, bHHmm: string): boolean {
    return this.toMinutes(aHHmm) > this.toMinutes(bHHmm);
  }

  private toMinutes(hhmm: string): number {
    const [h, m] = hhmm.split(':').map((x) => Number(x));
    return h * 60 + m;
  }

  private to12Hour(hhmm: string): string {
    const [hStr, mStr] = hhmm.split(':');
    let h = Number(hStr);
    const m = Number(mStr);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
  }
}
