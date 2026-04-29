import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PazSalvoPdfComponent } from './paz-salvo-pdf';

describe('PazSalvoPdfComponent', () => {
  let component: PazSalvoPdfComponent;
  let fixture: ComponentFixture<PazSalvoPdfComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PazSalvoPdfComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PazSalvoPdfComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
