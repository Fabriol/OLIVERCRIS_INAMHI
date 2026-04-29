import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardAreasComponent } from './dashboard-areas';

describe('DashboardAreasComponent', () => {
  let component: DashboardAreasComponent;
  let fixture: ComponentFixture<DashboardAreasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardAreasComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardAreasComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
