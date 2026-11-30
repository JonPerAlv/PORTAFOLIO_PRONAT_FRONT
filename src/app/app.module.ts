import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

import { SharedModule } from './Reutilizable/shared/shared.module';
import { LayoutComponent } from './Components/layout/layout.component';

import { LoginComponent } from './Components/login/login/login.component';
import { SinServicioComponent } from './Components/login/sin-servicio/sin-servicio.component';

import { MatPaginatorIntl } from '@angular/material/paginator';
import { getEspañolPaginatorIntl } from './Reutilizable/espanol-paginator-intl';
import { RouterModule } from '@angular/router';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MAT_TOOLTIP_DEFAULT_OPTIONS, MatTooltipDefaultOptions } from '@angular/material/tooltip';

import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { JwtInterceptor } from './Interceptor/jwt-interceptor';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { RouteReuseStrategy } from '@angular/router';
import { AppRouteReuseStrategy } from './core/route-reuse.strategy';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { SmartHintDirectiveDirective } from './Reutilizable/directives/smart-hint-directive.directive';


@NgModule({ declarations: [
        AppComponent,
        LayoutComponent,
        LoginComponent,
        SinServicioComponent
        
    ],
    bootstrap: [AppComponent], imports: [
        //BrowserModule,
        BrowserAnimationsModule,
        AppRoutingModule,
        SharedModule,
        NgbModule,
        BrowserAnimationsModule,
        MatGridListModule,
        MatCardModule,
        MatMenuModule,
        MatIconModule,
        MatButtonModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatInputModule,
        NgxMaterialTimepickerModule,
        MatChipsModule,
        MatSelectModule,
        MatButtonToggleModule,
        MatExpansionModule,
        FormsModule,
        SmartHintDirectiveDirective,
        ReactiveFormsModule // Make sure to include your route configurations inside forRoot
    ], providers: [
        { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
        { provide: MatPaginatorIntl, useValue: getEspañolPaginatorIntl() },
        { provide: MAT_DATE_LOCALE, useValue: 'es-ES' },
        { provide: MAT_TOOLTIP_DEFAULT_OPTIONS, useValue: { showDelay: 200, hideDelay: 100, touchGestures: 'auto' } as MatTooltipDefaultOptions },
        ////    { provide: LocationStrategy, useClass: HashLocationStrategy },
        { provide: LocationStrategy, useClass: HashLocationStrategy },
        { provide: RouteReuseStrategy, useClass: AppRouteReuseStrategy },
        provideHttpClient(withInterceptorsFromDi()),
    ] })
export class AppModule {}

//Al principio solo Dios y yo sabiamos como funcionaba esto
//Ahora solo Dios sabe, suerte programador
//JPA
