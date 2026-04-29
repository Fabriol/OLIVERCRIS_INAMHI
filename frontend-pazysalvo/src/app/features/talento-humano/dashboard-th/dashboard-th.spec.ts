import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardThComponent } from './dashboard-th';

describe('DashboardTh', () => {
  let component: DashboardThComponent;
  let fixture: ComponentFixture<DashboardThComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardThComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardThComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
