import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardCierre } from './dashboard-cierre';

describe('DashboardCierre', () => {
  let component: DashboardCierre;
  let fixture: ComponentFixture<DashboardCierre>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardCierre],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardCierre);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
