import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { textCrusosDisponibles } from './const/text.cursos-disponibles';
import { StatusService } from '../../../../core/shared/service/status/status.service';
import { ButtonModule, ButtonSeverity } from 'primeng/button';
import { TitleCasePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GrupoStore } from 'src/app/features/admin/grupos/store/grupo.store';
import { injectQuery } from '@tanstack/angular-query-experimental';
import { PaginationService } from '@core/shared/components/pagination/pagination.service';
import { grupoDto } from 'src/app/features/admin/grupos/model/grupoDto.type';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CurrentStore } from 'src/app/features/auth/store/current.store';
import { EnrollmentStore } from '../../enrollment/store/enrollment.store';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { NoDataComponent } from "@core/shared/components/no-data/no-data.component";
import { noInfo } from "../../no-info/no-info.component";
import CargandoComponent from "@core/shared/components/cargando/cargando.component";
import { competenciaStore } from 'src/app/features/admin/competencias/store/competencia.store';
import { competenciaDto } from 'src/app/features/admin/competencias/model/competenciaDto.type';

@Component({
  selector: 'app-cursos-disponibles',
  imports: [
    TagModule,
    ButtonModule,
    TitleCasePipe,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    NoDataComponent,
    noInfo,
    CargandoComponent
  ],
  templateUrl: './cursos-disponibles.component.html',
  styleUrl: './cursos-disponibles.component.scss',
})
export class CursosDisponiblesComponent implements OnInit {
  //stores
  grupoStore = inject(GrupoStore);
  authStore = inject(CurrentStore);
  enrollmentStore = inject(EnrollmentStore);
  competenciaStore = inject(competenciaStore);

  //injecciones
  router = inject(ActivatedRoute);
  navegar = inject(Router);
  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  //servicios
  statusService = inject(StatusService);
  paginationService = inject(PaginationService);

  //signals
  gruposDisponibles = signal<grupoDto[]>([]);
  competencias = signal<competenciaDto[]>([]);
  texto = textCrusosDisponibles;
  convocatoriaId = signal<string>('');
  currentPage = signal<number>(1);

  ngOnInit(): void {
    // Escuchar el cambio en los queryParams
    this.router.queryParams.subscribe(params => {
      if (params['convocatoriaId']) {
        this.convocatoriaId.set(params['convocatoriaId']);
        console.log('convocatoriaId actualizado:', params['convocatoriaId']);
      }
    });
  }

  obtenerPaginaActual = effect(() => {
    this.currentPage.set(this.paginationService.currentPage());
  });

  filtrarGrupos(grupos: grupoDto[]): grupoDto[] {
    return grupos.filter((e) => e.status == 'abierto');
  }

  // query para competencias
  obtenerCompetencias = injectQuery(() => ({
    queryKey: ['competencias', this.convocatoriaId()],
    queryFn: async () => {
      if (!this.convocatoriaId()) return [];
      const response = await this.competenciaStore.getCompetenciasPorConvocatoria(
        this.convocatoriaId()
      );
      this.competencias.set(response.data);
      return response.data;
    },
    enabled: () => !!this.convocatoriaId(),
    staleTime: 10 * 60,
  }));

  // query para grupos/cursos
    // query para grupos/cursos
  obtenerGrupos = injectQuery(() => ({
    queryKey: ['grupos', this.convocatoriaId(), this.currentPage()],
    queryFn: async () => {
      if (!this.convocatoriaId()) return [];
      const response = await this.grupoStore.getGruposPorConvocatoriaStudent(
        this.convocatoriaId()
      );
      // tu método devuelve un ContentResponse<grupoDto>
      // si necesitas lista, revisa si el backend devuelve un array
      this.gruposDisponibles.set(
        this.filtrarGrupos(Array.isArray(response.data) ? response.data : [response.data])
      );
      return response.data;
    },
    enabled: () => !!this.convocatoriaId(),
    staleTime: 10 * 60,
  }));


  statusColor(status: string): ButtonSeverity {
    return this.statusService.statusColor(status);
  }

  private matricular(grupoId: string) {
    console.log('id grupo:', grupoId);
    const id = this.authStore.student()?.id;
    if (id) {
      try {
        const response = this.enrollmentStore.matricular({
          studentId: id,
          groupId: grupoId,
        });
        if (!response) throw Error;
        this.messageService.add({
          severity: 'success',
          summary: 'Aceptado',
          detail: `Se matriculó con éxito :D`,
          life: 3000,
        });
      } catch (error: any) {
        this.messageService.add({
          severity: 'error',
          summary: 'Rejected',
          detail: `Se presentó un error :C ${error.error.message}`,
          life: 3000,
        });
        throw error;
      }
    }
  }

  confirmacionMatricula(grupoId: string) {
    this.confirmationService.confirm({
      message: `¿Estás seguro de matricular este curso?`,
      header: 'Confirmation',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: {
        label: 'Aceptar',
      },
      rejectButtonProps: {
        label: 'Cancelar',
      },
      rejectVisible: true,
      accept: () => {
        this.matricular(grupoId);
      },
    });
  }
}
