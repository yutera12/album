import { Directive, ElementRef, effect, inject, input } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Subscription } from "rxjs";

@Directive({
  selector: "img[appBlobSrc], video[appBlobSrc]",
  standalone: true,
})
export class BlobSrcDirective {
  private readonly http = inject(HttpClient);
  private readonly element = inject(ElementRef<HTMLImageElement | HTMLVideoElement>);
  readonly appBlobSrc = input.required<string>();

  private objectUrl?: string;

  constructor() {
    effect((onCleanup) => {
      const element = this.element.nativeElement;
      let request: Subscription | undefined;
      let observer: IntersectionObserver | undefined;

      const load = () => {
        request = this.http.get(this.appBlobSrc(), { responseType: "blob" }).subscribe({
          next: (blob) => {
            this.revokeObjectUrl();
            this.objectUrl = URL.createObjectURL(blob);
            element.src = this.objectUrl;
          },
          error: (error) => {
            console.error("Failed to load media", error);
          },
        });
      };

      if (
        element.tagName === "IMG" &&
        (element as HTMLImageElement).loading === "lazy" &&
        typeof IntersectionObserver !== "undefined"
      ) {
        observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            load();
          }
        });
        observer.observe(element);
      } else {
        load();
      }

      onCleanup(() => {
        observer?.disconnect();
        request?.unsubscribe();
        this.revokeObjectUrl();
        element.removeAttribute("src");
      });
    });
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = undefined;
    }
  }
}
