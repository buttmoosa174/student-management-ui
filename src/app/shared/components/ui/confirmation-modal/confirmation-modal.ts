import { CommonModule } from "@angular/common";
import { Component, inject, signal } from "@angular/core";

import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";

export interface ConfirmationModalConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: "primary" | "danger" | "success" | "warning" | "info";
  icon?: string; // Font Awesome icon class (e.g., 'fa-trash', 'fa-exclamation-triangle')
  iconColor?: string; // e.g., 'text-danger', 'text-warning'
}

@Component({
  selector: "app-confirmation-modal",
  imports: [CommonModule],
  templateUrl: "./confirmation-modal.html",
})
export class ConfirmationModal {
  activeModal = inject(NgbActiveModal);

  // Configuration signal
  config = signal<ConfirmationModalConfig>({
    title: "Confirm Action",
    message: "Are you sure you want to proceed?",
    confirmText: "Confirm",
    cancelText: "Cancel",
    confirmVariant: "primary",
  });

  confirm() {
    this.activeModal.close(true);
  }

  cancel() {
    this.activeModal.dismiss(false);
  }
}
