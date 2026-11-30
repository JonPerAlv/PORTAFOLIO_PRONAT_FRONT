// analytics.service.ts
import { Injectable } from '@angular/core';

declare let gtag: Function;

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  constructor() { }

  trackPageView(pagePath: string, pageTitle: string, screenClass?: string) {
    gtag('config', 'G-LYYRD1FTEH', {
      'page_path': pagePath,
      'page_title': pageTitle,
      'screen_class': screenClass
    });
  }

  trackEvent(eventName: string, eventCategory: string, eventLabel: string = null, eventValue: number = null) {
    gtag('event', eventName, {
      'event_category': eventCategory,
      'event_label': eventLabel,
      'value': eventValue
    });
  }

  // Métodos específicos para tu aplicación
  trackButtonClick(buttonId: string) {
    this.trackEvent('button_click', 'engagement', buttonId);
  }

  trackFormSubmission(formName: string) {
    this.trackEvent('form_submit', 'lead_generation', formName);
  }

  trackError(errorMessage: string) {
    this.trackEvent('error', 'errors', errorMessage);
  }
}