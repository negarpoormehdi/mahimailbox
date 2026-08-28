import { Component, NgZone, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

interface MailItem {
  id: number;
  type: 'text' | 'image';
  content: string;
  label?: string;
  x: number;
  y: number;
  free: boolean;
  zIndex: number;
}

@Component({
  selector: 'app-mailbox',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mailbox.component.html',
  styleUrls: ['./mailbox.component.scss'],
})
export class MailboxComponent implements OnDestroy {
  isOpen = false;
  topZ = 100;

  items: MailItem[] = [
    {
      id: 1, type: 'text',
      content: 'سلام عزیزم 💌\nامیدوارم این نامه رو با لبخند بخونی.\nهمیشه دوستت دارم.',
      x: 0, y: 0, free: false, zIndex: 1,
    },
    {
      id: 2, type: 'image', content: 'assets/mahimailboxletter.jpeg', label: 'نامه',
      x: 0, y: 0, free: false, zIndex: 1,
    },
    {
      id: 3, type: 'image', content: 'assets/mahimailbox-stickers.jpg', label: 'استیکرها',
      x: 0, y: 0, free: false, zIndex: 1,
    },
    {
      id: 4, type: 'image', content: 'assets/mahimailboxwallpaper.jpg', label: 'والپیپر',
      x: 0, y: 0, free: false, zIndex: 1,
    },
  ];

  get insideItems() { return this.items.filter(i => !i.free); }

  trackById = (_: number, item: MailItem) => item.id;

  toggleEnvelope(e: MouseEvent): void {
    this.isOpen = !this.isOpen;
  }

  constructor(private zone: NgZone, private cdr: ChangeDetectorRef) {}

  // ── Drag ─────────────────────────────────────────────────────────────
  private active: MailItem | null = null;
  private offX = 0;
  private offY = 0;

  private readonly moveHandler = (e: MouseEvent | TouchEvent) => {
    if (!this.active) return;
    e.preventDefault();
    const cx = e instanceof MouseEvent ? e.clientX : e.touches[0].clientX;
    const cy = e instanceof MouseEvent ? e.clientY : e.touches[0].clientY;
    this.active.x = cx - this.offX;
    this.active.y = cy - this.offY;
    // Write directly to DOM — no Angular CD overhead during drag
    const el = document.getElementById('mail-item-' + this.active.id);
    if (el) {
      el.style.left = this.active.x + 'px';
      el.style.top  = this.active.y + 'px';
    }
  };

  private readonly upHandler = () => {
    this.active = null;
    document.removeEventListener('mousemove', this.moveHandler);
    document.removeEventListener('mouseup',   this.upHandler);
    document.removeEventListener('touchmove', this.moveHandler);
    document.removeEventListener('touchend',  this.upHandler);
  };

  onMouseDown(e: MouseEvent | TouchEvent, item: MailItem): void {
    e.preventDefault();
    e.stopPropagation();

    const cx = e instanceof MouseEvent ? e.clientX : e.touches[0].clientX;
    const cy = e instanceof MouseEvent ? e.clientY : e.touches[0].clientY;

    if (!item.free) {
      // Grab position of inside element before removing it from DOM
      const insideEl = document.getElementById('mail-item-inside-' + item.id);
      const rect = insideEl?.getBoundingClientRect();
      item.x = rect ? rect.left : cx - 100;
      item.y = rect ? rect.top  : cy - 50;

      // Mark as free — runs inside Angular zone so CD fires synchronously
      this.zone.run(() => {
        item.free = true;
        item.zIndex = ++this.topZ;
        this.cdr.detectChanges(); // force render free element NOW
      });
    } else {
      item.zIndex = ++this.topZ;
    }

    this.active = item;
    this.offX = cx - item.x;
    this.offY = cy - item.y;

    // Immediately position the free element (it's now in DOM after detectChanges)
    const freeEl = document.getElementById('mail-item-' + item.id);
    if (freeEl) {
      freeEl.style.left = item.x + 'px';
      freeEl.style.top  = item.y + 'px';
    }

    this.zone.runOutsideAngular(() => {
      document.addEventListener('mousemove', this.moveHandler, { passive: false });
      document.addEventListener('mouseup',   this.upHandler);
      document.addEventListener('touchmove', this.moveHandler, { passive: false });
      document.addEventListener('touchend',  this.upHandler);
    });
  }

  ngOnDestroy(): void {
    document.removeEventListener('mousemove', this.moveHandler);
    document.removeEventListener('mouseup',   this.upHandler);
    document.removeEventListener('touchmove', this.moveHandler);
    document.removeEventListener('touchend',  this.upHandler);
  }
}
