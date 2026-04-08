import {
  Component,
  computed,
  EventEmitter,
  input,
  Optional,
  Output,
  Self,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  NgControl,
  ValidationErrors,
} from '@angular/forms';

@Component({
  selector: 'app-smart-input',
  templateUrl: './smart-input.html',
  styles: ``,
})
export class SmartInput implements ControlValueAccessor {
  @Output() blur = new EventEmitter<void>();
  // Input properties
  type = input<'text' | 'number' | 'date' | 'month' | 'email' | 'password' | 'textarea' | 'datetime-local'>(
    'text',
  );
  label = input<string | null>(null);
  placeholder = input<string>('');
  id = input<string | null>(null);
  customErrorMessages = input<Record<string, string>>({});
  maxLength = input<number | null>(null);

  // Internal state
  value = signal<any>('');
  disabled = signal(false);
  control = signal<NgControl | null>(null);

  // smart-input.ts
  min = input<string | null>(null);
  max = input<string | null>(null);

  // Control value accessor callbacks
  private onChange = (v: any) => { };
  private onTouched = () => { };


  // Computed properties
  inputId = computed(
    () =>
      this.id() ?? `smart-input-${Math.random().toString(36).substring(2, 15)}`,
  );
  required = computed(() => {
    const ctrl = this.control();
    if (!ctrl?.control?.validator) {
      return false;
    }
    return ctrl.control.validator({} as any)?.['required'] ?? false;
  });

  constructor(@Self() @Optional() private ngControl: NgControl) {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
      this.control.set(this.ngControl);
    }
  }

 

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    const type = this.type();
    if (type === 'number') {
      const numericValue = value === '' ? '' : Number(value);
      this.value.set(numericValue);
    } else {
      this.value.set(value);
    }

    this.onChange(value);
  }

  onBlur(): void {
    this.onTouched();
    this.blur.emit();
  }

  getErrorMessage(errors: ValidationErrors | null): string {
    if (!errors) {
      return '';
    }

    const customMessages = this.customErrorMessages();
    const defaultMessages: Record<string, string> = {
      required: 'This field is required.',
      email: 'Please enter a valid email address.',
      minlength: `Minimum length is ${errors['minlength']?.requiredLength} characters.`,
      maxlength: `Maximum length is ${errors['maxlength']?.requiredLength} characters.`,
      min: `Value must be at least ${errors['min']?.min}.`,
      max: `Value must be at most ${errors['max']?.max}.`,
      pattern: 'Invalid format.',
    };

    // Find the first error and return its message
    const errorKey = Object.keys(errors)[0];

    // Prioritize custom messages over defaults
    return (
      customMessages[errorKey] || defaultMessages[errorKey] || 'Invalid field.'
    );
  }
}
