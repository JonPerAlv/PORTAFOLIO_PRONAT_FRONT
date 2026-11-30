import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PronatActualizaTecnicoMasivoComponent } from './pronat-actualiza-tecnico-masivo.component';

describe('PronatActualizaTecnicoMasivoComponent', () => {
  let component: PronatActualizaTecnicoMasivoComponent;
  let fixture: ComponentFixture<PronatActualizaTecnicoMasivoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PronatActualizaTecnicoMasivoComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PronatActualizaTecnicoMasivoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
