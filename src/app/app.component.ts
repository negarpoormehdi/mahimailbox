import { Component } from '@angular/core';
import { MailboxComponent } from './mailbox/mailbox.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MailboxComponent],
  template: `<app-mailbox></app-mailbox>`,
})
export class AppComponent {}
