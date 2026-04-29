import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardExComponent } from './dashboard-ex';

describe('DashboardExComponent', () => {
  let component: DashboardExComponent;
  let fixture: ComponentFixture<DashboardExComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardExComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardExComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
