import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
    ComponentFixture,
    TestBed
} from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import {
    ConfirmationService,
    MessageService
} from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { of } from 'rxjs';

import { AppointmentsListComponent } from './appointments-list.component';

describe('AppointmentsListComponent', () => {
  let component: AppointmentsListComponent;
  let fixture: ComponentFixture<AppointmentsListComponent>;

  const mockActivatedRoute = {
    params: of({}),
    queryParams: of({}),
    snapshot: {
      params: {},
      queryParams: {},
      data: {},
      url: [],
      outlet: 'primary',
      routeConfig: null,
      root: {} as any,
      parent: null,
      firstChild: null,
      children: [],
      pathFromRoot: [],
      paramMap: {
        get: () => null,
        has: () => false,
        getAll: () => [],
        keys: []
      },
      queryParamMap: {
        get: () => null,
        has: () => false,
        getAll: () => [],
        keys: []
      },
      fragment: null,
      title: undefined
    },
    data: of({}),
    outlet: 'primary',
    component: AppointmentsListComponent,
    url: of([]),
    paramMap: of({
      get: () => null,
      has: () => false,
      getAll: () => [],
      keys: []
    }),
    queryParamMap: of({
      get: () => null,
      has: () => false,
      getAll: () => [],
      keys: []
    }),
    fragment: of(null),
    title: of(undefined)
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AppointmentsListComponent,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [
        MessageService,
        ConfirmationService,
        DialogService,
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppointmentsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});