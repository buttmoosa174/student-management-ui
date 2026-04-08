import {
  Component,
  computed,
  input,
  Optional,
  Self,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  NgControl,
  ValidationErrors,
} from '@angular/forms';

@Component({
  selector: 'app-smart-select',
  templateUrl: './smart-select.html',
  styles: ``,
})
export class SmartSelect implements ControlValueAccessor {
  // Input properties
  label = input<string | null>(null);
  placeholder = input<string>('Select an option');
  id = input<string | null>(null);
  customErrorMessages = input<Record<string, string>>({});
  options = input<any[]>([]);
  keyField = input<string>('id');
  labelField = input<string>('name');

  // Internal state
  value = signal<any>(null);
  disabled = signal(false);
  control = signal<NgControl | null>(null);

  // Control value accessor callbacks
  private onChange = (v: any) => {};
  private onTouched = () => {};

  // Computed properties
  inputId = computed(
    () =>
      this.id() ?? `smart-select-${Math.random().toString(36).substring(2, 15)}`,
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

  writeValue(value: any): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (v: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  onSelectionChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const value = selectElement.value;

    // Convert empty string to null
    const actualValue = value === '' ? null : value;

    this.value.set(actualValue);
    this.onChange(actualValue);
  }

  onBlur(): void {
    this.onTouched();
  }

  getOptionKey(option: any): any {
    return option[this.keyField()];
  }

  getOptionLabel(option: any): string {
    return option[this.labelField()];
  }

  getErrorMessage(errors: ValidationErrors | null): string {
    if (!errors) {
      return '';
    }

    const customMessages = this.customErrorMessages();
    const defaultMessages: Record<string, string> = {
      required: 'This field is required.',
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
